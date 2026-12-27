import type {NextApiRequest,NextApiResponse} from 'next';
import {listTopSellers} from '../../../lib/publicSellersV2';
export default async function handler(req:NextApiRequest,res:NextApiResponse){
  if(req.method!=='GET')return res.status(405).end();
  const raw=req.query.limit;
  const limit=raw===undefined?30:typeof raw==='string'&&/^\d+$/.test(raw)?Number(raw):NaN;
  if(!Number.isSafeInteger(limit)||limit<1||limit>200)return res.status(400).json(null);
  try{return res.json(await listTopSellers(limit));}catch{return res.status(500).json(null);}
}
