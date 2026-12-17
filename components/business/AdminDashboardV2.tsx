import {useEffect,useState} from 'react';
import {Button,Paper,Select,TextInput} from '@mantine/core';

type Issue='pending'|'noCategory'|'noDescription'|'noOffer'|'stale';
type Category={id:number;name:string;slug:string;parentName:string|null;isIndexable:boolean;visible:number;pending:number};
type Merchant={id:number;name:string;useV2:boolean};
type Stats={measuredAt:string;legacyTotal:number;metrics:Record<string,number>;offers:{total:number;stale:number;lastChecked:string|null;lastUpdated:string|null};categories:Category[]};
type Props={active:boolean;openSeller:(id:number)=>void;openActivation:(id?:number)=>void};
const endpoint='/api/admin/dashboardV2';
const label:Record<Issue,string>={pending:'Candidats V2 potentiels',noCategory:'Sans catégorie V2 valide',noDescription:'Sans présentation',noOffer:'Sans offre positive',stale:'Avec une offre à revérifier'};
const format=(n:number)=>n.toLocaleString('fr-FR');
const date=(v:string|null)=>v?new Date(v).toLocaleString('fr-FR',{timeZone:'Europe/Paris'}):'Non renseigné';

export function AdminDashboardV2({active,openSeller,openActivation}:Props){
  const [stats,setStats]=useState<Stats|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [refresh,setRefresh]=useState(0);
  const [issue,setIssue]=useState<Issue|null>(null);
  const [queue,setQueue]=useState<Merchant[]>([]);
  const [cursor,setCursor]=useState<number|null>(null);
  const [next,setNext]=useState<number|null>(null);
  const [queueBusy,setQueueBusy]=useState(false);
  const [queueError,setQueueError]=useState('');
  const [categoryQuery,setCategoryQuery]=useState('');
  const [categoryFilter,setCategoryFilter]=useState('all');

  useEffect(()=>{
    if(!active)return;
    const controller=new AbortController();
    setBusy(true);setError('');setStats(null);
    fetch(endpoint,{signal:controller.signal}).then(async res=>{
      if(!res.ok)throw Error();
      const data=await res.json();
      if(!controller.signal.aborted)setStats(data);
    }).catch(()=>{if(!controller.signal.aborted)setError('Impossible de charger le tableau de bord. Vérifiez votre connexion.');})
      .finally(()=>{if(!controller.signal.aborted)setBusy(false);});
    return()=>controller.abort();
  },[active,refresh]);
  useEffect(()=>{
    if(!active||!issue)return;
    const controller=new AbortController();
    setQueueBusy(true);setQueue([]);setQueueError('');
    fetch(endpoint+'?issue='+issue+(cursor?'&after='+cursor:''),{signal:controller.signal}).then(async res=>{
      if(!res.ok)throw Error();
      const data=await res.json();
      if(!controller.signal.aborted){setQueue(data.rows);setNext(data.next);}
    }).catch(()=>{if(!controller.signal.aborted){setNext(null);setQueueError('Liste indisponible.');}})
      .finally(()=>{if(!controller.signal.aborted)setQueueBusy(false);});
    return()=>controller.abort();
  },[active,issue,cursor,refresh]);

  const openQueue=(key:Issue)=>{setIssue(key);setCursor(null);setNext(null);};
  if(!stats)return <section className="space-y-3"><h2 className="text-xl font-bold">Tableau de bord</h2>{busy?<p role="status">Chargement des données…</p>:<><p role="status">{error}</p><Button variant="light" onClick={()=>setRefresh(v=>v+1)}>Réessayer</Button></>}</section>;
  const m=stats.metrics;
  const percent=stats.legacyTotal?Math.min(100,Math.max(0,100*m.publicV2/stats.legacyTotal)):0;
  const categoryCounts={empty:stats.categories.filter(c=>c.visible===0).length,low:stats.categories.filter(c=>c.visible>0&&c.visible<3).length,near:stats.categories.filter(c=>c.visible>=3&&c.visible<5).length,ready:stats.categories.filter(c=>c.visible>=5).length,allowed:stats.categories.filter(c=>c.isIndexable&&c.visible>=3).length};
  const query=categoryQuery.trim().toLowerCase();
  const categories=stats.categories.filter(c=>!query||(c.name+' '+(c.parentName||'')).toLowerCase().includes(query)).filter(c=>categoryFilter==='all'||(categoryFilter==='empty'&&c.visible===0)||(categoryFilter==='low'&&c.visible>0&&c.visible<3)||(categoryFilter==='near'&&c.visible>=3&&c.visible<5)||(categoryFilter==='ready'&&c.visible>=5)).sort((a,b)=>a.visible-b.visible||b.pending-a.pending||a.name.localeCompare(b.name,'fr'));
  return <section className="space-y-5">
    <div className="flex flex-wrap gap-3 justify-between items-center">
      <div><h2 className="text-2xl font-bold mb-1">Tableau de bord du comparateur</h2><p className="text-sm text-slate-600">Relevé de la base : {date(stats.measuredAt)}</p></div>
      <Button variant="light" onClick={()=>setRefresh(v=>v+1)} disabled={busy}>Actualiser</Button>
    </div>
    <Paper withBorder p="md" radius="md">
      <h3 className="font-bold text-lg">Déploiement V2</h3>
      <div className="grid gap-3 sm:grid-cols-3 my-3">
        <div><div className="text-2xl font-bold">{format(stats.legacyTotal)}</div><div className="text-sm text-slate-600">Fiches historiques avec URL</div></div>
        <div><div className="text-2xl font-bold text-green-700">{format(m.publicV2)}</div><div className="text-sm text-slate-600">Fiches liées à une V2 active</div></div>
        <div><div className="text-2xl font-bold">{format(Math.max(0,stats.legacyTotal-m.publicV2))}</div><div className="text-sm text-slate-600">Autres fiches historiques</div></div>
      </div>
      <div className="h-3 rounded bg-slate-100 overflow-hidden" role="progressbar" aria-label="Fiches historiques liées à une V2 active" aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100}><div className="h-full bg-green-600" style={{width:percent+'%'}}/></div>
      <p className="text-sm mt-2">{percent.toLocaleString('fr-FR',{maximumFractionDigits:1})} % de fiches historiques liées à une V2 active. Comptage par ID, pas par URL unique.</p>
      <div className="flex flex-wrap gap-3 mt-2"><Button onClick={()=>openActivation()}>Activer des marchands V2</Button><Button variant="light" onClick={()=>openQueue('pending')}>Voir les candidats potentiels</Button></div>
      <p className="text-sm text-slate-600">{format(m.total)} enregistrements V2 actifs non redirigés ; {format(m.remainingV2Records)} non basculés ; {format(m.v2WithoutLegacy)} activés sans fiche historique exploitable.</p>
    </Paper>
    <h3 className="font-bold text-lg">Chantiers à traiter</h3>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {(Object.keys(label) as Issue[]).map(key=><Paper key={key} withBorder p="md" radius="md">
        <div className="text-2xl font-bold">{format(m[key])}</div><div className="text-sm font-semibold">{label[key]}</div>
        <Button size="xs" variant="subtle" mt="xs" onClick={()=>openQueue(key)}>Voir les marchands</Button>
      </Paper>)}
      <Paper withBorder p="md" radius="md"><div className="text-2xl font-bold">{format(stats.offers.stale)} / {format(stats.offers.total)}</div><div className="text-sm font-semibold">Offres positives à revérifier</div><p className="text-xs text-slate-600">Dernier contrôle absent ou datant de plus de 30 jours.</p></Paper>
    </div>
    {issue&&<Paper withBorder p="md" radius="md">
      <div className="flex flex-wrap justify-between items-center gap-2"><h3 className="font-bold">{label[issue]}</h3><Button size="xs" variant="subtle" onClick={()=>setIssue(null)}>Fermer</Button></div>
      {queueBusy?<p role="status">Chargement…</p>:queueError?<p role="status">{queueError}</p>:queue.length===0?<p>Aucun marchand sur cette page.</p>:<div className="divide-y">{queue.map(r=><div key={r.id} className="flex flex-wrap justify-between items-center gap-2 py-2"><span><strong>{r.name}</strong> <span className="text-sm text-slate-500">#{r.id} · {r.useV2?'V2':'V1'}</span></span><Button size="xs" variant="light" onClick={()=>openSeller(r.id)}>Gérer la fiche</Button></div>)}</div>}
      <div className="flex flex-wrap gap-2 mt-3"><Button size="xs" variant="outline" disabled={queueBusy||cursor===null} onClick={()=>setCursor(null)}>Première page</Button><Button size="xs" variant="outline" disabled={queueBusy||next===null} onClick={()=>setCursor(next)}>Page suivante</Button></div>
      {issue==='pending'&&<p className="text-xs text-slate-600">L’outil d’activation vérifie de nouveau l’éligibilité, notamment les URL ambiguës.</p>}
    </Paper>}
    <Paper withBorder p="md" radius="md">
      <h3 className="font-bold text-lg">Qualité des catégories</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-3">
        {[['Vides',categoryCounts.empty],['1–2 marchands',categoryCounts.low],['3–4 marchands',categoryCounts.near],['Au moins 5',categoryCounts.ready]].map(([l,n])=><div key={String(l)}><div className="text-xl font-bold">{format(Number(n))}</div><div className="text-sm text-slate-600">{l}</div></div>)}
      </div>
      <p className="text-sm">{format(categoryCounts.allowed)} catégorie(s) autorisée(s) à l’indexation selon les réglages actuels. Objectif éditorial proposé : 5 marchands minimum.</p>
      <div className="grid gap-2 sm:grid-cols-2 my-3">
        <TextInput label="Rechercher une catégorie" placeholder="Nom" value={categoryQuery} onChange={e=>setCategoryQuery(e.currentTarget.value)}/>
        <Select label="Remplissage" value={categoryFilter} onChange={v=>setCategoryFilter(v||'all')} data={[{value:'all',label:'Toutes'},{value:'empty',label:'Vides'},{value:'low',label:'1 à 2 marchands'},{value:'near',label:'3 à 4 marchands'},{value:'ready',label:'Au moins 5 marchands'}]}/>
      </div>
      <div className="divide-y max-h-96 overflow-auto">{categories.map(c=><div key={c.id} className="py-3">
        <div className="flex flex-wrap justify-between gap-2">
          <a className="font-semibold text-blue-700 underline" href={'/categorie/'+encodeURIComponent(c.slug)} target="_blank" rel="noopener noreferrer">{c.parentName?c.parentName+' / ':''}{c.name}</a>
          <span className="text-sm font-semibold">{format(c.visible)} marchands affichables</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 mt-1"><span className="text-xs text-slate-600">{format(c.pending)} non basculés avec offre positive · {c.isIndexable&&c.visible>=3?'Indexation autorisée':'Noindex'}</span><Button size="xs" variant="light" disabled={!c.pending} onClick={()=>openActivation(c.id)}>Activer des candidats</Button></div>
      </div>)}</div>
      {!categories.length&&<p>Aucune catégorie pour ce filtre.</p>}
    </Paper>
    <Paper withBorder p="md" radius="md">
      <h3 className="font-bold">Suivi des offres</h3>
      <p>Dernier contrôle enregistré : {date(stats.offers.lastChecked)}</p>
      <p>Dernière modification d’une offre positive : {date(stats.offers.lastUpdated)}</p>
      <p className="text-sm text-slate-600">Ces dates sont issues des offres actives. L’historique des imports et des actions d’administration n’est pas encore enregistré.</p>
    </Paper>
    <p className="text-xs text-slate-600">Les indicateurs qualité concernent les marchands V2 actifs non redirigés ; les listes peuvent se recouper. Le tableau de bord est en lecture seule et ne modifie pas la base.</p>
  </section>;
}
