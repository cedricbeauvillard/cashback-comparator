export const MAX_SELLER_IMPORT=500;
export type SellerInput={line:number;reference:string|null;name:string;slug:string};
export type SellerError={line:number;message:string};
export type SellerExisting={id:number;name:string;slug:string|null;isActive:boolean;redirectSellerId:number|null};
export type SellerPreview=SellerInput & {action:'create'|'existing';id:number|null};
const normalized=(value:string)=>value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ').toLowerCase();
export const slugForSeller=(name:string)=>normalized(name).replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
const clean=(s:unknown)=>typeof s==='string'?s.trim().normalize('NFC'):'';
export function validateSellerRows(raw:unknown):{rows:SellerInput[];errors:SellerError[]}{
  const rows:SellerInput[]=[],errors:SellerError[]=[];
  if(!Array.isArray(raw)||!raw.length||raw.length>MAX_SELLER_IMPORT)return {rows,errors:[{line:0,message:'Le fichier doit contenir 1 à '+MAX_SELLER_IMPORT+' marchands.'}]};
  const names=new Set<string>(),slugs=new Set<string>(),refs=new Set<string>(),lines=new Set<number>();
  raw.forEach((v,i)=>{
    const line=typeof v?.line==='number'&&Number.isSafeInteger(v.line)&&v.line>=2&&v.line<=1048576?v.line:i+2;
    if(!v||typeof v!=='object'||Array.isArray(v)){errors.push({line,message:'Ligne invalide.'});return;}
    const name=clean(v.name),slug=clean(v.slug)||slugForSeller(name),reference=clean(v.reference)||null;
    if(!name||name.length>255||/[\u0000-\u001f\u007f]/.test(name)||!slug||slug.length>191||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||slug.startsWith('meilleur-cashback-')||reference&&(reference.length>100||/[\u0000-\u001f\u007f]/.test(reference))||
      (v.slug!=null&&typeof v.slug!=='string')||(v.reference!=null&&typeof v.reference!=='string')){
      errors.push({line,message:'Nom, référence ou slug invalide. Le slug doit être court, avec lettres minuscules, chiffres et tirets.'});return;
    }
    const key=normalized(name);
    if(names.has(key)||slugs.has(slug)||lines.has(line)||(reference!==null&&refs.has(reference))){
      errors.push({line,message:'Nom, slug, référence ou ligne en double dans le fichier.'});return;
    }
    names.add(key);slugs.add(slug);lines.add(line);if(reference)refs.add(reference);
    rows.push({line,reference,name,slug});
  });
  return {rows,errors};
}
export function parseSellerSheet(sheet:unknown[][]){
  if(!sheet.length)return validateSellerRows([]);
  const alias:Record<string,string>={'name':'name','nom':'name','marchand':'name','nom a creer':'name','nom marchand':'name','slug':'slug','slug propose':'slug','reference':'reference','reference provisoire':'reference','ref_provisoire':'reference'};
  const headers=sheet[0].map(v=>alias[normalized(String(v??''))]||'');
  if(!headers.includes('name')||headers.filter(Boolean).length!==new Set(headers.filter(Boolean)).size||
    sheet[0].some((v,i)=>String(v??'').trim()&&!headers[i]))return {rows:[],errors:[{line:1,message:'Utilisez les colonnes nom (obligatoire), slug et référence (facultatives).'}]};
  const raw=sheet.slice(1).map((cells,i)=>({cells,line:i+2})).filter(({cells})=>cells.some(v=>String(v??'').trim()));
  if(raw.some(({cells})=>cells.some((v,i)=>!headers[i]&&String(v??'').trim())))return {rows:[],errors:[{line:1,message:'Des données se trouvent dans une colonne sans en-tête reconnu.'}]};
  return validateSellerRows(raw.map(({cells,line})=>({line,name:cells[headers.indexOf('name')],slug:cells[headers.indexOf('slug')],reference:cells[headers.indexOf('reference')]})));
}
export function prepareSellers(rows:SellerInput[],catalog:SellerExisting[]):{entries:SellerPreview[];errors:SellerError[]}{
  const names=new Map<string,SellerExisting[]>(),slugs=new Map<string,SellerExisting[]>();
  const entries:SellerPreview[]=[],errors:SellerError[]=[];
  const add=(map:Map<string,SellerExisting[]>,key:string,s:SellerExisting)=>{map.set(key,[...(map.get(key)||[]),s]);};
  catalog.forEach(s=>{add(names,normalized(s.name),s);if(s.slug)add(slugs,normalized(s.slug),s);});
  rows.forEach(r=>{
    const candidates=Array.from(new Map([...(names.get(normalized(r.name))||[]),...(slugs.get(normalized(r.slug))||[])].map(s=>[s.id,s])).values());
    if(!candidates.length){entries.push({...r,action:'create',id:null});return;}
    const s=candidates[0];
    if(candidates.length===1&&normalized(s.name)===normalized(r.name)&&s.slug===r.slug&&s.isActive&&s.redirectSellerId===null){
      entries.push({...r,name:s.name,action:'existing',id:s.id});return;
    }
    errors.push({line:r.line,message:'Conflit de nom ou slug avec '+candidates.slice(0,5).map(c=>c.name+' (#'+c.id+')').join(', ')+'. Aucun marchand ne sera écrasé.'});
  });
  return {entries,errors};
}
