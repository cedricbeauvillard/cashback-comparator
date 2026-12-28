import {useEffect,useRef,useState} from 'react';
import {Button,FileInput,Paper,Select,TextInput} from '@mantine/core';
import {ImportOffer,ImportError,OfferPreview,OfferValues,MAX_OFFER_IMPORT,MAX_OFFER_FILE,ImportPlatform,parseOfferSheet,splitOfferBatches} from '../../lib/offerImportV2';
import {readImportFile,downloadImport} from './adminImportFiles';

const endpoint='/api/admin/importOffersV2';
const types:Record<string,string>={WEB:'En ligne',GIFT_CARD:'Bon d’achat',AUTOMATIC:'Automatique'};
const actions:Record<string,string>={create:'Nouvelle offre',update:'Modification',check:'Contrôle sans changement'};
type Batch={rows:ImportOffer[];proof:string;expires:number};
type Report={line:number;action:string;applied:boolean};
const displayValue=(v:OfferValues|null)=>v?(v.isRangeRate?'Jusqu’à ':'')+v.rate.toLocaleString('fr-FR')+(v.unit==='Percent'?' %':v.unit==='Euro'?' €':' (aucun cashback)')+(v.isActive?'':' · inactive'):'—';

export function ExcelOffersV2({active}:{active:boolean}){
  const [file,setFile]=useState<File|null>(null);
  const [preview,setPreview]=useState<OfferPreview[]>([]);
  const [errors,setErrors]=useState<ImportError[]>([]);
  const [batches,setBatches]=useState<Batch[]>([]);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [report,setReport]=useState<Report[]>([]);
  const [platforms,setPlatforms]=useState<ImportPlatform[]>([]);
  const [platformError,setPlatformError]=useState(false);
  const [filter,setFilter]=useState('all');
  const [search,setSearch]=useState('');
  const [page,setPage]=useState(0);
  const [progress,setProgress]=useState({done:0,total:0});
  const pending=useRef(false);
  const stopped=useRef(false);
  useEffect(()=>{
    if(!active)return;
    const controller=new AbortController();
    setPlatformError(false);
    fetch(endpoint,{signal:controller.signal}).then(async res=>{if(!res.ok)throw Error();const data=await res.json();if(!controller.signal.aborted)setPlatforms(data.platforms);}).catch(()=>{if(!controller.signal.aborted)setPlatformError(true);});
    return()=>controller.abort();
  },[active]);
  function reset(){
    setPreview([]);setErrors([]);setBatches([]);setReport([]);setMessage('');setFilter('all');setSearch('');setPage(0);setProgress({done:0,total:0});
  }
  async function readAndSimulate(){
    if(!file||pending.current)return;
    pending.current=true;stopped.current=false;reset();setBusy(true);
    try{
      // Refresh active platform IDs when interpreting a Master export.
      const res=await fetch(endpoint);
      if(!res.ok)throw Error('Impossible de charger les plateformes actives. Vérifiez votre connexion.');
      const platformData=await res.json();setPlatforms(platformData.platforms);
      const parsed=parseOfferSheet(await readImportFile(file),platformData.platforms);
      setErrors(parsed.errors);
      if(parsed.errors.length){setMessage('Le fichier contient des erreurs. Corrigez-le avant de le simuler.');return;}
      const groups=splitOfferBatches(parsed.rows),all:OfferPreview[]=[],plans:Batch[]=[],issues:ImportError[]=[];
      setProgress({done:0,total:parsed.rows.length});
      for(let i=0;i<groups.length;i++){
        if(stopped.current){setMessage('Simulation interrompue. Aucune écriture.');return;}
        const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'preview',rows:groups[i]})});
        const data=await response.json();
        if(data.rows)all.push(...data.rows);
        if(data.errors?.length)issues.push(...data.errors);
        if(!response.ok&&!data.errors?.length)throw Error(data.error||'Échec de la simulation du lot '+(i+1)+'.');
        if(response.ok)plans.push({rows:groups[i],proof:data.proof,expires:data.expires});
        setProgress({done:Math.min((i+1)*MAX_OFFER_IMPORT,parsed.rows.length),total:parsed.rows.length});
      }
      setPreview(all);setErrors(issues);
      if(issues.length){setMessage('Corrigez les erreurs signalées. Aucun lot ne peut être importé.');return;}
      if(stopped.current){setMessage('Simulation interrompue. Aucune écriture.');return;}
      if(plans.length!==groups.length||all.length!==parsed.rows.length)throw Error('Simulation incomplète.');
      setBatches(plans);setMessage('Simulation complète : '+all.length.toLocaleString('fr-FR')+' offres. Aucune écriture effectuée.');
    }catch(error){setBatches([]);setMessage(error instanceof Error?error.message:'Lecture ou simulation impossible.');}
    finally{pending.current=false;setBusy(false);}
  }
  async function commit(){
    if(!batches.length||errors.length||pending.current)return;
    if(batches.some(b=>Date.now()>b.expires)){setBatches([]);setMessage('Simulation expirée. Relancez la lecture du fichier.');return;}
    const total=batches.reduce((n,b)=>n+b.rows.length,0);
    if(!window.confirm('Confirmer l’import de '+total.toLocaleString('fr-FR')+' offres V2 ? Chaque lot de '+MAX_OFFER_IMPORT+' est atomique. Un conflit arrête les lots suivants ; les lots déjà enregistrés restent validés.'))return;
    pending.current=true;stopped.current=false;setBusy(true);setMessage('');setBatches([]);setReport([]);setProgress({done:0,total});
    const results:Report[]=[];
    try{
      for(let i=0;i<batches.length;i++){
        const b=batches[i];
        if(stopped.current){setMessage('Import arrêté après '+results.length+' offre(s) confirmée(s). Relancez une simulation du fichier avant de poursuivre.');return;}
        if(Date.now()>b.expires){setMessage('Simulation expirée au lot '+(i+1)+'. '+results.length+' offres confirmées. Relancez la simulation.');return;}
        const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'commit',rows:b.rows,proof:b.proof})});
        const data=await res.json();
        if(!res.ok||data.applied!==b.rows.length||!Array.isArray(data.report)||data.report.length!==b.rows.length||data.report.some((r:Report,j:number)=>!r.applied||r.line!==b.rows[j].line)){
          setErrors(data.errors||[]);setMessage('Arrêt au lot '+(i+1)+' : '+results.length+' offres confirmées. '+(data.error||'Résultat du lot non confirmé.')+' Relancez la simulation du fichier avant toute reprise.');return;
        }
        results.push(...data.report);setReport([...results]);setProgress({done:results.length,total});
      }
      setMessage(results.length.toLocaleString('fr-FR')+' offres enregistrées ou contrôlées. Import terminé.');
    }catch{setMessage('Connexion interrompue : '+results.length+' offres confirmées. Le dernier lot peut avoir été enregistré. Relancez la simulation du même fichier avant toute reprise.');}
    finally{pending.current=false;setBusy(false);}
  }
  const filtered=preview.filter(r=>(filter==='all'||(filter==='warning'?!!r.warning:r.action===filter))&&(!search||(r.sellerName+' '+r.sellerId+' '+r.cashbackerName).toLocaleLowerCase('fr').includes(search.toLocaleLowerCase('fr'))));
  const size=50,maxPage=Math.max(0,Math.ceil(filtered.length/size)-1),current=Math.min(page,maxPage);
  const confirmed=new Set(report.map(r=>r.line));
  const exportPreview=()=>downloadImport('MeilleursCashback_rapport_import_offres_V2.csv',[
    ['ligne','sellerId','marchand','cashbackerId','plateforme','type','ancien taux','ancienne unité','nouveau taux','nouvelle unité','action','statut','avertissement'],
    ...preview.map(r=>[r.line,r.sellerId,r.sellerName,r.cashbackerId,r.cashbackerName,r.type,r.before?.rate,r.before?.unit,r.after.rate,r.after.unit,r.action,confirmed.has(r.line)?'CONFIRMÉ':'NON CONFIRMÉ',r.warning])
  ]);
  return <section className="space-y-4">
    <h2 className="text-xl font-bold">Importer les taux de cashback V2</h2>
    <p>Importez un seul fichier Excel ou CSV de {MAX_OFFER_FILE.toLocaleString('fr-FR')} offres maximum. La simulation contrôle tout le fichier avant de permettre l’enregistrement par lots de {MAX_OFFER_IMPORT}.</p>
    <Paper withBorder p="md" radius="md" className="space-y-2">
      <h3 className="font-bold">Format du fichier</h3>
      <p className="text-sm">Le CSV de taux préparé depuis le Master est reconnu directement. Pour créer votre propre fichier, utilisez le modèle ci-dessous.</p>
      <Button variant="light" size="sm" onClick={()=>downloadImport('Modele_import_offres_V2.csv',[['sellerId','sellerName','cashbackerId','cashbackerName','type','rate','unit','isActive','isRangeRate','description','url','checkedAt']])}>Télécharger le modèle Excel (CSV)</Button>
      <p className="text-xs text-slate-600">Types : WEB, GIFT_CARD, AUTOMATIC. Unités : %, €, NONE. Saisissez 5,5 pour 5,5 %, sans format Excel pourcentage. Taux bruts, hors bonus eBuyCard et Poulpeo Card. Conditions et URL vides conservées ; une date de contrôle renseignée ne peut pas être antérieure à celle en base. Aucune suppression des offres absentes du fichier.</p>
      <details><summary className="font-semibold cursor-pointer">Identifiants des plateformes actives</summary>
        {platformError?<p>Liste indisponible.</p>:platforms.length?<div className="divide-y">{platforms.map(p=><div key={p.id} className="py-1 text-sm">{p.id} — {p.name}</div>)}</div>:<p>Chargement…</p>}
      </details>
    </Paper>
    <FileInput label="Fichier des taux V2" accept=".xlsx,.csv" placeholder="Choisir le fichier" value={file} disabled={busy} onChange={v=>{setFile(v);reset();}}/>
    <div className="flex flex-wrap gap-2"><Button disabled={!file||busy} onClick={readAndSimulate}>Lire et simuler le fichier</Button>{busy&&<Button variant="outline" color="red" onClick={()=>{stopped.current=true;setMessage('Arrêt demandé à la fin du lot en cours…');}}>Arrêter après ce lot</Button>}</div>
    {busy&&<div role="status"><p>Traitement : {progress.done.toLocaleString('fr-FR')} / {progress.total.toLocaleString('fr-FR')}</p>{progress.total>0&&<progress className="w-full" max={progress.total} value={progress.done}/>}</div>}
    {message&&<p role="status" className="bg-blue-50 p-3 rounded">{message}</p>}
    {errors.length>0&&<Paper withBorder p="md"><h3 className="font-bold text-red-700">{errors.length} erreur(s) — validation bloquée</h3><ul className="list-disc pl-5 text-sm max-h-72 overflow-auto">{errors.map((e,i)=><li key={i}>{e.line?'Ligne '+e.line+' : ':''}{e.message}</li>)}</ul><Button variant="light" mt="sm" onClick={()=>downloadImport('Erreurs_import_V2.csv',[['ligne','erreur'],...errors.map(e=>[e.line,e.message])])}>Exporter les erreurs</Button></Paper>}
    {preview.length>0&&<Paper withBorder p="md" className="space-y-3">
      <h3 className="font-bold">Aperçu de l’import</h3>
      <div className="flex flex-wrap gap-2 text-sm">{Object.keys(actions).map(k=><span key={k} className="bg-slate-100 rounded p-2">{actions[k]} : {preview.filter(r=>r.action===k).length.toLocaleString('fr-FR')}</span>)}<span className="bg-amber-50 rounded p-2">À vérifier : {preview.filter(r=>r.warning).length}</span></div>
      <div className="grid gap-2 sm:grid-cols-2"><TextInput label="Rechercher" value={search} onChange={e=>{setSearch(e.currentTarget.value);setPage(0);}} placeholder="Marchand, ID ou plateforme"/><Select label="Filtrer" value={filter} onChange={v=>{setFilter(v||'all');setPage(0);}} data={[{value:'all',label:'Toutes les offres'},...Object.keys(actions).map(k=>({value:k,label:actions[k]})),{value:'warning',label:'Taux à vérifier'}]}/></div>
      <div className="overflow-auto"><table className="text-sm w-full border-collapse"><thead className="bg-slate-100"><tr>{['Marchand / plateforme','Type','Avant','Après','Action'].map(k=><th key={k} className="p-2 text-left">{k}</th>)}</tr></thead><tbody>{filtered.slice(current*size,(current+1)*size).map(r=><tr key={r.line} className="border-b align-top"><td className="p-2"><strong>{r.sellerName}</strong> <span className="text-xs">#{r.sellerId}</span><div>{r.cashbackerName}</div>{r.warning&&<p className="text-xs text-amber-800">{r.warning}</p>}</td><td className="p-2">{types[r.type]||r.type}</td><td className="p-2">{displayValue(r.before)}{r.before?.description&&<details className="text-xs"><summary>Conditions</summary>{r.before.description}</details>}{r.before?.url&&<details className="text-xs break-all"><summary>URL</summary>{r.before.url}</details>}</td><td className="p-2 font-semibold">{displayValue(r.after)}{r.after.description&&<details className="text-xs font-normal"><summary>Conditions</summary>{r.after.description}</details>}{r.after.url&&<details className="text-xs font-normal break-all"><summary>URL</summary>{r.after.url}</details>}</td><td className="p-2">{actions[r.action]}{confirmed.has(r.line)&&<div className="text-green-700 text-xs">Confirmée</div>}</td></tr>)}</tbody></table></div>
      <div className="flex flex-wrap gap-2 items-center"><Button size="xs" variant="outline" disabled={current===0} onClick={()=>setPage(current-1)}>Précédent</Button><span className="text-sm">Page {current+1} / {maxPage+1} · {filtered.length} lignes</span><Button size="xs" variant="outline" disabled={current===maxPage} onClick={()=>setPage(current+1)}>Suivant</Button></div>
      <Button variant="light" size="sm" onClick={exportPreview}>Exporter le rapport CSV</Button>
      {batches.length>0&&!errors.length&&<div className="bg-green-50 p-3 rounded"><p className="text-sm">Vérifiez les anciennes et nouvelles valeurs. En cas d’arrêt, seuls les lots déjà confirmés restent enregistrés. La simulation est valable une heure.</p><Button color="green" mt="sm" disabled={busy} onClick={commit}>Confirmer l’import des {preview.length.toLocaleString('fr-FR')} offres</Button></div>}
    </Paper>}
  </section>;
}
