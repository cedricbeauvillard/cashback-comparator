import {RateUnit} from '@prisma/client';
import type {GetServerSideProps} from 'next';
import type {ComponentProps} from 'react';
import PilotJoueclubPage, {MerchantCategoryLink} from '../../components/business/PilotJoueclubPage';
import {prisma} from '../../lib/prisma';

export type SellerPageProps=ComponentProps<typeof PilotJoueclubPage>;
const prefix='meilleur-cashback-';
export default function SellerPage(props:SellerPageProps){return <PilotJoueclubPage {...props}/>;}

export const getServerSideProps:GetServerSideProps<SellerPageProps>=async(context)=>{
  const raw=context.params?.pid;
  if(!Array.isArray(raw))return {notFound:true};
  const path=raw.join('/');
  if(!path.startsWith(prefix)||path.length<=prefix.length)return {notFound:true};
  const slug=path.slice(prefix.length);
  try{
    // Exact spelling first; deterministic ID tie-breaker for pre-existing duplicate slugs.
    const matches=await prisma.sellerV2.findMany({where:{slug},select:{id:true,slug:true,isActive:true,redirectSellerId:true},orderBy:{id:'asc'}});
    const exact=matches.filter(m=>m.slug===slug);
    const candidates=exact.length?exact:matches;
    const match=candidates.find(m=>m.isActive&&m.redirectSellerId===null)||candidates.find(m=>m.redirectSellerId!==null);
    if(!match)return {notFound:true};
    if(match.redirectSellerId!==null){
      let current=match;
      const seen=new Set<number>([current.id]);
      for(let i=0;i<10&&current.redirectSellerId!==null;i++){
        const id=current.redirectSellerId;
        if(seen.has(id))return {notFound:true};
        seen.add(id);
        const next=await prisma.sellerV2.findUnique({where:{id},select:{id:true,slug:true,isActive:true,redirectSellerId:true}});
        if(!next)return {notFound:true};
        current=next;
      }
      if(current.redirectSellerId!==null||!current.isActive||!current.slug?.trim()||current.slug===slug)return {notFound:true};
      return {redirect:{destination:'/seller/'+prefix+encodeURIComponent(current.slug),statusCode:301}};
    }
    const v2=await prisma.sellerV2.findUnique({where:{id:match.id},include:{categories:{where:{category:{isActive:true}},include:{category:{include:{parent:{select:{name:true,slug:true,isActive:true,code:true}}}}}},offers:{where:{isActive:true},include:{cashbacker:true}}}});
    if(!v2||!v2.isActive||v2.redirectSellerId!==null||!v2.slug?.trim())return {notFound:true};
        const merchantCategories: MerchantCategoryLink[] = [];
        const seenCategories = new Set<string>();
        for (const link of [...v2.categories].sort((a,b) => Number(b.isPrimary) - Number(a.isPrimary) || a.category.sortOrder - b.category.sortOrder || a.category.name.localeCompare(b.category.name, 'fr'))) {
          const c = link.category;
          if (c.code === null || !c.slug || !c.slug.trim() || seenCategories.has(c.slug)) continue;
          seenCategories.add(c.slug);
          const parent = c.parent;
          merchantCategories.push({name: c.name, slug: c.slug, parent: parent?.isActive && parent.code !== null && parent.slug && parent.slug !== c.slug ? {name: parent.name, slug: parent.slug} : null});
          if (merchantCategories.length === 6) break;
        }
        let relatedMerchants: {name: string; slug: string}[] = [];
        try {
          const modern = v2.categories.filter(c => c.category.code !== null);
          const own = modern.length ? modern : v2.categories;
          const categoryIds = own.map(c => c.categoryId);
          const familyIds = modern.map(c => c.category.parentId ?? c.categoryId);
          const family = familyIds.length ? await prisma.categoryV2.findMany({
            where: {isActive: true, code: {not: null}, OR: [{id: {in: familyIds}}, {parentId: {in: familyIds}}]},
            select: {id: true},
          }) : [];
          const searchIds = Array.from(new Set([...categoryIds, ...family.map(c => c.id)]));
          if (categoryIds.length) {
            const candidates = await prisma.sellerV2.findMany({
              where: {id: {not: v2.id}, isActive: true, redirectSellerId: null,
                categories: {some: {categoryId: {in: searchIds}}},
                offers: {some: {isActive: true, rate: {gt: 0}, unit: {not: RateUnit.None}, cashbacker: {isActive: true}}}},
              select: {id: true, name: true, slug: true, topSeller: true, top40: true,
                categories: {where: {category: {isActive: true}}, select: {categoryId: true, isPrimary: true, category: {select: {code: true}}}},
                offers: {where: {isActive: true, rate: {gt: 0}, unit: {not: RateUnit.None}, cashbacker: {isActive: true}}, select: {cashbackerId: true}}},
            });
            const ranked = candidates.filter(c => !!c.slug?.trim()).map(c => {
              const effective = c.categories.some(cat => cat.category.code !== null) ? c.categories.filter(cat => cat.category.code !== null) : c.categories;
              const shared = effective.filter(cat => categoryIds.includes(cat.categoryId));
              const tier = shared.length ? 2 : effective.some(cat => searchIds.includes(cat.categoryId)) ? 1 : 0;
              const primary = shared.some(cat => cat.isPrimary && own.some(own => own.isPrimary && own.categoryId === cat.categoryId));
              const score = (primary ? 40 : 0) + (shared.some(cat => !cat.isPrimary || !own.some(own => own.isPrimary && own.categoryId === cat.categoryId)) ? 15 : 0)
                 + (c.top40 ? 15 : c.topSeller ? 8 : 0) + Math.min(10, new Set(c.offers.map(o => o.cashbackerId)).size * 2);
              return {id: c.id, name: c.name, slug: c.slug!, score, primary, tier};
            }).filter(c => c.tier > 0).sort((a,b) => b.tier - a.tier || b.score - a.score || a.id - b.id);
            const stable = (id: number) => {
              let h = Math.imul(v2.id, 16777619) ^ id;
              h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
              return (h ^ (h >>> 16)) >>> 0;
            };
            const discovery = ranked.slice(4).sort((a,b) => b.tier - a.tier || Number(b.primary) - Number(a.primary) || stable(a.id) - stable(b.id) || a.id - b.id).slice(0,2);
            relatedMerchants = [...ranked.slice(0,4), ...discovery].filter((c,i,all)=>c.slug!==v2.slug&&all.findIndex(r=>r.slug===c.slug)===i).map(({name,slug}) => ({name,slug}));
          }
        } catch (error) {
          console.error('Related merchants unavailable', error);
        }
        const page: SellerPageProps = {
          merchantCategories,
          relatedMerchants,
          name: v2.name,
          merchantDescription: v2.description,
          merchantLogoUrl: v2.logoUrl,
          slug: v2.slug!,
          platforms: await prisma.cashbackerV2.findMany({where: {isActive: true}, orderBy: {rank: 'asc'}, select: {id: true, name: true, logoUrl: true, rank: true, score: true, signupBonus: true, sponsorshipUrl: true, reviewsUrl: true}}),
          offers: v2.offers.filter(o => o.cashbacker.isActive).map((o) => ({
            id: o.id,
            type: o.type,
            rate: o.rate,
            unit: o.unit === RateUnit.Percent ? 'PERCENT' : o.unit === RateUnit.Euro ? 'EURO' : 'NONE',
            isRangeRate: o.isRangeRate,
            description: o.description,
            lastCheckedAt: o.lastCheckedAt?.toISOString() ?? null,
            cashbacker: {
              id: o.cashbacker.id, name: o.cashbacker.name, logoUrl: o.cashbacker.logoUrl,
              rank: o.cashbacker.rank, score: o.cashbacker.score,
              signupBonus: o.cashbacker.signupBonus,
              sponsorshipUrl: o.cashbacker.sponsorshipUrl, reviewsUrl: o.cashbacker.reviewsUrl,
            },
          })),
        };
    return {props:page};
  }catch(error){
    // A database outage must not silently return thousands of indexable 404s.
    console.error('Seller V2 unavailable',error);
    throw error;
  }
};
