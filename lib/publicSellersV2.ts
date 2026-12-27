import {Prisma} from '@prisma/client';
import {prisma} from './prisma';
export const publicSellerWhere:Prisma.SellerV2WhereInput={isActive:true,redirectSellerId:null,AND:[{slug:{not:null}},{slug:{not:''}}]};
export type PublicSeller={id:number;name:string;slug:string|null;logoUrl:string|null};
export const sellerSelection={id:true,name:true,slug:true,logoUrl:true} as const;
export function uniqueSlugs<T extends {slug:string|null}>(rows:T[]):T[]{
  const seen=new Set<string>();
  return rows.filter(s=>{const key=s.slug?.trim().toLowerCase();if(!key||seen.has(key))return false;seen.add(key);return true;});
}
export async function listTopSellers(limit:number){
  return uniqueSlugs(await prisma.sellerV2.findMany({where:{...publicSellerWhere,OR:[{topSeller:true},{top40:true},{coupon:true}]},select:sellerSelection,orderBy:[{name:'asc'},{id:'asc'}],take:limit}));
}
