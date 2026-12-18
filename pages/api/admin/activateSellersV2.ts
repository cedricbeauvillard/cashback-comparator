import type {NextApiRequest,NextApiResponse} from 'next';
import {Prisma,RateUnit} from '@prisma/client';
import {prisma} from '../../../lib/prisma';
import {cookieName,getAdmin} from '../../../lib/adminSession';

const MAX_BATCH=20;
const PAGE_SIZE=40;
const positive:Prisma.CashbackOfferV2WhereInput={isActive:true,rate:{gt:0},unit:{not:RateUnit.None},cashbacker:{isActive:true}};
const modern:Prisma.CategoryV2WhereInput={isActive:true,code:{not:null},slug:{not:null,notIn:['']}};
const eligible:Prisma.SellerV2WhereInput={useV2:false,isActive:true,redirectSellerId:null,offers:{some:positive},categories:{some:{category:modern}}};
const validId=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>0&&v<=2147483647;
const validIds=(ids:unknown):ids is number[]=>Array.isArray(ids)&&ids.length>0&&ids.length<=MAX_BATCH&&ids.every(validId)&&new Set(ids).size===ids.length;

// The public route resolves by Seller.slug. Exclude missing or ambiguous legacy URLs.
async function legacyRoutes(ids:number[]){
  const legacy=await prisma.seller.findMany({where:{id:{in:ids}},select:{id:true,slug:true,name:true}});
  const slugs=Array.from(new Set(legacy.flatMap(s=>s.slug?.trim()&&s.name?[s.slug]:[])));
  const matches=slugs.length?await prisma.seller.findMany({where:{slug:{in:slugs}},select:{id:true,slug:true}}):[];
  // A case-insensitive lookup is deliberately conservative, matching the database's usual collation.
  const key=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const frequencies=new Map<string,number>();
  for(const s of matches){if(s.slug)frequencies.set(key(s.slug),(frequencies.get(key(s.slug))||0)+1);}
  const routes=new Map<number,string>();
  for(const s of legacy){if(s.name&&s.slug?.trim()&&frequencies.get(key(s.slug))===1)routes.set(s.id,s.slug);}
  return routes;
}
const selection={
  id:true,name:true,description:true,
  categories:{where:{category:modern},select:{category:{select:{name:true}},isPrimary:true}},
  offers:{where:positive,select:{cashbackerId:true,type:true,rate:true,unit:true,cashbacker:{select:{name:true}}}}
} as const;

async function listCandidates(where:Prisma.SellerV2WhereInput,take:number){
  const sellers=await prisma.sellerV2.findMany({where:{AND:[eligible,where]},select:selection,orderBy:{id:'desc'},take});
  const routes=await legacyRoutes(sellers.map(s=>s.id));
  const rows=sellers.filter(s=>routes.has(s.id)).map(s=>({
    id:s.id,name:s.name,slug:routes.get(s.id)!,hasDescription:!!s.description?.trim(),
    categories:s.categories.map(c=>({name:c.category.name,isPrimary:c.isPrimary})),
    offers:s.offers.map(o=>({platform:o.cashbacker.name,type:o.type,rate:o.rate,unit:o.unit}))
  }));
  return {sellers,rows};
}
export default async function handler(req:NextApiRequest,res:NextApiResponse){
  res.setHeader('Cache-Control','no-store');
  try {
    if(!await getAdmin(req.cookies[cookieName]))return res.status(401).end();
    if(req.method==='GET'){
      const q=typeof req.query.q==='string'?req.query.q.trim():'';
      const after=req.query.after===undefined?undefined:Number(req.query.after);
      const categoryId=req.query.categoryId===undefined?undefined:Number(req.query.categoryId);
      if(q.length>100||(after!==undefined&&!validId(after))||(categoryId!==undefined&&!validId(categoryId)))return res.status(400).json({error:'Filtres invalides'});
      const numeric=/^\d+$/.test(q);
      if(numeric&&!validId(Number(q)))return res.status(400).json({error:'Identifiant invalide'});
      const conditions:Prisma.SellerV2WhereInput[]=[];
      if(after)conditions.push({id:{lt:after}});
      if(q)conditions.push(numeric?{id:Number(q)}:{name:{contains:q}});
      if(categoryId)conditions.push({categories:{some:{category:{AND:[modern,{OR:[{id:categoryId},{parentId:categoryId}]}]}}}});
      const {sellers,rows}=await listCandidates({AND:conditions},PAGE_SIZE+1);
      const page=sellers.slice(0,PAGE_SIZE);
      const pageIds=new Set(page.map(s=>s.id));
      const categories=await prisma.categoryV2.findMany({where:modern,select:{id:true,name:true,parent:{select:{name:true}}},orderBy:[{code:'asc'},{name:'asc'}]});
      return res.json({rows:rows.filter(r=>pageIds.has(r.id)),categories,next:sellers.length>PAGE_SIZE?page[page.length-1].id:null});
    }
    if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return res.status(405).end();}
    if(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')return res.status(403).end();
    const origin=req.headers.origin;
    if(origin){try{if(new URL(origin).host!==req.headers.host)return res.status(403).end();}catch{return res.status(403).end();}}
    if(!req.headers['content-type']?.startsWith('application/json'))return res.status(415).end();
    const {action,ids}=req.body||{};
    if(!validIds(ids)||!['preview','activate'].includes(action))return res.status(400).json({error:'Lot invalide : 1 à 20 identifiants distincts.'});
    const {rows}=await listCandidates({id:{in:ids}},MAX_BATCH);
    const ready=new Set(rows.map(r=>r.id));
    const excluded=ids.filter(id=>!ready.has(id));
    if(action==='preview')return res.json({rows,excluded});
    // Abort the entire request if any selected merchant is no longer eligible.
    if(excluded.length)return res.status(409).json({error:'Le lot a changé. Relancez la simulation.',excluded});
    // Re-check database eligibility in the update itself; no other field is modified.
    const result=await prisma.$transaction(rows.map(row=>prisma.sellerV2.updateMany({where:{AND:[eligible,{id:row.id}]},data:{useV2:true}})));
    const activated=rows.filter((_,i)=>result[i].count===1).map(r=>r.id);
    return res.json({activated,excluded:ids.filter(id=>!activated.includes(id))});
  }catch{return res.status(500).json({error:'Erreur serveur. Vérifiez le résultat avant de réessayer.'});}
}
