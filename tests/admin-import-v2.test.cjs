const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
let ts;try{ts=require('typescript');}catch{}
const root=path.join(__dirname,'..');
function load(name, deps={}){
  const source=fs.readFileSync(path.join(root,name),'utf8');
  let code;
  if(ts){
    const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020},reportDiagnostics:true});
    assert.equal(compiled.diagnostics.length,0);
    code=compiled.outputText;
  }else{
    // Native TypeScript stripping on Node 24, fallback only for local tests without dependencies.
    code=require('node:module').stripTypeScriptTypes(source,{mode:'strip'});
    const names=[];
    code=code.replace(/^import\s+(?:type\s+)?(\{[^}]+\})\s+from\s+(['"][^'"]+['"]);?$/gm,'const $1=require($2);')
      .replace(/^export (const|function|async function) (\w+)/gm,(_m,kind,key)=>{names.push(key);return kind+' '+key;})
      .replace(/^export default async function (\w+)/gm,(_m,key)=>{names.push('default:'+key);return 'async function '+key;});
    code+='\n'+names.map(n=>n.startsWith('default:')?'exports.default='+n.split(':')[1]:'exports.'+n+'='+n).join(';');
  }
  const exports={};
  Function('exports','require',code)(exports,id=>id in deps?deps[id]:require(id));
  return exports;
}
const offer=load('lib/offerImportV2.ts'),seller=load('lib/sellerImportV2.ts'),csv=load('lib/adminImportCsv.ts'),proof=load('lib/adminImportProof.ts');
const sample={line:2,sellerId:1,cashbackerId:2,type:'WEB',rate:5,unit:'Percent',isActive:true,isRangeRate:false,description:null,sellerName:'Marchand France',cashbackerName:'IGraal',url:null,checkedAt:null};
const canonical=['sellerId','sellerName','cashbackerId','cashbackerName','type','rate','unit','isActive','isRangeRate','description','url','checkedAt'];
test('CSV UTF-8 Excel: quoted decimals, semicolons, newlines and escaping',()=>{
  const rows=[['nom','conditions'],['Évasion Belgique','A; B\n"test"']];
  assert.deepEqual(csv.parseImportCsv(csv.importCsv(rows)),rows);
  assert.throws(()=>csv.parseImportCsv('nom;slug\n"non fermé;abc'));
  assert.ok(csv.importCsv([['=HYPERLINK("https://example.com")']]).includes("'="));
});
test('validates full 7,386-line file, batches of 100; duplicates blocked across lots',()=>{
  const rows=Array.from({length:7386},(_,i)=>[i+1,'Marchand '+i,2,'IGraal','WEB','5,5','%','OUI','NON',null,null,null]);
  const parsed=offer.parseOfferSheet([canonical,...rows]);
  assert.equal(parsed.errors.length,0);assert.equal(parsed.rows.length,7386);
  assert.equal(offer.splitOfferBatches(parsed.rows).length,74);
  assert.equal(offer.splitOfferBatches(parsed.rows).at(-1).length,86);
  assert.equal(offer.parseOfferSheet([canonical,...rows,rows[0]]).errors.length,1);
  assert.ok(offer.validateOfferRows(parsed.rows).errors.length); // server never accepts over 100
});
test('reads actual Master header shape, units, types, and dates without interpreting commercial conditions',()=>{
  const headers=['Seller ID','Marchand','Plateforme','Type','ID offre existante','Ancien taux','Ancienne unité','Ancien jusqu à','Nouveau taux','Nouvelle unité','Nouveau jusqu à','Action','Marchand source','Méthode','Date extraction','Fichier'];
  const row=['1','Marchand France','iGraal','GIFT_CARD','','','','','2,5','PERCENT','0','INSERT','Marchand France','ID','2020-12-26 10:00:00','test'];
  const result=offer.parseOfferSheet([headers,row],[{id:2,name:'IGraal'}]);
  assert.equal(result.errors.length,0);
  assert.equal(result.rows[0].rate,2.5);assert.equal(result.rows[0].unit,'Percent');
  assert.equal(result.rows[0].checkedAt,'2020-12-26T10:00:00.000Z');assert.equal(result.rows[0].type,'GIFT_CARD');
  assert.ok(offer.parseOfferSheet([headers,row],[]).errors.length);
});
test('invalid rates, types, URL, date, and percentage ranges blocked',()=>{
  for(const change of [{rate:105},{rate:-1},{rate:NaN},{type:'UNKNOWN'},{unit:'%'},
    {unit:'None',rate:1},{unit:'None',rate:0,isRangeRate:true},{url:'javascript:alert(1)'},{checkedAt:'2099-01-01T00:00:00.000Z'},{checkedAt:'2020-02-30T00:00:00.000Z'}]){
    assert.ok(offer.validateOfferRows([{...sample,...change}]).errors.length,JSON.stringify(change));
  }
  assert.equal(offer.validateOfferRows([{...sample,unit:'Euro',rate:300}]).errors.length,0);
});
test('names, country suffixes, slugs and references preserved; no automatic fuzzy matching',()=>{
  const p=seller.parseSellerSheet([['référence','nom','slug'],['NEW-001','Google Play France',''],['NEW-002','Google Play Belgique',''],['NEW-003','Évasion Suisse','']]);
  assert.equal(p.errors.length,0);assert.deepEqual(p.rows.map(r=>r.slug),['google-play-france','google-play-belgique','evasion-suisse']);
  const catalog=[{id:42,name:'Google Play Belgique',slug:'google-play-belgique',isActive:true,redirectSellerId:null}];
  const result=seller.prepareSellers(p.rows,catalog);
  assert.equal(result.errors.length,0);assert.deepEqual(result.entries.map(r=>r.action),['create','existing','create']);
  assert.equal(result.entries[1].id,42);
  assert.ok(seller.prepareSellers(p.rows,[{...catalog[0],isActive:false}]).errors.length);
  assert.ok(seller.prepareSellers(p.rows,[{...catalog[0],name:'Autre nom'}]).errors.length);
  assert.ok(seller.parseSellerSheet([['nom'],['Évasion'],['Evasion']]).errors.length);
  assert.ok(seller.parseSellerSheet([['nom','slug'],['Marchand','meilleur-cashback-marchand']]).errors.length);
});
test('signed proof bound to exact snapshot, action scope, session and expiration',()=>{
  const p=proof.issueImportProof('token','offer',[1,2]);
  assert.equal(proof.verifyImportProof('token','offer',p.proof,[1,2]),true);
  assert.equal(proof.verifyImportProof('token','offer',p.proof,[1,3]),false);
  assert.equal(proof.verifyImportProof('token','seller',p.proof,[1,2]),false);
  assert.equal(proof.verifyImportProof('other','offer',p.proof,[1,2]),false);
  assert.equal(proof.verifyImportProof('token','offer','1000000000000.'+'a'.repeat(64),[1,2]),false);
});
function mockDb(){
  let data={
    sellers:[{id:1,name:'Marchand France',slug:'marchand-france',isActive:true,redirectSellerId:null},{id:2,name:'Marchand Belgique',slug:'marchand-belgique',isActive:true,redirectSellerId:null}],
    platforms:[{id:2,name:'IGraal',isActive:true}],
    offers:[{id:12,sellerId:1,cashbackerId:2,type:'WEB',rate:2,unit:'Percent',isActive:true,isRangeRate:false,description:'Conditions historiques',url:'https://example.com/marchand',lastCheckedAt:new Date('2020-01-01'),updatedAt:new Date('2020-01-01')}],
  };
  let failUpdate=false,writes=0;
  const client=state=>({
    sellerV2:{findMany:async({where}={})=>state.sellers.filter(s=>!where||where.id.in.includes(s.id)),
      createMany:async({data:rows})=>{writes++;for(const r of rows)state.sellers.push({...r,id:Math.max(...state.sellers.map(s=>s.id))+1,redirectSellerId:null});return {count:rows.length};}},
    cashbackerV2:{findMany:async({where}={})=>state.platforms.filter(p=>!where?.id||where.id.in.includes(p.id))},
    cashbackOfferV2:{findMany:async({where})=>state.offers.filter(o=>where.OR.some(r=>r.sellerId===o.sellerId&&r.cashbackerId===o.cashbackerId&&r.type===o.type)),
      updateMany:async({where,data:values})=>{writes++;if(failUpdate)return {count:0};const r=state.offers.find(o=>o.id===where.id);if(!r)return {count:0};Object.assign(r,values,{updatedAt:new Date()});return {count:1};},
      createMany:async({data:rows})=>{writes++;for(const r of rows)state.offers.push({...r,id:Math.max(...state.offers.map(o=>o.id))+1,updatedAt:new Date()});return {count:rows.length};}}
  });
  const prisma={get sellerV2(){return client(data).sellerV2;},get cashbackerV2(){return client(data).cashbackerV2;},get cashbackOfferV2(){return client(data).cashbackOfferV2;},
    $transaction:async(fn)=>{const copy=structuredClone(data);const result=await fn(client(copy));data=copy;return result;}};
  return {prisma,get data(){return data;},get writes(){return writes;},failUpdate:()=>{failUpdate=true;}};
}
function endpoints(db){
  const deps={'@prisma/client':{Prisma:{TransactionIsolationLevel:{Serializable:'Serializable'}}},
    '../../../lib/prisma':{prisma:db.prisma},'../../../lib/adminSession':{cookieName:'mc_admin',getAdmin:async v=>v==='token'?{id:1}:null},
    '../../../lib/offerImportV2':offer,'../../../lib/sellerImportV2':seller,'../../../lib/adminImportProof':proof};
  return {offers:load('pages/api/admin/importOffersV2.ts',deps).default,sellers:load('pages/api/admin/importSellersV2.ts',deps).default};
}
async function call(handler,body,cookies={mc_admin:'token'},headers={'content-type':'application/json','sec-fetch-site':'same-origin'}){
  const res={code:200,body:null,setHeader(){},status(n){this.code=n;return this;},json(v){this.body=v;return this;},end(){return this;}};
  await handler({method:'POST',body,cookies,headers},res);return res;
}
test('offer API preview read-only, writes on explicit signed commit, preserves blank conditions and URL',async()=>{
  const db=mockDb(),h=endpoints(db).offers;
  const rows=[sample,{...sample,line:3,sellerId:2,sellerName:'Marchand Belgique',type:'GIFT_CARD',unit:'Euro',rate:12}];
  const a=await call(h,{action:'preview',rows});assert.equal(a.code,200);assert.equal(db.writes,0);assert.equal(a.body.rows[0].before.rate,2);
  assert.equal(a.body.rows[0].after.description,'Conditions historiques');
  const b=await call(h,{action:'commit',rows,proof:a.body.proof});assert.equal(b.code,200);assert.equal(b.body.applied,2);
  assert.equal(db.data.offers[0].rate,5);assert.equal(db.data.offers[0].description,'Conditions historiques');
  assert.equal(db.data.offers[0].url,'https://example.com/marchand');assert.equal(db.data.offers[1].rate,12);
});
test('offer API refuses unauthenticated, stale source, name mismatch and changes between preview and commit',async()=>{
  const db=mockDb(),h=endpoints(db).offers;
  assert.equal((await call(h,{action:'preview',rows:[sample]},{})).code,401);
  assert.equal((await call(h,{action:'preview',rows:[sample]},{mc_admin:'token'},{'content-type':'application/json','sec-fetch-site':'cross-site'})).code,403);
  assert.equal((await call(h,{action:'preview',rows:[{...sample,sellerName:'Marchand Belgique'}]})).code,400);
  assert.equal((await call(h,{action:'preview',rows:[{...sample,checkedAt:'2019-01-01T00:00:00.000Z'}]})).code,400);
  const a=await call(h,{action:'preview',rows:[sample]});db.data.offers[0].rate=7;
  assert.equal((await call(h,{action:'commit',rows:[sample],proof:a.body.proof})).code,409);
  assert.equal(db.data.offers[0].rate,7);assert.equal(db.writes,0);
});
test('guarded failure rolls back an offer batch and inserts nothing',async()=>{
  const db=mockDb(),h=endpoints(db).offers;
  const rows=[sample,{...sample,line:3,sellerId:2,sellerName:'Marchand Belgique',type:'GIFT_CARD'}];
  const a=await call(h,{action:'preview',rows});db.failUpdate();
  const b=await call(h,{action:'commit',rows,proof:a.body.proof});
  assert.equal(b.code,409);assert.equal(db.data.offers.length,1);assert.equal(db.data.offers[0].rate,2);
});
test('merchant API creates V2 only, exports confirmed IDs, repeated imports are no-ops',async()=>{
  const db=mockDb(),h=endpoints(db).sellers;
  const rows=[{line:2,reference:'NEW-001',name:'Évasion Belgique',slug:'evasion-belgique'},{line:3,reference:'NEW-002',name:'Marchand France',slug:'marchand-france'}];
  const a=await call(h,{action:'preview',rows});assert.equal(a.code,200);assert.equal(db.writes,0);
  const b=await call(h,{action:'commit',rows,proof:a.body.proof});assert.equal(b.code,200);assert.equal(b.body.created,1);
  assert.equal(b.body.report[0].id,3);assert.equal(db.data.sellers.at(-1).useV2,true);
  const repeat=await call(h,{action:'preview',rows});assert.equal(repeat.body.rows.every(r=>r.action==='existing'),true);
  assert.equal(db.data.sellers.length,3);assert.equal(db.data.offers.length,1);
});
test('merchant API rejects conflicts appearing after preview before any creation',async()=>{
  const db=mockDb(),h=endpoints(db).sellers;
  const rows=[{line:2,reference:null,name:'Évasion Belgique',slug:'evasion-belgique'}];
  const a=await call(h,{action:'preview',rows});
  db.data.sellers.push({id:3,name:'Different',slug:'evasion-belgique',isActive:true,redirectSellerId:null});
  const b=await call(h,{action:'commit',rows,proof:a.body.proof});
  assert.equal(b.code,409);assert.equal(db.data.sellers.length,3);assert.equal(db.writes,0);
});
