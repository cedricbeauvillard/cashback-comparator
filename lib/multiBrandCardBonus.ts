// Presentation only: imports and administrative editors must keep raw rates.
// Sources: https://www.ebuyclub.com/selection-bons-d-achat/ebuycard-113
// https://www.poulpeo.com/conditions-utilisation.html (section 3.7)
const CARD_BONUS_POINTS = 0.5;
export type MultiBrandCard = 'eBuyCard' | 'Poulpeo Card';
export type CardBonusDisplay = {baseRate: number; cardBonus: MultiBrandCard | null};

type OfferInput = {type: string; unit: string; rate: number; baseRate?: number};
type MerchantIdentity = {name: string; slug: string | null};
const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

export function withMultiBrandCardBonus<T extends OfferInput>(
  offer: T, platform: string, merchant: MerchantIdentity,
): T & CardBonusDisplay {
  const baseRate = offer.baseRate ?? offer.rate;
  const raw = {...offer, rate: baseRate, baseRate, cardBonus: null};
  // Do not turn zero/no cashback, fixed euro rewards or other channels into a percentage.
  if (offer.type !== 'GIFT_CARD' || offer.unit.toUpperCase() !== 'PERCENT' ||
      !Number.isFinite(baseRate) || baseRate <= 0) return raw;
  const platformKey = key(platform);
  const cardBonus: MultiBrandCard | null =
    platformKey === 'ebuyclub' ? 'eBuyCard' : platformKey === 'poulpeo' ? 'Poulpeo Card' : null;
  if (!cardBonus) return raw;
  // The multi-merchant card itself earns the bonus only once.
  const cardKey = key(cardBonus);
  if ([merchant.name, merchant.slug ?? ''].some(name => key(name).includes(cardKey))) return raw;
  return {...raw, rate: Number((baseRate + CARD_BONUS_POINTS).toFixed(8)), cardBonus};
}

export const cardBonusLabel = (card: MultiBrandCard) => 'Dont 0,5 % via ' + card;
export const cardBonusCondition = (card: MultiBrandCard) =>
  'Le taux affiché inclut 0,5 % de cashback supplémentaire obtenu en achetant préalablement une ' +
  card + ' puis en réglant intégralement le bon d’achat éligible avec cette carte. Vérifiez le taux de la carte et les conditions avant achat.';
