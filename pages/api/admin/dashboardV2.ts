import type {NextApiRequest,NextApiResponse} from 'next';
import {Prisma} from '@prisma/client';
import {prisma} from '../../../lib/prisma';
import {cookieName,getAdmin} from '../../../lib/adminSession';

type DbCount=number|bigint|string|null;
const count=(n:DbCount)=>Number(n||0);
const asDate=(n:Date|null)=>n?n.toISOString():null;
const PAGE_SIZE=25;
const validId=(n:number)=>Number.isSafeInteger(n)&&n>0&&n<=2147483647;
type Issue='noSlug'|'noCategory'|'noDescription'|'noOffer'|'stale';

export default async function handler(req:NextApiRequest,res:NextApiResponse){
  res.setHeader('Cache-Control','no-store');
  try{
    if(!await getAdmin(req.cookies[cookieName]))return res.status(401).end();
    if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).end();}
    const cutoff=new Date(Date.now()-30*86400000);
    // One row per active, non-redirected V2 record. Existence checks avoid duplicate counts.
    const positive=Prisma.sql`o.isActive=1 AND o.rate>0 AND o.unit<>'NONE' AND cb.isActive=1`;
    const state=Prisma.sql`
      SELECT s.id,s.name,
        CASE WHEN TRIM(COALESCE(s.slug,''))<>'' AND TRIM(s.name)<>'' THEN 1 ELSE 0 END AS hasSlug,
        CASE WHEN TRIM(COALESCE(s.description,''))<>'' THEN 1 ELSE 0 END AS hasDescription,
        CASE WHEN EXISTS (
          SELECT 1 FROM CategoriesOnSellersV2 cs JOIN CategoryV2 c ON c.id=cs.categoryId
          WHERE cs.sellerId=s.id AND c.isActive=1 AND c.code IS NOT NULL AND TRIM(COALESCE(c.slug,''))<>''
        ) THEN 1 ELSE 0 END AS hasCategory,
        CASE WHEN EXISTS (
          SELECT 1 FROM CashbackOfferV2 o JOIN CashbackerV2 cb ON cb.id=o.cashbackerId
          WHERE o.sellerId=s.id AND ${positive}
        ) THEN 1 ELSE 0 END AS hasOffer,
        CASE WHEN EXISTS (
          SELECT 1 FROM CashbackOfferV2 o JOIN CashbackerV2 cb ON cb.id=o.cashbackerId
          WHERE o.sellerId=s.id AND ${positive} AND (o.lastCheckedAt IS NULL OR o.lastCheckedAt<${cutoff})
        ) THEN 1 ELSE 0 END AS hasStaleOffer
      FROM SellerV2 s
      WHERE s.isActive=1 AND s.redirectSellerId IS NULL`;
    const issues:Record<Issue,Prisma.Sql>={
      noSlug:Prisma.sql`v.hasSlug=0`,
      noCategory:Prisma.sql`v.hasCategory=0`,
      noDescription:Prisma.sql`v.hasDescription=0`,
      noOffer:Prisma.sql`v.hasOffer=0`,
      stale:Prisma.sql`v.hasStaleOffer=1`
    };
    if(req.query.issue!==undefined){
      const key=req.query.issue;
      const after=req.query.after===undefined?2147483648:Number(req.query.after);
      if(typeof key!=='string'||!Object.prototype.hasOwnProperty.call(issues,key)||(req.query.after!==undefined&&!validId(after)))return res.status(400).json({error:'Filtre invalide'});
      const rows=await prisma.$queryRaw<Array<{id:number;name:string}>>`
        SELECT v.id,v.name FROM (${state}) v
        WHERE ${issues[key as Issue]} AND v.id<${after} ORDER BY v.id DESC LIMIT 26`;
      const page=rows.slice(0,PAGE_SIZE);
      return res.json({rows:page,next:rows.length>PAGE_SIZE?page[page.length-1].id:null});
    }
    const [summary,categoryRows,offers]=await Promise.all([
      prisma.$queryRaw<Array<Record<string,DbCount>>>`
        SELECT COUNT(*) AS total,
          SUM(v.hasSlug=1) AS publicV2,
          SUM(v.hasSlug=0) AS noSlug,
          SUM(v.hasCategory=0) AS noCategory,
          SUM(v.hasDescription=0) AS noDescription,
          SUM(v.hasOffer=0) AS noOffer,
          SUM(v.hasStaleOffer=1) AS stale
        FROM (${state}) v`,
      // Matches the public category listing: direct category + active direct children, one seller per category.
      prisma.$queryRaw<Array<{id:number;name:string;slug:string;parentName:string|null;isIndexable:DbCount;visible:DbCount;pending:DbCount}>>`
        SELECT c.id,c.name,c.slug,p.name AS parentName,c.isIndexable,
          COUNT(DISTINCT v.id) AS visible,
          0 AS pending
        FROM CategoryV2 c
        LEFT JOIN CategoryV2 p ON p.id=c.parentId
        LEFT JOIN CategoryV2 child ON (child.id=c.id OR child.parentId=c.id) AND child.isActive=1 AND child.code IS NOT NULL AND child.slug IS NOT NULL
        LEFT JOIN CategoriesOnSellersV2 cs ON cs.categoryId=child.id
        LEFT JOIN (
          SELECT s.id FROM SellerV2 s
          WHERE s.isActive=1 AND s.redirectSellerId IS NULL AND TRIM(COALESCE(s.slug,''))<>'' AND TRIM(s.name)<>''
            AND EXISTS (SELECT 1 FROM CashbackOfferV2 o JOIN CashbackerV2 cb ON cb.id=o.cashbackerId WHERE o.sellerId=s.id AND ${positive})
        ) v ON v.id=cs.sellerId
        WHERE c.isActive=1 AND c.code IS NOT NULL AND TRIM(COALESCE(c.slug,''))<>''
        GROUP BY c.id,c.name,c.slug,p.name,c.isIndexable ORDER BY c.name`,
      prisma.$queryRaw<Array<{total:DbCount;stale:DbCount;lastChecked:Date|null;lastUpdated:Date|null}>>`
        SELECT COUNT(*) AS total,
          SUM(o.lastCheckedAt IS NULL OR o.lastCheckedAt<${cutoff}) AS stale,
          MAX(o.lastCheckedAt) AS lastChecked,MAX(o.updatedAt) AS lastUpdated
        FROM CashbackOfferV2 o JOIN CashbackerV2 cb ON cb.id=o.cashbackerId JOIN SellerV2 s ON s.id=o.sellerId
        WHERE s.isActive=1 AND s.redirectSellerId IS NULL AND ${positive}`
    ]);
    const metrics=Object.fromEntries(Object.entries(summary[0]||{}).map(([k,v])=>[k,count(v)]));
    const offer=offers[0];
    return res.json({
      measuredAt:new Date().toISOString(),metrics,
      offers:{total:count(offer?.total??0),stale:count(offer?.stale??0),lastChecked:asDate(offer?.lastChecked??null),lastUpdated:asDate(offer?.lastUpdated??null)},
      categories:categoryRows.map(c=>({id:c.id,name:c.name,slug:c.slug,parentName:c.parentName,isIndexable:count(c.isIndexable)===1,visible:count(c.visible),pending:count(c.pending)}))
    });
  }catch{return res.status(500).json({error:'Tableau de bord indisponible.'});}
}
