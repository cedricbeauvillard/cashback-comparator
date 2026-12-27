import {RateUnit} from '@prisma/client';
import {prisma} from './prisma';

export type RecentMerchant = {
  id: number;
  name: string;
  slug: string;
  logoUrl: string | null;
  webPercent: number | null;
  webEuro: number | null;
};

const positiveOffer = {
  rate: {gt: 0},
  unit: {not: RateUnit.None},
  isActive: true,
  cashbacker: {isActive: true},
};

// Le schéma n'enregistre pas la date de création du marchand.
// Un ID décroissant sert uniquement d'approximation de l'ordre de référencement.
export async function getRecentMerchants(limit: number): Promise<RecentMerchant[]> {
  const size = Math.min(50, Math.max(0, Math.floor(limit)));
  const result: RecentMerchant[] = [];
  const seenSlugs = new Set<string>();
  let beforeId: number | undefined;
  while (result.length < size) {
    const batch = await prisma.sellerV2.findMany({
      where: {
        isActive: true,
        redirectSellerId: null,
        ...(beforeId === undefined ? {} : {id: {lt: beforeId}}),
        offers: {some: positiveOffer},
      },
      orderBy: {id: 'desc'},
      take: 100,
      select: {
        id: true, name: true, slug: true, logoUrl: true,
        offers: {where: positiveOffer, select: {type: true, unit: true, rate: true}},
      },
    });
    if (batch.length === 0) break;
    beforeId = batch[batch.length - 1].id;
    for (const seller of batch) {
      if (!seller.slug?.trim() || seenSlugs.has(seller.slug)) continue;
      const web = seller.offers.filter(o => o.type === 'WEB');
      const max = (unit: RateUnit) => {
        const rates = web.filter(o => o.unit === unit).map(o => o.rate);
        return rates.length ? Math.max(...rates) : null;
      };
      result.push({
        id: seller.id, name: seller.name, slug: seller.slug,
        logoUrl: seller.logoUrl || null,
        webPercent: max(RateUnit.Percent), webEuro: max(RateUnit.Euro),
      });
      seenSlugs.add(seller.slug);
      if (result.length === size) break;
    }
    if (batch.length < 100) break;
  }
  return result;
}
