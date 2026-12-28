const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

let bonus;
try {
  const ts = require('typescript');
  const source = fs.readFileSync(path.join(__dirname, '../lib/multiBrandCardBonus.ts'), 'utf8');
  const compiled = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020}, reportDiagnostics: true});
  assert.equal(compiled.diagnostics.length, 0);
  const exports = {};
  vm.runInNewContext(compiled.outputText, {exports});
  bonus = exports.withMultiBrandCardBonus;
} catch (error) {
  // Native TS stripping when running locally under Node 24 without dependencies.
  if (error.code !== 'MODULE_NOT_FOUND') throw error;
  bonus = require('../lib/multiBrandCardBonus.ts').withMultiBrandCardBonus;
}

const merchant = {name:'Decathlon', slug:'decathlon'};
const raw = {type:'GIFT_CARD', unit:'PERCENT', rate:4, isRangeRate:false};
test('eBuyClub +0.5 points and Poulpeo +0.5 points; raw rate stays unchanged', () => {
  for (const [platform, card] of [['eBuyClub','eBuyCard'],['Poulpeo','Poulpeo Card']]) {
    const offer = bonus(raw, platform, merchant);
    assert.equal(offer.rate, 4.5);
    assert.equal(offer.baseRate, 4);
    assert.equal(offer.cardBonus, card);
    assert.equal(raw.rate,4);
    assert.equal(bonus(offer,platform,merchant).rate,4.5);
  }
});
test('gift-card ranking uses effective percentage, not raw percentage', () => {
  const offers = [
    bonus({...raw, rate:4.2}, 'iGraal', merchant),
    bonus(raw,'EBUYCLUB',merchant),
    bonus({...raw, rate:3.5},'Poulpeo',merchant),
  ].sort((a,b)=>b.rate-a.rate);
  assert.equal(offers[0].cardBonus,'eBuyCard');
  assert.equal(offers[0].rate,4.5);
  assert.equal(offers[1].rate,4.2);
});
test('zero, negative, fixed euros, web, automatic, other platform unchanged', () => {
  for (const offer of [{...raw,rate:0},{...raw,rate:-1},{...raw,unit:'EURO'},{...raw,unit:'NONE'},{...raw,type:'WEB'},{...raw,type:'AUTOMATIC'}]) {
    const result = bonus(offer,'eBuyClub',merchant);
    assert.equal(result.rate,offer.rate);
    assert.equal(result.cardBonus,null);
  }
  assert.equal(bonus(raw,'Widilo',merchant).rate,4);
});
test('multi-brand cards must not award their own bonus twice', () => {
  assert.equal(bonus(raw,'eBuyClub',{name:'eBuyCard',slug:'ebuycard-113'}).rate,4);
  assert.equal(bonus(raw,'Poulpeo',{name:'Poulpeo Card Multi-enseignes',slug:null}).rate,4);
  assert.equal(bonus(raw,'eBuyClub',{name:'Carte cadeau multi-enseignes',slug:'ebuy-card'}).rate,4);
});
test('Prisma unit spelling, decimals and range flag retained', () => {
  const result = bonus({...raw,unit:'Percent',rate:2.33,isRangeRate:true},'eBuyClub',merchant);
  assert.equal(result.rate,2.83);
  assert.equal(result.isRangeRate,true);
  assert.equal(result.unit,'Percent');
});
