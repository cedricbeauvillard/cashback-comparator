import {useState,useEffect} from 'react';
import {Select,Button,Textarea,MultiSelect,Checkbox,Paper} from '@mantine/core';
import SearchSvg from '../svg/SearchSvg';
type Merchant={id:number;name:string;slug:string|null};
type Offer={cashbackerId:number;type:string;rate:number;unit:string;isActive:boolean;isRangeRate:boolean;description:string|null};
type Platform={id:number;name:string;isActive:boolean};
export function SellerUpdaterV2({initialSellerId}: {initialSellerId?:number}){
  const [description,setDescription]=useState('');
  const [useV2,setUseV2]=useState(false);
  const [savedVersion,setSavedVersion]=useState(false);
  const [canActivate,setCanActivate]=useState(false);
  const [categories,setCategories]=useState<{id:number;name:string;isActive:boolean;code:string|null;parent:{name:string}|null}[]>([]);
  const [categoryIds,setCategoryIds]=useState<string[]>([]);
  const [primaryId,setPrimaryId]=useState<string|null>(null);
  const [q,setQ]=useState('');
  const [selectedId,setSelectedId]=useState<string|null>(null);
  const [results,setResults]=useState<Merchant[]>([]);
  const [seller,setSeller]=useState<Merchant|null>(null);
  const [offers,setOffers]=useState<Offer[]>([]);
  const [platforms,setPlatforms]=useState<Platform[]>([]);
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const [platform,setPlatform]=useState('');
  const [type,setType]=useState('WEB');
  useEffect(()=>{
    const controller=new AbortController();
    const timer=setTimeout(async()=>{
      if(!q.trim()){setResults([]);return;}
      try{
        const r=await fetch('/api/admin/sellersV2?q='+encodeURIComponent(q),{signal:controller.signal});
        if(!r.ok) throw Error('Recherche impossible');
        const data=await r.json();
        if(!controller.signal.aborted)setResults(data);
      }catch(e){if(!controller.signal.aborted)setMessage('Recherche impossible. Vérifiez votre connexion.');}
    },250);
    return ()=>{clearTimeout(timer);controller.abort();};
  },[q]);
  useEffect(()=>{if(initialSellerId){setSelectedId(String(initialSellerId));load(initialSellerId);}},[initialSellerId]);
  async function load(id:number){
    setBusy(true);setMessage('');
    try{
      const r=await fetch('/api/admin/sellersV2?id='+id);
      if(!r.ok)throw Error();
      const d=await r.json();setSeller(d.seller);setOffers(d.seller.offers);setPlatforms(d.cashbackers);setDescription(d.seller.description||'');setUseV2(d.seller.useV2);setSavedVersion(d.seller.useV2);setCanActivate(d.canActivate);setCategories(d.categories);setCategoryIds(d.seller.categories.map((c:{categoryId:number})=>String(c.categoryId)));setPrimaryId(d.seller.categories.find((c:{isPrimary:boolean})=>c.isPrimary)?.categoryId?.toString()||null);
    }catch{setMessage('Chargement impossible');}finally{setBusy(false);}
  }
  async function saveMetadata(){
    if(!seller)return;
    if(useV2!==savedVersion&&!window.confirm('Confirmer le changement de version publique ?'))return;
    setBusy(true);setMessage('');
    try{
      const r=await fetch('/api/admin/sellersV2',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'metadata',sellerId:seller.id,description,useV2,categoryIds:categoryIds.map(Number),primaryId:primaryId?Number(primaryId):null})});
      if(!r.ok)throw Error();
      setSavedVersion(useV2);setMessage('Paramètres du marchand enregistrés.');
    }catch{setMessage('Enregistrement impossible. Vérifiez les catégories et votre connexion.');}finally{setBusy(false);}
  }
  function change(i:number,patch:Partial<Offer>){setOffers(old=>old.map((o,j)=>j===i?{...o,...patch}:o));}
  async function save(o:Offer){
    if(!seller)return;
    setBusy(true);setMessage('');
    try{
      const r=await fetch('/api/admin/sellersV2',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...o,sellerId:seller.id,description:o.description||''})});
      if(!r.ok)throw Error();
      setMessage('Offre enregistrée : '+(platforms.find(p=>p.id===o.cashbackerId)?.name||'')+' / '+o.type);
    }catch{setMessage('Enregistrement impossible : vérifiez les valeurs et votre connexion.');}finally{setBusy(false);}
  }
  const field='border rounded p-2';
  return <section className="space-y-4">
    <h2 className="text-xl font-bold">Gestion des marchands V2</h2>
    <Select size="lg" radius="lg" className="w-full sm:w-1/2 my-4"
      icon={<SearchSvg width="1.5rem"/>} placeholder="Nom ou numéro du marchand"
      searchable clearable disabled={busy} value={selectedId} searchValue={q}
      onSearchChange={value=>{if(value!==q){setQ(value);setResults([]);}}}
      onChange={value=>{setSelectedId(value);if(value)load(Number(value));}}
      filter={()=>true} nothingFound={q.trim()?'Aucun résultat ou recherche en cours…':null}
      data={(seller&&selectedId===String(seller.id)&&!results.some(m=>m.id===seller.id)?[seller,...results]:results).map(m=>({value:String(m.id),label:m.name+' — #'+m.id}))}
    />
    {message&&<p role="status">{message}</p>}
    {seller&&<>
      <h3 className="text-lg font-bold">{seller.name} — #{seller.id}</h3>
      {seller.slug&&<a href={'/seller/meilleur-cashback-'+encodeURIComponent(seller.slug)} target="_blank" rel="noreferrer">Voir la fiche publique</a>}
      <Paper withBorder p="md" radius="md">
        <h3>Paramètres du marchand</h3>
        <p>Version enregistrée : {savedVersion?'V2':'V1'}</p>
        <Checkbox label="Activer la fiche publique V2" checked={useV2} disabled={busy||(!canActivate&&!useV2)} onChange={e=>setUseV2(e.currentTarget.checked)}/>
        {!canActivate&&<p>Activation impossible : fiche V1 publique ou marchand actif manquant.</p>}
        <Textarea label="Présentation du marchand" minRows={4} value={description} onChange={e=>setDescription(e.currentTarget.value)} disabled={busy}/>
        <MultiSelect label="Catégories" searchable data={categories.map(c=>({value:String(c.id),label:(c.parent?c.parent.name+' / ':'')+c.name+(c.isActive?'':' (inactive)')}))} value={categoryIds} disabled={busy} onChange={ids=>{setCategoryIds(ids);if(!primaryId||!ids.includes(primaryId))setPrimaryId(ids[0]||null);}}/>
        <Select label="Catégorie principale" clearable data={categories.filter(c=>categoryIds.includes(String(c.id))).map(c=>({value:String(c.id),label:(c.parent?c.parent.name+' / ':'')+c.name+(c.isActive?'':' (inactive)')}))} value={primaryId} onChange={setPrimaryId} disabled={busy||!categoryIds.length}/>
        <Button mt="md" disabled={busy} onClick={saveMetadata}>Enregistrer les paramètres</Button>
      </Paper>
      {offers.map((o,i)=><div key={o.cashbackerId+'-'+o.type} className="border rounded p-3 space-y-2">
        <strong>{platforms.find(p=>p.id===o.cashbackerId)?.name} — {o.type==='WEB'?'En ligne':o.type==='GIFT_CARD'?'Bon d’achat':'Automatique'}</strong>
        <div className="flex flex-wrap gap-3 items-center">
          <label>Taux <input className={field+' w-28'} type="number" min="0" step="any" value={Number.isFinite(o.rate)?o.rate:''} onChange={e=>change(i,{rate:e.target.value===''?NaN:Number(e.target.value)})}/></label>
          <select aria-label="Unité" className={field} value={o.unit} onChange={e=>change(i,{unit:e.target.value})}><option value="Percent">%</option><option value="Euro">€</option><option value="None">Aucun</option></select>
          <label><input type="checkbox" checked={o.isActive} onChange={e=>change(i,{isActive:e.target.checked})}/> Active</label>
          <label><input type="checkbox" checked={o.isRangeRate} onChange={e=>change(i,{isRangeRate:e.target.checked})}/> Jusqu’à</label>
        </div>
        <textarea className={field+' w-full'} placeholder="Conditions du cashback" value={o.description||''} onChange={e=>change(i,{description:e.target.value})}/>
        <Button type="button" disabled={busy||!Number.isFinite(o.rate)} onClick={()=>save(o)}>Enregistrer cette offre</Button>
      </div>)}
      <div className="flex flex-wrap gap-2">
        <select className={field} value={platform} onChange={e=>setPlatform(e.target.value)}><option value="">Choisir un cashbacker</option>{platforms.filter(p=>p.isActive).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <select className={field} value={type} onChange={e=>setType(e.target.value)}><option value="WEB">En ligne</option><option value="GIFT_CARD">Bon d’achat</option><option value="AUTOMATIC">Automatique</option></select>
        <button type="button" className={field} disabled={busy||!platform||offers.some(o=>o.cashbackerId===Number(platform)&&o.type===type)} onClick={()=>setOffers(old=>[...old,{cashbackerId:Number(platform),type,rate:0,unit:'Percent',isActive:true,isRangeRate:false,description:''}])}>Ajouter une offre</button>
      </div>
    </>}
  </section>;
}
