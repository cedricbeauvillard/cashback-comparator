import {useEffect,useState} from 'react';
import {Button,FileInput,Paper} from '@mantine/core';
import readXlsxFile from 'read-excel-file';
import {ImportOffer,ImportError,OfferPreview,OfferValues,MAX_OFFER_IMPORT,parseOfferSheet} from '../../lib/offerImportV2';

const endpoint='/api/admin/importOffersV2';
const types:Record<string,string>={WEB:'En ligne',GIFT_CARD:'Bon d’achat',AUTOMATIC:'Automatique'};
const actions:Record<string,string>={create:'Nouvelle offre',update:'Modification',check:'Contrôle sans changement'};
type Report={line:number;action:string;applied:boolean};
type Platform={id:number;name:string};

function OfferValue({value}:{value:OfferValues|null}){
  if(!value)return <span className="text-sm text-slate-500">Aucune offre existante</span>;
  return <div>
    <strong>{value.isRangeRate?'Jusqu’à ':''}{value.rate.toLocaleString('fr-FR')}{value.unit==='Percent'?' %':value.unit==='Euro'?' €':' (aucun cashback)'}</strong>
    <div className="text-sm">{value.isActive?'Active':'Inactive'}</div>
    {value.description&&<details className="mt-1 text-sm"><summary className="cursor-pointer">Conditions</summary><p className="whitespace-pre-wrap break-words">{value.description}</p></details>}
    {!value.description&&<span className="text-xs text-slate-500">Sans conditions renseignées</span>}
  </div>;
}

