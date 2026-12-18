// Shared, side-effect-free validation for the Excel V2 offers importer.
export const MAX_OFFER_IMPORT=100;
export const OFFER_TYPES=['WEB','GIFT_CARD','AUTOMATIC'] as const;
export const OFFER_UNITS=['Percent','Euro','None'] as const;
export type ImportOffer={
  line:number;sellerId:number;cashbackerId:number;type:typeof OFFER_TYPES[number];
  rate:number;unit:typeof OFFER_UNITS[number];isActive:boolean;isRangeRate:boolean;
  description:string|null;sellerName:string|null;cashbackerName:string|null;
};
export type ImportError={line:number;message:string};
export type OfferValues={rate:number;unit:string;isActive:boolean;isRangeRate:boolean;description:string|null};
export type OfferPreview={line:number;sellerId:number;cashbackerId:number;sellerName:string;cashbackerName:string;type:string;action:'create'|'update'|'check';before:OfferValues|null;after:OfferValues;lastCheckedAt:string|null;warning:string|null};
const id=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>0&&n<=2147483647;
const optionalText=(v:unknown,max:number):v is string|null=>v===null||(typeof v==='string'&&v.length<=max);
export const offerKey=(row:Pick<ImportOffer,'sellerId'|'cashbackerId'|'type'>)=>row.sellerId+':'+row.cashbackerId+':'+row.type;

export function validateOfferRows(raw:unknown):{rows:ImportOffer[];errors:ImportError[]}{
  if(!Array.isArray(raw)||!raw.length||raw.length>MAX_OFFER_IMPORT)return {rows:[],errors:[{line:0,message:'Le lot doit contenir 1 à '+MAX_OFFER_IMPORT+' offres.'}]};
  const rows:ImportOffer[]=[];const errors:ImportError[]=[];const seen=new Set<string>();const seenLines=new Set<number>();
  raw.forEach((value,i)=>{
    const line=typeof value?.line==='number'&&Number.isSafeInteger(value.line)&&value.line>=2&&value.line<=1048576?value.line:i+2;
    if(!value||typeof value!=='object'||Array.isArray(value)){errors.push({line,message:'Ligne invalide.'});return;}
    const r=value as Record<string,unknown>;
    if(!id(r.sellerId)||!id(r.cashbackerId)){errors.push({line,message:'Identifiant marchand ou cashbacker invalide.'});return;}
    if(!OFFER_TYPES.includes(r.type as ImportOffer['type'])||!OFFER_UNITS.includes(r.unit as ImportOffer['unit'])){errors.push({line,message:'Type de cashback ou unité inconnue.'});return;}
    if(typeof r.rate!=='number'||!Number.isFinite(r.rate)||r.rate<0||(r.unit==='Percent'&&r.rate>100)||(r.unit==='None'&&r.rate!==0)){errors.push({line,message:'Taux invalide pour cette unité.'});return;}
    if(typeof r.isActive!=='boolean'||typeof r.isRangeRate!=='boolean'||(r.unit==='None'&&r.isRangeRate)){errors.push({line,message:'Statuts actif / jusqu’à invalides.'});return;}
    if(!optionalText(r.description,10000)||!optionalText(r.sellerName,255)||!optionalText(r.cashbackerName,255)){errors.push({line,message:'Conditions ou noms invalides.'});return;}
    const row:ImportOffer={line,sellerId:r.sellerId,cashbackerId:r.cashbackerId,type:r.type as ImportOffer['type'],rate:r.rate,unit:r.unit as ImportOffer['unit'],isActive:r.isActive,isRangeRate:r.isRangeRate,description:r.description?.trim()||null,sellerName:r.sellerName?.trim()||null,cashbackerName:r.cashbackerName?.trim()||null};
    const key=offerKey(row);
    if(seen.has(key)||seenLines.has(line)){errors.push({line,message:'Offre ou numéro de ligne en double dans le fichier.'});return;}
    seen.add(key);seenLines.add(line);rows.push(row);
  });
  return {rows,errors};
}

const header=(v:unknown)=>String(v??'').trim().toLowerCase();
const text=(v:unknown)=>v===null||v===undefined||String(v).trim()===''?null:typeof v==='string'?v.trim():undefined;
const numeric=(v:unknown)=>typeof v==='number'?v:typeof v==='string'&&/^\d+$/.test(v.trim())?Number(v.trim()):NaN;
const decimal=(v:unknown)=>typeof v==='number'?v:typeof v==='string'&&/^\d+(?:[.,]\d+)?$/.test(v.trim())?Number(v.trim().replace(',','.')):NaN;
const bool=(v:unknown)=>{
  if(v===true||v===1||['oui','true','1'].includes(header(v)))return true;
  if(v===false||v===0||['non','false','0'].includes(header(v)))return false;
  return undefined;
};

export function parseOfferSheet(sheet:unknown[][]):{rows:ImportOffer[];errors:ImportError[]}{
  if(!sheet.length)return {rows:[],errors:[{line:0,message:'Fichier vide.'}]};
  const headers=sheet[0].map(header);
  const required=['sellerid','cashbackerid','type','rate','unit','isactive','israngerate'];
  const allowed=[...required,'description','sellername','cashbackername'];
  const present=headers.filter(Boolean);
  if(required.some(h=>!present.includes(h))||present.some(h=>!allowed.includes(h))||present.length!==new Set(present).size)return {rows:[],errors:[{line:1,message:'Colonnes manquantes, inconnues ou en double. Utilisez le format indiqué.'}]};
  const get=(r:unknown[],h:string)=>r[headers.indexOf(h)];
  const nonempty=sheet.slice(1).map((cells,i)=>({cells,line:i+2})).filter(({cells})=>cells.some(v=>v!==null&&v!==undefined&&String(v).trim()!==''));
  if(nonempty.some(({cells})=>cells.some((v,i)=>!headers[i]&&v!==null&&v!==undefined&&String(v).trim()!=='')))return {rows:[],errors:[{line:1,message:'Des données se trouvent dans une colonne sans en-tête.'}]};
  if(nonempty.length>MAX_OFFER_IMPORT)return {rows:[],errors:[{line:0,message:'Maximum '+MAX_OFFER_IMPORT+' offres par lot. Divisez le fichier.'}]};
  const raw=nonempty.map(({cells,line})=>{
    const unit=header(get(cells,'unit'));
    const canonicalUnit=unit==='%'||unit==='percent'||unit==='pourcentage'?'Percent':unit==='€'||unit==='euro'?'Euro':unit==='none'||unit==='aucun'?'None':unit;
    return {line,sellerId:numeric(get(cells,'sellerid')),cashbackerId:numeric(get(cells,'cashbackerid')),type:String(get(cells,'type')??'').trim().toUpperCase(),rate:decimal(get(cells,'rate')),unit:canonicalUnit,isActive:bool(get(cells,'isactive')),isRangeRate:bool(get(cells,'israngerate')),description:text(get(cells,'description')),sellerName:text(get(cells,'sellername')),cashbackerName:text(get(cells,'cashbackername'))};
  });
  return validateOfferRows(raw);
}
