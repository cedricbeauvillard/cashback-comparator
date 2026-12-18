import type {NextApiRequest,NextApiResponse} from 'next';
import {createHmac,timingSafeEqual} from 'crypto';
import {CashbackOfferTypeV2,RateUnit} from '@prisma/client';
import {prisma} from '../../../lib/prisma';
import {cookieName,getAdmin} from '../../../lib/adminSession';
import {ImportOffer,ImportError,OfferPreview,OfferValues,offerKey,validateOfferRows} from '../../../lib/offerImportV2';

export const config={api:{bodyParser:{sizeLimit:'3mb'}}};
const EXPIRY_MS=10*60*1000;
const normalized=(value:string)=>value.trim().normalize('NFC').toLocaleLowerCase('fr');
const equalValues=(a:OfferValues,b:OfferValues)=>a.rate===b.rate&&a.unit===b.unit&&a.isActive===b.isActive&&a.isRangeRate===b.isRangeRate&&a.description===b.description;
const sameName=(expected:string|null,actual:string)=>expected===null||normalized(expected)===normalized(actual);

async function prepare(rows:ImportOffer[]){
  const [sellers,platforms,offers]=await Promise.all([
    prisma.sellerV2.findMany({where:{id:{in:Array.from(new Set(rows.map(r=>r.sellerId)))}},select:{id:true,name:true,isActive:true,redirectSellerId:true}}),
    prisma.cashbackerV2.findMany({where:{id:{in:Array.from(new Set(rows.map(r=>r.cashbackerId)))}},select:{id:true,name:true,isActive:true}}),
    prisma.cashbackOfferV2.findMany({where:{OR:rows.map(r=>({sellerId:r.sellerId,cashbackerId:r.cashbackerId,type:r.type as CashbackOfferTypeV2}))},select:{id:true,sellerId:true,cashbackerId:true,type:true,rate:true,unit:true,isActive:true,isRangeRate:true,description:true,lastCheckedAt:true,updatedAt:true}})
  ]);
  const sellerMap=new Map(sellers.map(s=>[s.id,s]));
  const platformMap=new Map(platforms.map(p=>[p.id,p]));
  const offerMap=new Map(offers.map(o=>[offerKey(o),o]));
  const errors:ImportError[]=[];
  const entries=rows.flatMap(row=>{
    const s=sellerMap.get(row.sellerId),p=platformMap.get(row.cashbackerId);
    if(!s||!s.isActive||s.redirectSellerId!==null){errors.push({line:row.line,message:'Marchand introuvable, inactif ou redirigé.'});return [];}
    if(!p||!p.isActive){errors.push({line:row.line,message:'Plateforme introuvable ou inactive.'});return [];}
    if(!sameName(row.sellerName,s.name)||!sameName(row.cashbackerName,p.name)){errors.push({line:row.line,message:'Le nom attendu ne correspond pas à l’identifiant.'});return [];}
    const current=offerMap.get(offerKey(row))||null;
    const before:OfferValues|null=current?{rate:current.rate,unit:current.unit,isActive:current.isActive,isRangeRate:current.isRangeRate,description:current.description}:null;
    const after:OfferValues={rate:row.rate,unit:row.unit,isActive:row.isActive,isRangeRate:row.isRangeRate,description:row.description??current?.description??null};
    const preview:OfferPreview={line:row.line,sellerId:row.sellerId,cashbackerId:row.cashbackerId,sellerName:s.name,cashbackerName:p.name,type:row.type,action:!before?'create':equalValues(before,after)?'check':'update',before,after,lastCheckedAt:current?.lastCheckedAt?.toISOString()??null,warning:row.unit==='Percent'&&row.rate>0&&row.rate<1?'Taux inférieur à 1 %. Vérifiez que la cellule Excel n’est pas formatée en pourcentage.':null};
    return [{row,current,preview}];
  });
  return {entries,errors};
}
type Plan=Awaited<ReturnType<typeof prepare>>;
function fingerprint(plan:Plan){
  return JSON.stringify(plan.entries.map(({row,current,preview})=>({
    row,preview,existingId:current?.id??null,updatedAt:current?.updatedAt.toISOString()??null
  })));
}
function signature(token:string,expires:number,plan:Plan){
  return createHmac('sha256',token).update('mc-offers-v2:'+expires+':'+fingerprint(plan)).digest('hex');
}
function verify(token:string,proof:unknown,plan:Plan){
  if(typeof proof!=='string'||!/^\d{13}\.[a-f0-9]{64}$/.test(proof))return false;
  const [time,mac]=proof.split('.'),expires=Number(time),now=Date.now();
  if(expires<now||expires>now+EXPIRY_MS)return false;
  return timingSafeEqual(Buffer.from(mac,'hex'),Buffer.from(signature(token,expires,plan),'hex'));
}

