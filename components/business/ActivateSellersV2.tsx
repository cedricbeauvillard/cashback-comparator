import {useEffect,useState} from 'react';
import {Button,Checkbox,FileInput,Paper,Select,TextInput} from '@mantine/core';
import readXlsxFile from 'read-excel-file';

type Row={id:number;name:string;slug:string;hasDescription:boolean;categories:{name:string;isPrimary:boolean}[];offers:{platform:string;type:string;rate:number;unit:string}[]};
type Category={id:number;name:string;parent:{name:string}|null};
const endpoint='/api/admin/activateSellersV2';
const maxBatch=20;
const offerNames:Record<string,string>={WEB:'En ligne',GIFT_CARD:'Bon d’achat',AUTOMATIC:'Automatique'};

export function ActivateSellersV2({initialCategoryId}: {initialCategoryId?:number|null}){
  const [rows,setRows]=useState<Row[]>([]);
  const [categories,setCategories]=useState<Category[]>([]);
  const [q,setQ]=useState('');
  const [categoryId,setCategoryId]=useState<string|null>(initialCategoryId?String(initialCategoryId):null);
  const [next,setNext]=useState<number|null>(null);
  const [cursor,setCursor]=useState<number|null>(null);
  const [selected,setSelected]=useState<number[]>([]);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [file,setFile]=useState<File|null>(null);
  const [preview,setPreview]=useState<Row[]|null>(null);
  const [excluded,setExcluded]=useState<number[]>([]);
  const [refresh,setRefresh]=useState(0);

  useEffect(()=>{
    const controller=new AbortController();
    const timer=setTimeout(async()=>{
      setBusy(true);setMessage('');
      try{
        const params=new URLSearchParams();
        if(q.trim())params.set('q',q.trim());
        if(categoryId)params.set('categoryId',categoryId);
        if(cursor)params.set('after',String(cursor));
        const res=await fetch(endpoint+'?'+params.toString(),{signal:controller.signal});
        if(!res.ok)throw Error();
        const data=await res.json();
        if(!controller.signal.aborted){setRows(data.rows);setCategories(data.categories);setNext(data.next);}
      }catch{if(!controller.signal.aborted){setRows([]);setNext(null);setMessage('Chargement impossible. Vérifiez votre connexion.');}}
      finally{if(!controller.signal.aborted)setBusy(false);}
    },250);
    return()=>{clearTimeout(timer);controller.abort();};
  },[q,categoryId,cursor,refresh]);

  function resetChoice(){
    setSelected([]);setPreview(null);setExcluded([]);setMessage('');
  }
  function toggle(id:number,checked:boolean){
    setSelected(old=>checked?old.length<maxBatch?[...old,id]:old:old.filter(x=>x!==id));
    setPreview(null);setExcluded([]);
  }
  async function simulate(ids:number[]){
    if(!ids.length)return;
    setPreview(null);setExcluded([]);setBusy(true);setMessage('');
    try{
      const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'preview',ids})});
      if(!res.ok)throw Error();
      const data=await res.json();
      setPreview(data.rows);setExcluded(data.excluded);
      setMessage(data.rows.length+' marchand(s) éligible(s) ; '+data.excluded.length+' exclu(s). Aucune écriture effectuée.');
    }catch{setMessage('Simulation impossible. Aucun changement demandé.');}
    finally{setBusy(false);}
  }
  async function readExcel(){
    if(!file)return;
    resetChoice();setBusy(true);
    try{
      if(file.size>2*1024*1024||!file.name.toLowerCase().endsWith('.xlsx'))throw Error('Choisissez un fichier .xlsx de 2 Mo maximum.');
      const sheet=await readXlsxFile(file);
      if(String(sheet[0]?.[0]??'').trim().toLowerCase()!=='sellerid')throw Error('L’en-tête de la première colonne doit être sellerId.');
      const entries=sheet.slice(1).filter(row=>row[0]!==null&&row[0]!==undefined&&String(row[0]).trim()!=='');
      if(!entries.length||entries.length>maxBatch)throw Error('Le fichier doit contenir 1 à 20 identifiants.');
      if(entries.some(row=>typeof row[0]!=='number'&&!(typeof row[0]==='string'&&/^\d+$/.test(row[0].trim()))))throw Error('Chaque sellerId doit être un nombre entier.');
      const ids=entries.map(row=>Number(row[0]));
      if(ids.some(id=>!Number.isSafeInteger(id)||id<=0||id>2147483647)||new Set(ids).size!==ids.length)throw Error('Identifiants invalides ou en double.');
      setSelected(ids);
      await simulate(ids);
    }catch(e){setMessage(e instanceof Error?e.message:'Lecture Excel impossible.');}
    finally{setBusy(false);}
  }
  async function activate(){
    if(!preview?.length||busy)return;
    const ids=preview.map(r=>r.id);
    if(!window.confirm('Activer '+ids.length+' fiche(s) publique(s) V2 ? Les taux et catégories ne seront pas modifiés.'))return;
    setBusy(true);setMessage('');
    try{
      const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'activate',ids})});
      const data=await res.json();
      if(!res.ok){setPreview(null);setMessage(data.error||'Activation refusée. Relancez la simulation.');return;}
      const done=new Set<number>(data.activated);
      setRows(old=>old.filter(r=>!done.has(r.id)));
      setPreview(null);setSelected([]);setExcluded(data.excluded);
      setMessage(data.activated.length+' fiche(s) activée(s). '+data.excluded.length+' non activée(s).');
    }catch{setPreview(null);setMessage('Résultat incertain : actualisez la liste et vérifiez les fiches avant toute nouvelle action.');}
    finally{setBusy(false);}
  }
  const renderRow=(row:Row,check:boolean)=><Paper key={row.id} withBorder p="sm" radius="md">
    <div className="flex items-start gap-3">
      {check&&<Checkbox aria-label={'Sélectionner '+row.name} checked={selected.includes(row.id)} disabled={busy||(!selected.includes(row.id)&&selected.length>=maxBatch)} onChange={e=>toggle(row.id,e.currentTarget.checked)}/>}
      <div className="min-w-0 flex-1">
        <strong>{row.name}</strong> <span className="text-sm text-slate-500">#{row.id}</span>
        <div className="text-sm mt-1">{row.categories.map(c=>(c.isPrimary?'★ ':'')+c.name).join(' · ')}</div>
        <div className="text-sm mt-1">{row.hasDescription?'Présentation renseignée':'Présentation à compléter'} — {row.offers.length} offre(s) positive(s)</div>
        <div className="flex flex-wrap gap-2 my-2">{row.offers.map((o,i)=><span key={i} className="text-xs bg-green-50 rounded px-2 py-1">{o.platform}, {offerNames[o.type]||o.type} : {o.rate.toLocaleString('fr-FR')} {o.unit==='Percent'?'%':'€'}</span>)}</div>
        <a className="text-sm text-blue-700 underline" href={'/seller/meilleur-cashback-'+encodeURIComponent(row.slug)} target="_blank" rel="noopener noreferrer">Voir la fiche publique</a>
      </div>
    </div>
  </Paper>;
  return <section className="space-y-4">
    <h2 className="text-xl font-bold">Activer des marchands V2 par lot</h2>
    <p>Les candidats ont une fiche publique existante, une offre V2 positive et une catégorie active. Les marchands déjà activés, inactifs ou redirigés sont exclus.</p>
    <div className="grid gap-3 sm:grid-cols-2">
      <TextInput label="Rechercher un marchand" placeholder="Nom ou ID" value={q} disabled={busy} onChange={e=>{setQ(e.currentTarget.value);setCursor(null);resetChoice();}}/>
      <Select label="Filtrer par catégorie" placeholder="Toutes les catégories" searchable clearable value={categoryId} disabled={busy} data={categories.map(c=>({value:String(c.id),label:(c.parent?c.parent.name+' / ':'')+c.name}))} onChange={v=>{setCategoryId(v);setCursor(null);resetChoice();}}/>
    </div>
    <div className="flex flex-wrap gap-2">
      <Button variant="light" disabled={busy} onClick={()=>{setCursor(null);resetChoice();setRefresh(v=>v+1);}}>Actualiser</Button>
      <Button variant="subtle" disabled={busy||!selected.length} onClick={resetChoice}>Effacer la sélection</Button>
    </div>
    {message&&<p role="status" className="p-3 bg-blue-50 rounded">{message}</p>}
    <div className="space-y-2">{rows.map(r=>renderRow(r,true))}</div>
    {!rows.length&&!busy&&<p>Aucun candidat affichable sur cette page. Essayez un autre filtre ou la page suivante.</p>}
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" disabled={busy||cursor===null} onClick={()=>{setCursor(null);resetChoice();}}>Première page</Button>
      <Button variant="outline" disabled={busy||next===null} onClick={()=>{setCursor(next);resetChoice();}}>Page suivante</Button>
      <Button disabled={busy||!selected.length} onClick={()=>simulate(selected)}>Simuler ({selected.length}/{maxBatch})</Button>
    </div>
    <Paper withBorder p="md" radius="md">
      <h3 className="font-bold">Importer une liste Excel d’identifiants</h3>
      <p className="text-sm">Premier onglet du fichier .xlsx : colonne sellerId, puis 1 à 20 IDs de marchands. Cet import prépare uniquement une activation, sans modifier les taux ni les descriptions.</p>
      <FileInput accept=".xlsx" label="Fichier Excel" value={file} disabled={busy} onChange={v=>{setFile(v);resetChoice();}} placeholder="Choisir le fichier"/>
      <Button mt="sm" disabled={busy||!file} onClick={readExcel}>Lire et simuler le fichier</Button>
    </Paper>
    {preview!==null&&<Paper withBorder p="md" radius="md">
      <h3 className="font-bold">Simulation — {preview.length} fiche(s) éligible(s)</h3>
      <p>Aucune modification n’a encore été effectuée. Vérifiez la liste avant validation.</p>
      {excluded.length>0&&<p>Identifiants non éligibles : {excluded.join(', ')}.</p>}
      <div className="space-y-2">{preview.map(r=>renderRow(r,false))}</div>
      <Button mt="md" color="green" disabled={busy||!preview.length} onClick={activate}>Confirmer l’activation de {preview.length} fiche(s)</Button>
    </Paper>}
  </section>;
}
