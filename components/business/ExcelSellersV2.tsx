import {useState,useRef} from 'react';
import {Button,FileInput,Paper} from '@mantine/core';
import {MAX_SELLER_IMPORT,SellerInput,SellerError,SellerPreview,parseSellerSheet} from '../../lib/sellerImportV2';
import {readImportFile,downloadImport} from './adminImportFiles';

const endpoint='/api/admin/importSellersV2';
export function ExcelSellersV2(){
  const [file,setFile]=useState<File|null>(null);
  const [rows,setRows]=useState<SellerInput[]>([]);
  const [preview,setPreview]=useState<SellerPreview[]>([]);
  const [report,setReport]=useState<SellerPreview[]>([]);
  const [errors,setErrors]=useState<SellerError[]>([]);
  const [proof,setProof]=useState<string|null>(null);
  const [expires,setExpires]=useState(0);
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const pending=useRef(false);
  const reset=()=>{setRows([]);setPreview([]);setReport([]);setErrors([]);setProof(null);setExpires(0);setMessage('');};
  async function simulate(){
    if(!file||pending.current)return;
    pending.current=true;setBusy(true);reset();
    try{
      const result=parseSellerSheet(await readImportFile(file));
      setErrors(result.errors);
      if(result.errors.length){setMessage('Corrigez les lignes signalées. Aucune écriture.');return;}
      const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'preview',rows:result.rows})});
      const data=await res.json();
      setRows(result.rows);setPreview(data.rows||[]);setErrors(data.errors||[]);
      if(!res.ok){setMessage(data.error||'Conflit détecté. Aucun marchand créé.');return;}
      setProof(data.proof);setExpires(data.expires);setMessage('Simulation terminée. Vérifiez les noms et URL avant de créer les marchands.');
    }catch(e){setMessage(e instanceof Error?e.message:'Lecture impossible.');}
    finally{pending.current=false;setBusy(false);}
  }
  async function commit(){
    if(!proof||errors.length||pending.current)return;
    if(Date.now()>expires){setProof(null);setMessage('Simulation expirée. Relancez-la.');return;}
    const newCount=preview.filter(r=>r.action==='create').length;
    if(!window.confirm('Confirmer la création de '+newCount+' marchand(s) ? Les marchands déjà présents ne seront pas modifiés.'))return;
    pending.current=true;setBusy(true);setProof(null);
    try{
      const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'commit',rows,proof})});
      const data=await res.json();
      if(!res.ok){setErrors(data.errors||[]);setMessage(data.error||'Création refusée. Relancez la simulation.');return;}
      setReport(data.report);setMessage(data.created+' marchand(s) créé(s), '+data.existing+' déjà présent(s). Exportez le fichier des identifiants pour le Master.');
    }catch{setMessage('Résultat non confirmé. Relancez la simulation du même fichier : les marchands déjà créés seront identifiés.');}
    finally{pending.current=false;setBusy(false);}
  }
  const exportRows=(items:SellerPreview[])=>downloadImport('MeilleursCashback_identifiants_marchands_V2.csv',[
    ['ref_provisoire','nom','slug','id_seller','statut','nom_en_base','slug_en_base'],
    ...items.map(r=>[r.reference,r.name,r.slug,r.id,'OK',r.name,r.slug])
  ]);
  const confirmed=report.length?report:(!errors.length&&preview.length&&preview.every(r=>r.action==='existing')?preview:[]);
  return <section className="space-y-4">
    <h2 className="text-xl font-bold">Créer de nouveaux marchands V2</h2>
    <p>Importez une liste de noms depuis Excel ou CSV (jusqu’à {MAX_SELLER_IMPORT} marchands). Les offres, catégories, logos et descriptions restent inchangés.</p>
    <Paper withBorder p="md" radius="md" className="space-y-2">
      <h3 className="font-semibold">Format du fichier</h3>
      <p className="text-sm"><strong>nom</strong> obligatoire. <strong>slug</strong> et <strong>référence</strong> facultatifs. Sans slug, l’adresse est générée à partir du nom. Les mentions Belgique et Suisse sont conservées.</p>
      <Button variant="light" size="sm" onClick={()=>downloadImport('Modele_creation_marchands_V2.csv',[['reference','nom','slug']])}>Télécharger le modèle Excel (CSV)</Button>
    </Paper>
    <FileInput label="Fichier des nouveaux marchands" accept=".xlsx,.csv" placeholder="Choisir le fichier" value={file} disabled={busy} onChange={v=>{setFile(v);reset();}}/>
    <Button disabled={!file||busy} loading={busy} onClick={simulate}>Vérifier les marchands</Button>
    {message&&<p role="status" className="bg-blue-50 p-3 rounded">{message}</p>}
    {errors.length>0&&<Paper withBorder p="md"><h3 className="font-semibold text-red-700">{errors.length} erreur(s) — import bloqué</h3><ul className="list-disc pl-5 text-sm max-h-64 overflow-auto">{errors.map((e,i)=><li key={i}>{e.line?'Ligne '+e.line+' : ':''}{e.message}</li>)}</ul></Paper>}
    {preview.length>0&&<Paper withBorder p="md" className="space-y-3">
      <div className="flex flex-wrap gap-4"><span><strong>{preview.filter(r=>r.action==='create').length}</strong> à créer</span><span><strong>{preview.filter(r=>r.action==='existing').length}</strong> déjà présents</span></div>
      <div className="overflow-auto max-h-96"><table className="text-sm w-full border-collapse"><thead className="bg-slate-100 sticky top-0"><tr>{['Ligne','Marchand','Slug','Action','ID'].map(s=><th key={s} className="p-2 text-left">{s}</th>)}</tr></thead><tbody>{(report.length?report:preview).map(r=><tr className="border-b" key={r.line}><td className="p-2">{r.line}</td><td className="p-2 font-semibold">{r.name}</td><td className="p-2 break-all">{r.slug}</td><td className="p-2">{r.action==='existing'?'Déjà présent':report.length?'Créé':'À créer'}</td><td className="p-2">{r.id??'—'}</td></tr>)}</tbody></table></div>
      {proof&&!errors.length&&!report.length&&preview.some(r=>r.action==='create')&&<Button color="green" disabled={busy} onClick={commit}>Créer les {preview.filter(r=>r.action==='create').length} marchands</Button>}
      {!!confirmed.length&&<Button variant="light" onClick={()=>exportRows(confirmed)}>Exporter les identifiants (Master)</Button>}
    </Paper>}
  </section>;
}
