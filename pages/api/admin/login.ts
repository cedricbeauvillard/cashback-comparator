import type {NextApiRequest, NextApiResponse} from 'next';
import {prisma} from '../../../lib/prisma';
import {hashPassword,verifyPassword,newSession,sessionCookie} from '../../../lib/adminSession';
const attempts = new Map<string,{count:number;until:number}>();
export default async function handler(req:NextApiRequest,res:NextApiResponse) {
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST') return res.status(405).end();
  if(req.headers['sec-fetch-site'] && req.headers['sec-fetch-site']!=='same-origin') return res.status(403).end();
  const {email,password}=req.body || {};
  if(typeof email!=='string'||typeof password!=='string'||email.length>255||password.length>1024) return res.status(400).json({canLogin:false});
  const now=Date.now();
  attempts.forEach((v,k)=>{if(v.until<=now) attempts.delete(k);});
  const key=email.toLowerCase();
  const entry=attempts.get(key)||{count:0,until:now+600000};
  if(entry.count>=8 || attempts.size>=10000) return res.status(429).json({canLogin:false});
  entry.count++; attempts.set(key,entry);
  try {
    const admin=await prisma.administrator.findUnique({where:{email}});
    if(!admin||!verifyPassword(password,admin.password)) return res.status(401).json({canLogin:false});
    const session=newSession();
    await prisma.administrator.update({where:{id:admin.id},data:{connectionToken:session.stored,...(!admin.password.startsWith('scrypt:')?{password:hashPassword(password)}:{})}});
    attempts.delete(key);
    res.setHeader('Set-Cookie',sessionCookie(session.token));
    return res.status(200).json({canLogin:true});
  } catch {return res.status(500).json({canLogin:false});}
}
