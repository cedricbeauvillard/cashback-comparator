import {getServerSideSitemap} from 'next-sitemap';
import type {GetServerSideProps} from 'next';
import {RateUnit} from '@prisma/client';
import {prisma} from '../../lib/prisma';

// Same eligibility rules as /categorie/[slug]: approved active category,
// and at least three eligible merchants with a usable legacy page slug.
export const getServerSideProps:GetServerSideProps=async(ctx)=>{
  const categories=await prisma.categoryV2.findMany({
    where:{isActive:true,code:{not:null}},
    select:{id:true,slug:true,parentId:true,isIndexable:true},
  });
  const activeById=new Map(categories.map(c=>[c.id,c]));
  const approved=categories.filter(c=>c.isIndexable&&!!c.slug);
  const base=process.env.NEXT_PUBLIC_DOMAIN_URL;
  if(!base)throw new Error('Missing NEXT_PUBLIC_DOMAIN_URL');
  if(!approved.length)return getServerSideSitemap(ctx,[]);
  const eligibleIds=new Set(approved.map(c=>c.id));
  for(const category of categories){if(category.parentId!==null&&eligibleIds.has(category.parentId)&&approved.some(c=>c.id===category.parentId))eligibleIds.add(category.id);}
  const positive={isActive:true,rate:{gt:0},unit:{not:RateUnit.None},cashbacker:{isActive:true}};
  const sellers=await prisma.sellerV2.findMany({
    where:{isActive:true,redirectSellerId:null,useV2:true,categories:{some:{categoryId:{in:Array.from(eligibleIds)}}},offers:{some:positive}},
    select:{id:true,categories:{where:{categoryId:{in:Array.from(eligibleIds)}},select:{categoryId:true}}},
  });
  const legacy=await prisma.seller.findMany({where:{id:{in:sellers.map(s=>s.id)}},select:{id:true,slug:true}});
  const validIds=new Set(legacy.filter(s=>!!s.slug).map(s=>s.id));
  const counts=new Map<number,Set<number>>();
  function add(categoryId:number,sellerId:number){
    const set=counts.get(categoryId)||new Set<number>();set.add(sellerId);counts.set(categoryId,set);
  }
  for(const seller of sellers){
    if(!validIds.has(seller.id))continue;
    for(const {categoryId} of seller.categories){
      add(categoryId,seller.id);
      const parentId=activeById.get(categoryId)?.parentId;
      if(parentId!=null&&activeById.has(parentId))add(parentId,seller.id);
    }
  }
  const fields=approved.filter(c=>(counts.get(c.id)?.size||0)>=3).map(c=>({loc:new URL('/categorie/'+encodeURIComponent(c.slug!),base).href}));
  if(fields.length>50000)throw new Error('Category sitemap requires partitioning');
  return getServerSideSitemap(ctx,fields);
};
export default function CategoriesSitemap(){}
