import type {NextApiRequest,NextApiResponse} from 'next';
import {Prisma} from '@prisma/client';
import {prisma} from '../../../lib/prisma';
import {cookieName,getAdmin} from '../../../lib/adminSession';
import {SellerInput,prepareSellers,validateSellerRows} from '../../../lib/sellerImportV2';
import {issueImportProof,verifyImportProof} from '../../../lib/adminImportProof';

export const config={api:{bodyParser:{sizeLimit:'1mb'}}};
const scope='seller-import-v2';
const selection={id:true,name:true,slug:true,isActive:true,redirectSellerId:true} as const;
async function prepare(db:Prisma.TransactionClient,rows:SellerInput[]){
  // All names/slugs are read, including inactive and redirected records; these reserve their identity.
  const catalog=await db.sellerV2.findMany({select:selection,orderBy:{id:'asc'}});
  return prepareSellers(rows,catalog);
}
class Changed extends Error{}
export default async function handler(req:NextApiRequest,res:NextApiResponse){
  res.setHeader('Cache-Control','no-store');
  try{
    const token=req.cookies[cookieName],admin=await getAdmin(token);
    if(!token||!admin)return res.status(401).end();
    if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).end();}
    if(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')return res.status(403).end();
    const origin=req.headers.origin;
    if(origin){try{if(new URL(origin).host!==req.headers.host)return res.status(403).end();}catch{return res.status(403).end();}}
    if(!req.headers['content-type']?.startsWith('application/json'))return res.status(415).end();
    const {action,rows:raw,proof}=req.body||{};
    if(action!=='preview'&&action!=='commit')return res.status(400).json({error:'Action inconnue.'});
    const parsed=validateSellerRows(raw);
    if(parsed.errors.length)return res.status(400).json({errors:parsed.errors});
    if(action==='preview'){
      const plan=await prepare(prisma,parsed.rows);
      if(plan.errors.length)return res.status(400).json({rows:plan.entries,errors:plan.errors});
      return res.json({rows:plan.entries,...issueImportProof(token,scope,plan.entries)});
    }
    const report=await prisma.$transaction(async tx=>{
      // Serializable keeps the catalog check and insertion together; overlapping creations
      // either wait or fail and roll back. Never modify any existing merchant.
      const plan=await prepare(tx,parsed.rows);
      if(plan.errors.length||!verifyImportProof(token,scope,proof,plan.entries))throw new Changed();
      const create=plan.entries.filter(e=>e.action==='create');
      if(create.length){
        const result=await tx.sellerV2.createMany({data:create.map(r=>({name:r.name,slug:r.slug,isActive:true,useV2:true}))});
        if(result.count!==create.length)throw new Changed();
      }
      const after=await prepare(tx,parsed.rows);
      if(after.errors.length||after.entries.length!==parsed.rows.length||after.entries.some(r=>r.action!=='existing'||r.id===null))throw new Changed();
      return after.entries.map((r,i)=>({...r,action:plan.entries[i].action,id:r.id!}));
    },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable,maxWait:10000,timeout:25000});
    return res.json({report,created:report.filter(r=>r.action==='create').length,existing:report.filter(r=>r.action==='existing').length});
  }catch(e){
    if(e instanceof Changed)return res.status(409).json({error:'Catalogue modifié depuis la simulation, ou simulation expirée. Aucune écriture de ce lot. Relancez la simulation.'});
    return res.status(500).json({error:'Import non confirmé. Relancez la simulation : elle identifiera également les marchands déjà créés.'});
  }
}
