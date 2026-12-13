import type {NextApiRequest,NextApiResponse} from 'next';
import {CashbackOfferTypeV2,RateUnit} from '@prisma/client';
import {prisma} from '../../../lib/prisma';
import {cookieName,getAdmin} from '../../../lib/adminSession';
export default async function handler(req:NextApiRequest,res:NextApiResponse){
  res.setHeader('Cache-Control','no-store');
  try {
    if(!await getAdmin(req.cookies[cookieName])) return res.status(401).end();
    if(req.method==='GET'){
      const q=typeof req.query.q==='string'?req.query.q.trim():'';
      const id=typeof req.query.id==='string'?Number(req.query.id):0;
      if(id>0 && Number.isSafeInteger(id)){
        const seller=await prisma.sellerV2.findUnique({where:{id},include:{offers:{orderBy:[{cashbackerId:'asc'},{type:'asc'}]},categories:true}});
        if(!seller) return res.status(404).end();
        const cashbackers=await prisma.cashbackerV2.findMany({select:{id:true,name:true,isActive:true},orderBy:{name:'asc'}});
        const categories=await prisma.categoryV2.findMany({select:{id:true,name:true,isActive:true,code:true,parent:{select:{name:true}}},orderBy:[{code:'asc'},{name:'asc'}]});
        const legacy=await prisma.seller.findUnique({where:{id},select:{slug:true}});
        return res.json({seller,cashbackers,categories,canActivate:!!legacy?.slug&&seller.isActive});
      }
      if(!q||q.length>255) return res.json([]);
      const numeric=/^\d+$/.test(q);
      if(numeric && (!Number.isSafeInteger(Number(q))||Number(q)>2147483647)) return res.json([]);
      return res.json(await prisma.sellerV2.findMany({where:numeric?{id:Number(q)}:{name:{contains:q}},select:{id:true,name:true,slug:true},orderBy:{name:'asc'},take:40}));
    }
    if(req.method!=='POST') return res.status(405).end();
    if(req.headers['sec-fetch-site'] && req.headers['sec-fetch-site']!=='same-origin') return res.status(403).end();
    if(!req.headers['content-type']?.startsWith('application/json')) return res.status(415).end();
    if(req.body?.action==='metadata'){
      const {sellerId,description,useV2,categoryIds,primaryId}=req.body;
      if(!Number.isInteger(sellerId)||sellerId<=0||typeof description!=='string'||description.length>20000||typeof useV2!=='boolean'||!Array.isArray(categoryIds)||categoryIds.length>100||categoryIds.some((id:unknown)=>typeof id!=='number'||!Number.isInteger(id)||id<=0)||new Set(categoryIds).size!==categoryIds.length||(primaryId!==null&&!categoryIds.includes(primaryId))) return res.status(400).json({error:'Métadonnées invalides'});
      const merchant=await prisma.sellerV2.findUnique({where:{id:sellerId}});
      const legacy=await prisma.seller.findUnique({where:{id:sellerId},select:{slug:true}});
      if(!merchant||(useV2&&(!legacy?.slug||!merchant.isActive))) return res.status(400).json({error:'Marchand non activable'});
      if(await prisma.categoryV2.count({where:{id:{in:categoryIds}}})!==categoryIds.length) return res.status(400).json({error:'Catégorie inconnue'});
      await prisma.$transaction([
        prisma.sellerV2.update({where:{id:sellerId},data:{description,useV2}}),
        prisma.categoriesOnSellersV2.deleteMany({where:{sellerId}}),
        prisma.categoriesOnSellersV2.createMany({data:categoryIds.map((categoryId:number)=>({sellerId,categoryId,isPrimary:categoryId===primaryId}))})
      ]);
      return res.json({ok:true});
    }
    const {sellerId,cashbackerId,type,rate,unit,isActive,isRangeRate,description}=req.body||{};
    if(!Number.isInteger(sellerId)||sellerId<=0||!Number.isInteger(cashbackerId)||cashbackerId<=0||
      !Object.values(CashbackOfferTypeV2).includes(type)||!Object.values(RateUnit).includes(unit)||
      typeof rate!=='number'||!Number.isFinite(rate)||rate<0||(unit===RateUnit.Percent&&rate>100)||(unit===RateUnit.None&&rate!==0)||
      typeof isActive!=='boolean'||typeof isRangeRate!=='boolean'||typeof description!=='string'||description.length>10000) return res.status(400).json({error:'Valeurs invalides'});
    const data={rate,unit,isActive,isRangeRate,description,lastCheckedAt:new Date()};
    const offer=await prisma.cashbackOfferV2.upsert({where:{sellerId_cashbackerId_type:{sellerId,cashbackerId,type}},create:{sellerId,cashbackerId,type,...data},update:data});
    return res.json(offer);
  } catch {return res.status(500).json({error:'Erreur serveur'});}
}