export function ExcelOffersV2({active}:{active:boolean}){
  const [file,setFile]=useState<File|null>(null);
  const [rows,setRows]=useState<ImportOffer[]>([]);
  const [preview,setPreview]=useState<OfferPreview[]>([]);
  const [errors,setErrors]=useState<ImportError[]>([]);
  const [proof,setProof]=useState<string|null>(null);
  const [expires,setExpires]=useState<number|null>(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [report,setReport]=useState<Report[]>([]);
  const [platforms,setPlatforms]=useState<Platform[]>([]);
  const [platformError,setPlatformError]=useState(false);

  useEffect(()=>{
    if(!active)return;
    const controller=new AbortController();
    setPlatformError(false);
    fetch(endpoint,{signal:controller.signal}).then(async res=>{if(!res.ok)throw Error();const data=await res.json();if(!controller.signal.aborted)setPlatforms(data.platforms);}).catch(()=>{if(!controller.signal.aborted)setPlatformError(true);});
    return()=>controller.abort();
  },[active]);
  function reset(){
    setRows([]);setPreview([]);setErrors([]);setProof(null);setExpires(null);setReport([]);setMessage('');
  }
  async function simulate(input:ImportOffer[]){
    const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'preview',rows:input})});
    const data=await res.json();
    if(data.errors?.length)setErrors(data.errors);
    if(data.rows)setPreview(data.rows);
    if(!res.ok){setMessage(data.error||'Certaines lignes sont invalides. Corrigez le fichier. Aucune écriture.');return;}
    setProof(data.proof);setExpires(data.expires);
    setMessage('Simulation terminée : '+data.rows.length+' offre(s) à vérifier. Aucune écriture effectuée.');
  }
  async function readAndSimulate(){
    if(!file||busy)return;
    reset();setBusy(true);
    try{
      if(file.size>2*1024*1024||!file.name.toLowerCase().endsWith('.xlsx'))throw Error('Choisissez un fichier .xlsx de 2 Mo maximum.');
      const sheet=await readXlsxFile(file);
      const parsed=parseOfferSheet(sheet);
      setErrors(parsed.errors);
      if(parsed.errors.length){setMessage('Le fichier contient des erreurs. Corrigez-le avant de le simuler.');return;}
      setRows(parsed.rows);
      await simulate(parsed.rows);
    }catch(error){setProof(null);setMessage(error instanceof Error?error.message:'Lecture ou simulation impossible.');}
    finally{setBusy(false);}
  }
  async function commit(){
    if(!proof||errors.length||!rows.length||busy||!expires)return;
    if(Date.now()>expires){setProof(null);setMessage('Simulation expirée. Relancez la lecture du fichier.');return;}
    if(!window.confirm('Confirmer l’import de '+rows.length+' offres V2 ? Les conditions vides sont conservées et aucune catégorie ni version de fiche ne sera modifiée.'))return;
    setBusy(true);setMessage('');
    try{
      const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'commit',rows,proof})});
      const data=await res.json();
      setProof(null);setExpires(null);
      if(!res.ok){setErrors(data.errors||[]);setMessage(data.error||'Import refusé. Relancez la simulation.');return;}
      setReport(data.report);
      setMessage(data.applied+' offre(s) enregistrée(s), '+data.skipped+' non appliquée(s). Vérifiez le rapport avant un nouvel import.');
    }catch{setProof(null);setExpires(null);setMessage('Résultat incertain : vérifiez les offres dans la console avant de réessayer.');}
    finally{setBusy(false);}
  }

  return <section className="space-y-4">
    <h2 className="text-xl font-bold">Importer les offres de cashback V2</h2>
    <p>Un fichier Excel (.xlsx) contenant jusqu’à {MAX_OFFER_IMPORT} offres par lot. Une ligne correspond à un marchand, une plateforme et un type de cashback.</p>
    <Paper withBorder p="md" radius="md">
      <h3 className="font-bold">Format du premier onglet Excel</h3>
      <p className="text-sm">Colonnes obligatoires : sellerId, cashbackerId, type, rate, unit, isActive, isRangeRate. Colonnes facultatives : description, sellerName, cashbackerName.</p>
      <div className="overflow-auto my-2">
        <table className="text-xs border-collapse w-full">
          <thead><tr>{['sellerId','cashbackerId','type','rate','unit','isActive','isRangeRate','description'].map(v=><th key={v} className="border p-2 text-left">{v}</th>)}</tr></thead>
          <tbody><tr>{['123','4','WEB','5,5','%','OUI','NON',''].map((v,i)=><td key={i} className="border p-2">{v}</td>)}</tr></tbody>
        </table>
      </div>
      <p className="text-xs text-slate-600">Exemple fictif, ne pas importer tel quel. Types : WEB, GIFT_CARD, AUTOMATIC. Unités : %, €, NONE. Les taux doivent être des nombres simples : saisir 5,5 pour 5,5 %, sans format Excel pourcentage. Une description vide conserve les conditions existantes. Les noms facultatifs servent à contrôler les identifiants.</p>
      <details className="mt-3"><summary className="font-semibold cursor-pointer">Identifiants des plateformes actives</summary>
        {platformError?<p>Liste indisponible.</p>:platforms.length?<div className="divide-y">{platforms.map(p=><div key={p.id} className="py-1 text-sm">{p.id} — {p.name}</div>)}</div>:<p>Chargement…</p>}
      </details>
    </Paper>
    <FileInput label="Fichier Excel V2" accept=".xlsx" placeholder="Choisir le fichier" value={file} disabled={busy} onChange={v=>{setFile(v);reset();}}/>
    <Button disabled={!file||busy} onClick={readAndSimulate}>Lire et simuler le fichier</Button>
    {busy&&<p role="status">Traitement en cours…</p>}
    {message&&<p role="status" className="bg-blue-50 p-3 rounded">{message}</p>}
    {errors.length>0&&<Paper withBorder p="md" radius="md">
      <h3 className="font-bold text-red-700">{errors.length} erreur(s) — import bloqué</h3>
      <ul className="list-disc pl-5 text-sm">{errors.map((e,i)=><li key={i}>{e.line?'Ligne '+e.line+' : ':''}{e.message}</li>)}</ul>
    </Paper>}
    {preview.length>0&&<section className="space-y-3">
      <h3 className="font-bold">Aperçu de l’import</h3>
      <div className="flex flex-wrap gap-2 text-sm">{Object.keys(actions).map(k=><span key={k} className="bg-slate-100 rounded p-2">{actions[k]} : {preview.filter(r=>r.action===k).length}</span>)}</div>
      <p className="text-sm">Les offres identiques conserveront leurs valeurs et recevront une nouvelle date de contrôle. Les créations concernent uniquement des marchands et plateformes existants et actifs.</p>
      {preview.map(r=><Paper key={r.line} withBorder p="sm" radius="md">
        <div className="font-bold">{r.sellerName} (#{r.sellerId}) — {r.cashbackerName} — {types[r.type]||r.type}</div>
        <p className="text-xs text-slate-600">Ligne {r.line} · {actions[r.action]}</p>
        <div className="grid gap-3 sm:grid-cols-2 mt-2">
          <div className="bg-slate-50 p-2 rounded"><div className="text-xs font-semibold">Avant</div><OfferValue value={r.before}/></div>
          <div className="bg-green-50 p-2 rounded"><div className="text-xs font-semibold">Après</div><OfferValue value={r.after}/></div>
        </div>
        {r.warning&&<p className="text-sm text-amber-800">{r.warning}</p>}
        {r.lastCheckedAt&&<p className="text-xs text-slate-600">Dernier contrôle : {new Date(r.lastCheckedAt).toLocaleDateString('fr-FR',{timeZone:'Europe/Paris'})}</p>}
      </Paper>)}
      {proof&&expires&&<Paper withBorder p="md" radius="md">
        <p className="text-sm">Simulation valable jusqu’à {new Date(expires).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'})}. Vérifiez les anciennes et nouvelles valeurs avant de confirmer.</p>
        <Button color="green" mt="sm" disabled={busy||errors.length>0||!proof} onClick={commit}>Confirmer l’import de {rows.length} offre(s)</Button>
      </Paper>}
    </section>}
    {report.length>0&&<Paper withBorder p="md" radius="md">
      <h3 className="font-bold">Rapport de l’import</h3>
      <div className="divide-y">{report.map(r=><div key={r.line} className="py-1 text-sm">Ligne {r.line} — {actions[r.action]} — {r.applied?'Enregistrée':'Non appliquée, nouvelle simulation nécessaire'}</div>)}</div>
    </Paper>}
  </section>;
}
