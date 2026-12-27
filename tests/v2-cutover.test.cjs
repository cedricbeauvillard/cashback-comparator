const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const vm=require('node:vm');

function fixture(rows){
  const source=fs.readFileSync(path.join(__dirname,'../pages/seller/[...pid].tsx'),'utf8');
  const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2020},reportDiagnostics:true});
  assert.equal(compiled.diagnostics.length,0);
  const prisma={
    sellerV2:{
      findMany:async({where})=>rows.filter(r=>r.slug===where.slug).sort((a,b)=>a.id-b.id),
      findUnique:async({where})=>rows.find(r=>r.id===where.id)||null
    },
    cashbackerV2:{findMany:async()=>[]}
  };
  const exports={};
  vm.runInNewContext(compiled.outputText,{exports,console,require:(id)=>{
    if(id==='@prisma/client')return {RateUnit:{Euro:'Euro',Percent:'Percent',None:'None'}};
    if(id==='../../lib/prisma')return {prisma};
    if(id==='../../components/business/PilotJoueclubPage')return {default:()=>null};
    if(id==='react/jsx-runtime')return {jsx:()=>null};
    throw Error('Unexpected dependency '+id);
  }});
  return (slug)=>exports.getServerSideProps({params:{pid:slug}});
}
const seller=(id,slug,fields={})=>({id,slug,name:'Merchant '+id,isActive:true,redirectSellerId:null,useV2:false,description:null,logoUrl:null,categories:[],offers:[],...fields});
test('V2 page renders without V1, even without offers or useV2 flag',async()=>{
  const read=fixture([seller(1,'merchant')]);
  const result=await read(['meilleur-cashback-merchant']);
  assert.equal(result.props.name,'Merchant 1');
  assert.equal(result.props.offers.length,0);
  assert.equal(result.props.slug,'merchant');
});
test('V2-only slug with slash remains addressable',async()=>{
  const read=fixture([seller(2,'dyrberg/kern')]);
  assert.equal((await read(['meilleur-cashback-dyrberg','kern'])).props.slug,'dyrberg/kern');
});
test('inactive record and invalid paths do not resolve',async()=>{
  const read=fixture([seller(3,'closed',{isActive:false})]);
  assert.equal((await read(['meilleur-cashback-closed'])).notFound,true);
  assert.equal((await read(['closed'])).notFound,true);
});
test('duplicate URL uses lowest active nonredirected ID, never changing slug',async()=>{
  const read=fixture([seller(5,'same'),seller(4,'same')]);
  assert.equal((await read(['meilleur-cashback-same'])).props.name,'Merchant 4');
});
test('redirect follows target and refuses cycles',async()=>{
  const read=fixture([seller(1,'old',{redirectSellerId:2}),seller(2,'new'),seller(3,'cycle1',{redirectSellerId:4}),seller(4,'cycle2',{redirectSellerId:3})]);
  const redirect=(await read(['meilleur-cashback-old'])).redirect;
  assert.equal(redirect.destination,'/seller/meilleur-cashback-new');
  assert.equal(redirect.statusCode,301);
  assert.equal((await read(['meilleur-cashback-cycle1'])).notFound,true);
});
