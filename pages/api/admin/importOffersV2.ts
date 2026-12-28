import type {NextApiRequest,NextApiResponse} from 'next';
import {CashbackOfferTypeV2,RateUnit,Prisma} from '@prisma/client';
import {prisma} from '../../../lib/prisma';
import {cookieName,getAdmin} from '../../../lib/adminSession';
import {ImportOffer,ImportError,OfferPreview,OfferValues,offerKey,validateOfferRows} from '../../../lib/offerImportV2';
import {issueImportProof,verifyImportProof} from '../../../lib/adminImportProof';
export const config={api:{bodyParser:{sizeLimit:'3mb'}}};
const scope='offer-import-v2';
const normalized=(value:string)=>value.trim().normalize('NFC').toLocaleLowerCase('fr');
const equalValues=(a:OfferValues,b:OfferValues)=>a.rate===b.rate&&a.unit===b.unit&&a.isActive===b.isActive&&a.isRangeRate===b.isRangeRate&&a.description===b.description&&a.url===b.url;
const sameName=(expected:string|null,actual:string)=>expected===null||normalized(expected)===normalized(actual);

async function prepare(db:Prisma.TransactionClient,rows:ImportOffer[]){
  const [sellers,platforms,offers]=await Promise.all([
    db.sellerV2.findMany({where:{id:{in:Array.from(new Set(rows.map(r=>r.sellerId)))}},select:{id:true,name:true,isActive:true,redirectSellerId:true}}),
    db.cashbackerV2.findMany({where:{id:{in:Array.from(new Set(rows.map(r=>r.cashbackerId)))}},select:{id:true,name:true,isActive:true}}),
    db.cashbackOfferV2.findMany({where:{OR:rows.map(r=>({sellerId:r.sellerId,cashbackerId:r.cashbackerId,type:r.type as CashbackOfferTypeV2}))},select:{id:true,sellerId:true,cashbackerId:true,type:true,rate:true,unit:true,isActive:true,isRangeRate:true,description:true,url:true,lastCheckedAt:true,updatedAt:true}})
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
    if(row.checkedAt&&current?.lastCheckedAt&&new Date(row.checkedAt)<current.lastCheckedAt){errors.push({line:row.line,message:'Extraction antérieure au dernier contrôle enregistré.'});return [];}
    const before:OfferValues|null=current?{rate:current.rate,unit:current.unit,isActive:current.isActive,isRangeRate:current.isRangeRate,description:current.description,url:current.url}:null;
    const after:OfferValues={rate:row.rate,unit:row.unit,isActive:row.isActive,isRangeRate:row.isRangeRate,description:row.description??current?.description??null,url:row.url??current?.url??null};
    const preview:OfferPreview={line:row.line,sellerId:row.sellerId,cashbackerId:row.cashbackerId,sellerName:s.name,cashbackerName:p.name,type:row.type,action:!before?'create':equalValues(before,after)?'check':'update',before,after,lastCheckedAt:current?.lastCheckedAt?.toISOString()??null,warning:row.unit==='Percent'&&row.rate>0&&row.rate<1?'Taux inférieur à 1 %. Vérifiez que la cellule Excel n’est pas formatée en pourcentage.':null};
    return [{row,current,preview}];
  });
  return {entries,errors};
}
type Plan=Awaited<ReturnType<typeof prepare>>;
const fingerprint=(plan:Plan)=>plan.entries.map(({row,current,preview})=>({row,preview,existingId:current?.id??null,updatedAt:current?.updatedAt.toISOString()??null}));
class Changed extends Error{}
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
    if(action==='preview'){
      const plan=await prepare(prisma,parsed.rows);
      if(plan.errors.length)return res.status(400).json({errors:plan.errors,rows:plan.entries.map(e=>e.preview)});
      return res.json({rows:plan.entries.map(e=>e.preview),...issueImportProof(token,scope,fingerprint(plan))});
    }
    const report=await prisma.$transaction(async tx=>{
      // Re-read and verify inside the same transaction. If even one line changes, roll back the entire lot.
      const plan=await prepare(tx,parsed.rows);
      if(plan.errors.length||!verifyImportProof(token,scope,proof,fingerprint(plan)))throw new Changed();
      const now=new Date();
      const creates:Prisma.CashbackOfferV2CreateManyInput[]=[];
      for(const {row,current,preview} of plan.entries){
        const data={rate:row.rate,unit:row.unit as RateUnit,isActive:row.isActive,isRangeRate:row.isRangeRate,description:preview.after.description,url:preview.after.url,lastCheckedAt:row.checkedAt?new Date(row.checkedAt):now};
        if(!current){creates.push({sellerId:row.sellerId,cashbackerId:row.cashbackerId,type:row.type as CashbackOfferTypeV2,...data});continue;}
        const result=await tx.cashbackOfferV2.updateMany({where:{id:current.id,updatedAt:current.updatedAt,lastCheckedAt:current.lastCheckedAt,rate:current.rate,unit:current.unit,isActive:current.isActive,isRangeRate:current.isRangeRate,description:current.description,url:current.url,seller:{isActive:true,redirectSellerId:null},cashbacker:{isActive:true}},data});
        if(result.count!==1)throw new Changed();
      }
      if(creates.length&& (await tx.cashbackOfferV2.createMany({data:creates})).count!==creates.length)throw new Changed();
      return plan.entries.map(({row,preview})=>({line:row.line,action:preview.action,applied:true}));
    },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable,maxWait:10000,timeout:25000});
    return res.json({report,applied:report.length,skipped:0});
  }catch(e){
    if(e instanceof Changed)return res.status(409).json({error:'Simulation expirée ou offres modifiées. Aucune écriture de ce lot. Relancez la simulation.'});
    return res.status(500).json({error:'Lot non confirmé. Arrêtez l’import et relancez la simulation avant toute nouvelle validation.'});
  }
}
