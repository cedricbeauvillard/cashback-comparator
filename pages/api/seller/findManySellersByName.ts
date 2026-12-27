import type {NextApiRequest,NextApiResponse} from 'next';
import {prisma} from '../../../lib/prisma';
import {publicSellerWhere,sellerSelection,uniqueSlugs} from '../../../lib/publicSellersV2';
export default async function handler(req:NextApiRequest,res:NextApiResponse){
  if(req.method!=='GET')return res.status(405).end();
  const name=typeof req.query.name==='string'?req.query.name.trim():'';
  if(!name||name.length>120)return res.status(200).json([]);
  try{
    const rows=await prisma.sellerV2.findMany({where:{...publicSellerWhere,name:{contains:name}},select:sellerSelection,orderBy:[{name:'asc'},{id:'asc'}],take:30});
    return res.json(uniqueSlugs(rows).slice(0,10));
  }catch{return res.status(500).json([]);}
}
