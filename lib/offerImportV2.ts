// Shared, side-effect-free validation for the Excel V2 offers importer.
export const MAX_OFFER_IMPORT=100; // one atomic server-side batch
export const MAX_OFFER_FILE=10000;
export type ImportPlatform={id:number;name:string};
export const OFFER_TYPES=['WEB','GIFT_CARD','AUTOMATIC'] as const;
export const OFFER_UNITS=['Percent','Euro','None'] as const;
export type ImportOffer={
  line:number;sellerId:number;cashbackerId:number;type:typeof OFFER_TYPES[number];
  rate:number;unit:typeof OFFER_UNITS[number];isActive:boolean;isRangeRate:boolean;
  description:string|null;sellerName:string|null;cashbackerName:string|null;url:string|null;checkedAt:string|null;
};
export type ImportError={line:number;message:string};
export type OfferValues={rate:number;unit:string;isActive:boolean;isRangeRate:boolean;description:string|null;url:string|null};
export type OfferPreview={line:number;sellerId:number;cashbackerId:number;sellerName:string;cashbackerName:string;type:string;action:'create'|'update'|'check';before:OfferValues|null;after:OfferValues;lastCheckedAt:string|null;warning:string|null};
const id=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>0&&n<=2147483647;
const optionalText=(v:unknown,max:number):v is string|null=>v===null||(typeof v==='string'&&v.length<=max);
export const offerKey=(row:Pick<ImportOffer,'sellerId'|'cashbackerId'|'type'>)=>row.sellerId+':'+row.cashbackerId+':'+row.type;

export function validateOfferRows(raw:unknown,limit=MAX_OFFER_IMPORT):{rows:ImportOffer[];errors:ImportError[]}{
  if(!Array.isArray(raw)||!raw.length||raw.length>limit)return {rows:[],errors:[{line:0,message:'Le lot doit contenir 1 à '+limit+' offres.'}]};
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
    const url=r.url??null,checkedAt=r.checkedAt??null;
    if(!optionalText(url,2048)||!validUrl(url)||!optionalText(checkedAt,40)||!validDate(checkedAt)){
      errors.push({line,message:'URL ou date de contrôle invalide.'});return;
    }
    const row:ImportOffer={line,sellerId:r.sellerId,cashbackerId:r.cashbackerId,type:r.type as ImportOffer['type'],rate:r.rate,unit:r.unit as ImportOffer['unit'],isActive:r.isActive,isRangeRate:r.isRangeRate,description:r.description?.trim()||null,sellerName:r.sellerName?.trim()||null,cashbackerName:r.cashbackerName?.trim()||null,url:url?.trim()||null,checkedAt:checkedAt?new Date(checkedAt).toISOString():null};
    const key=offerKey(row);
    if(seen.has(key)||seenLines.has(line)){errors.push({line,message:'Offre ou numéro de ligne en double dans le fichier.'});return;}
    seen.add(key);seenLines.add(line);rows.push(row);
  });
  return {rows,errors};
}

const header=(v:unknown)=>String(v??'').replace(/^\uFEFF/,'').trim().toLowerCase();
function validUrl(v:string|null){
  if(v===null)return true;
  try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password;}catch{return false;}
}
function validDate(v:string|null){
  if(v===null)return true;
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,19)===v.slice(0,19)&&Date.parse(v)<=Date.now()+60000;
}
const dateCell=(v:unknown):string|null|undefined=>{
  if(v===null||v===undefined||String(v).trim()==='')return null;
  if(v instanceof Date)return Number.isFinite(v.getTime())?v.toISOString():undefined;
  if(typeof v!=='string')return undefined;
  const s=v.trim();
  if(!/^\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z?)?$/.test(s))return undefined;
  const iso=s.length===10?s+'T00:00:00Z':s.replace(' ','T')+(s.endsWith('Z')?'':'Z');
  const d=new Date(iso);
  return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s.slice(0,10)?d.toISOString():undefined;
};
const text=(v:unknown)=>v===null||v===undefined||String(v).trim()===''?null:typeof v==='string'?v.trim():undefined;
const numeric=(v:unknown)=>typeof v==='number'?v:typeof v==='string'&&/^\d+$/.test(v.trim())?Number(v.trim()):NaN;
const decimal=(v:unknown)=>typeof v==='number'?v:typeof v==='string'&&/^\d+(?:[.,]\d+)?$/.test(v.trim())?Number(v.trim().replace(',','.')):NaN;
const bool=(v:unknown)=>{
  if(v===true||v===1||['oui','true','1'].includes(header(v)))return true;
  if(v===false||v===0||['non','false','0'].includes(header(v)))return false;
  return undefined;
};

