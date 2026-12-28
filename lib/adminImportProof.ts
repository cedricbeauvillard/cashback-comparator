import {createHmac,timingSafeEqual} from 'crypto';
export const IMPORT_EXPIRY_MS=60*60*1000;
const mac=(token:string,scope:string,expires:number,plan:unknown)=>createHmac('sha256',token).update(scope+':'+expires+':'+JSON.stringify(plan)).digest('hex');
export function issueImportProof(token:string,scope:string,plan:unknown){
  const expires=Date.now()+IMPORT_EXPIRY_MS;
  return {expires,proof:expires+'.'+mac(token,scope,expires,plan)};
}
export function verifyImportProof(token:string,scope:string,proof:unknown,plan:unknown){
  if(typeof proof!=='string'||!/^\d{13}\.[a-f0-9]{64}$/.test(proof))return false;
  const [time,signature]=proof.split('.'),expires=Number(time),now=Date.now();
  return expires>=now&&expires<=now+IMPORT_EXPIRY_MS&&timingSafeEqual(Buffer.from(signature,'hex'),Buffer.from(mac(token,scope,expires,plan),'hex'));
}