export default async function handler(req:NextApiRequest,res:NextApiResponse){
  res.setHeader('Cache-Control','no-store');
  try{
    const token=req.cookies[cookieName];
    if(!token||!await getAdmin(token))return res.status(401).end();
    if(req.method==='GET'){
      const platforms=await prisma.cashbackerV2.findMany({where:{isActive:true},select:{id:true,name:true},orderBy:{name:'asc'}});
      return res.json({platforms});
    }
    if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return res.status(405).end();}
    if(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')return res.status(403).end();
    const origin=req.headers.origin;
    if(origin){try{if(new URL(origin).host!==req.headers.host)return res.status(403).end();}catch{return res.status(403).end();}}
    if(!req.headers['content-type']?.startsWith('application/json'))return res.status(415).end();
    const {action,rows:raw,proof}=req.body||{};
    if(action!=='preview'&&action!=='commit')return res.status(400).json({error:'Action inconnue.'});
    const parsed=validateOfferRows(raw);
    if(parsed.errors.length)return res.status(400).json({errors:parsed.errors});
    const plan=await prepare(parsed.rows);
    if(plan.errors.length)return res.status(400).json({errors:plan.errors,rows:plan.entries.map(e=>e.preview)});
    if(action==='preview'){
      const expires=Date.now()+EXPIRY_MS;
      return res.json({rows:plan.entries.map(e=>e.preview),expires,proof:expires+'.'+signature(token,expires,plan)});
    }
    // Rebuild and verify the preview against the current database, not against client-supplied old values.
    if(!verify(token,proof,plan))return res.status(409).json({error:'Simulation expirée ou offres modifiées. Relancez la simulation.'});
    const now=new Date();
    const operations=plan.entries.map(({row,current,preview})=>{
      const data={rate:row.rate,unit:row.unit as RateUnit,isActive:row.isActive,isRangeRate:row.isRangeRate,description:preview.after.description,lastCheckedAt:now};
      if(current){
        // Optimistic guard prevents overwriting an offer that changed after preview.
        return prisma.cashbackOfferV2.updateMany({where:{id:current.id,updatedAt:current.updatedAt,lastCheckedAt:current.lastCheckedAt,rate:current.rate,unit:current.unit,isActive:current.isActive,isRangeRate:current.isRangeRate,description:current.description,seller:{isActive:true,redirectSellerId:null},cashbacker:{isActive:true}},data});
      }
      // A conflicting concurrent creation rolls the transaction back instead of overwriting it.
      return prisma.cashbackOfferV2.create({data:{sellerId:row.sellerId,cashbackerId:row.cashbackerId,type:row.type as CashbackOfferTypeV2,...data}});
    });
    const results=await prisma.$transaction(operations);
    const report=plan.entries.map(({row,preview},i)=>{const result=results[i];return {line:row.line,action:preview.action,applied:!('count' in result)||result.count===1};});
    return res.json({report,applied:report.filter(r=>r.applied).length,skipped:report.filter(r=>!r.applied).length});
  }catch{return res.status(500).json({error:'Impossible de terminer l’import. Actualisez et simulez à nouveau avant toute nouvelle validation.'});}
}
