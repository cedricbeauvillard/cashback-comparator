import type {NextApiRequest,NextApiResponse} from 'next';
import {prisma} from '../../../lib/prisma';
import {cookieName,getAdmin,sessionCookie} from '../../../lib/adminSession';
export default async function handler(req:NextApiRequest,res:NextApiResponse){
  if(req.method!=='POST') return res.status(405).end();
  if(req.headers['sec-fetch-site'] && req.headers['sec-fetch-site']!=='same-origin') return res.status(403).end();
  const admin=await getAdmin(req.cookies[cookieName]);
  if(admin) await prisma.administrator.updateMany({where:{id:admin.id,connectionToken:admin.connectionToken},data:{connectionToken:null}});
  res.setHeader('Set-Cookie',sessionCookie('',true));
  return res.status(200).json(true);
}