export function parseOfferSheet(sheet:unknown[][],platforms:ImportPlatform[]=[]):{rows:ImportOffer[];errors:ImportError[]}{
  if(!sheet.length)return {rows:[],errors:[{line:0,message:'Fichier vide.'}]};
  const headers=sheet[0].map(header);
  const master=['seller id','marchand','plateforme','type','nouveau taux','nouvelle unité','nouveau jusqu à'].every(h=>headers.includes(h));
  const required=['sellerid','cashbackerid','type','rate','unit','isactive','israngerate'];
  const allowed=[...required,'description','sellername','cashbackername','url','checkedat'];
  const masterAllowed=['seller id','marchand','plateforme','type','id offre existante','ancien taux','ancienne unité','ancien jusqu à','nouveau taux','nouvelle unité','nouveau jusqu à','action','marchand source','méthode','date extraction','fichier'];
  const present=headers.filter(Boolean);
  if((!master&&required.some(h=>!present.includes(h)))||present.some(h=>!(master?masterAllowed:allowed).includes(h))||present.length!==new Set(present).size)return {rows:[],errors:[{line:1,message:'Colonnes manquantes, inconnues ou en double. Utilisez le modèle ou le CSV des taux préparés depuis le Master.'}]};
  const get=(r:unknown[],h:string)=>r[headers.indexOf(h)];
  const nonempty=sheet.slice(1).map((cells,i)=>({cells,line:i+2})).filter(({cells})=>cells.some(v=>v!==null&&v!==undefined&&String(v).trim()!==''));
  if(nonempty.some(({cells})=>cells.some((v,i)=>!headers[i]&&v!==null&&v!==undefined&&String(v).trim()!=='')))return {rows:[],errors:[{line:1,message:'Des données se trouvent dans une colonne sans en-tête.'}]};
  if(nonempty.length>MAX_OFFER_FILE)return {rows:[],errors:[{line:0,message:'Maximum '+MAX_OFFER_FILE+' offres par fichier.'}]};
  const errors:ImportError[]=[];
  const raw=nonempty.map(({cells,line})=>{
    const unit=header(get(cells,master?'nouvelle unité':'unit'));
    const canonicalUnit=unit==='%'||unit==='percent'||unit==='pourcentage'?'Percent':unit==='€'||unit==='euro'?'Euro':unit==='none'||unit==='aucun'?'None':unit;
    const platform=master?platforms.filter(p=>header(p.name)===header(get(cells,'plateforme'))):[];
    const checkedAt=dateCell(get(cells,master?'date extraction':'checkedat'));
    if(!master&&text(get(cells,'url'))===undefined)errors.push({line,message:'URL invalide.'});
    if(checkedAt===undefined)errors.push({line,message:'Date de contrôle invalide (AAAA-MM-JJ ou date et heure ISO).'});
    if(master&&platform.length!==1)errors.push({line,message:'Plateforme inconnue ou ambiguë dans le Master.'});
    if(master&&!text(get(cells,'marchand')))errors.push({line,message:'Le nom du marchand est obligatoire dans le format Master.'});
    return {line,sellerId:numeric(get(cells,master?'seller id':'sellerid')),cashbackerId:master?platform[0]?.id:numeric(get(cells,'cashbackerid')),type:String(get(cells,'type')??'').trim().toUpperCase(),rate:decimal(get(cells,master?'nouveau taux':'rate')),unit:canonicalUnit,isActive:master?true:bool(get(cells,'isactive')),isRangeRate:bool(get(cells,master?'nouveau jusqu à':'israngerate')),description:master?null:text(get(cells,'description')),sellerName:text(get(cells,master?'marchand':'sellername')),cashbackerName:master?platform[0]?.name:text(get(cells,'cashbackername')),url:master?null:text(get(cells,'url')),checkedAt};
  });
  const result=validateOfferRows(raw,MAX_OFFER_FILE);
  return {rows:result.rows,errors:[...errors,...result.errors]};
}
export function splitOfferBatches(rows:ImportOffer[]):ImportOffer[][]{
  const result:ImportOffer[][]=[];
  for(let i=0;i<rows.length;i+=MAX_OFFER_IMPORT)result.push(rows.slice(i,i+MAX_OFFER_IMPORT));
  return result;
}
