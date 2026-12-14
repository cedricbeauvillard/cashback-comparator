import {GetServerSideProps} from 'next';
import Head from 'next/head';
import Link from 'next/link';
import {RateUnit} from '@prisma/client';
import {useState} from 'react';
import {prisma} from '../../lib/prisma';
import {SearchHeader} from '../../components/generic/SearchHeader';
import {FooterLinks} from '../../components/generic/FooterLinks';
import {footerData} from '../../components/_static';

const aliases:Record<string,string[]>={igraal:['igraal'],ebuyclub:['ebuyclub'],poulpeo:['poulpeo'],widilo:['widilo'],boursobank:['boursobank','boursorama','boursoramabanque','thecorner','boursobankthecorner']};
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const labels:Record<string,string>={WEB:'En ligne',GIFT_CARD:"Bon d’achat",AUTOMATIC:'Automatique'};
type Offer={type:string;rate:number;unit:string;isRangeRate:boolean};
type Merchant={id:number;name:string;slug:string;offers:Offer[]};
type Props={slug:string;platform:{name:string;signupBonus:number;paymentThreshold:number;paymentMethod:string;sponsorshipUrl:string};merchants:Merchant[];others:{name:string;slug:string}[]};

export default function PlatformPage({slug,platform,merchants,others}:Props){
  const [query,setQuery]=useState('');
  const [limit,setLimit]=useState(48);
  const filtered=merchants.filter(m=>normalize(m.name).includes(normalize(query)));
  const title='Cashback '+platform.name+' : offres et marchands partenaires';
  const description='Découvrez les offres de cashback '+platform.name+' recensées dans notre comparateur et comparez les taux par marchand.';
  const safeUrl=/^https?:\/\//i.test(platform.sponsorshipUrl)?platform.sponsorshipUrl:null;
  return <>
    <Head><title>{title}</title><meta name="description" content={description}/><meta name="robots" content="noindex,follow"/><link rel="canonical" href={'https://meilleurscashback.com/cashback/'+slug}/></Head>
    <SearchHeader/>
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <nav aria-label="Fil d’Ariane"><Link href="/"><a>Accueil</a></Link> / <Link href="/cashbackers"><a>Sites de cashback</a></Link> / {platform.name}</nav>
      <h1 className="text-3xl font-bold">Cashback {platform.name}</h1>
      <p>{description}</p>
      <section className="border rounded-lg bg-white p-4 space-y-3">
        <h2 className="text-xl font-bold">Informations sur {platform.name}</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <div><strong>{merchants.length}</strong><p>Marchands recensés avec une offre positive</p></div>
          {platform.signupBonus>0&&<div><strong>{platform.signupBonus} €</strong><p>Bonus de bienvenue renseigné, sous conditions</p></div>}
          {platform.paymentThreshold>0&&<div><strong>{platform.paymentThreshold} €</strong><p>Seuil de paiement renseigné</p></div>}
        </div>
        {platform.paymentMethod&&<p>Mode de paiement renseigné : {platform.paymentMethod}</p>}
        {safeUrl&&<><a className="inline-block bg-blue-700 text-white rounded-lg px-4 py-3" href={safeUrl} target="_blank" rel="sponsored noopener noreferrer">Découvrir {platform.name}</a><p className="text-sm">Lien de parrainage : nous pouvons recevoir une récompense. Vérifiez les conditions et le bonus auprès de la plateforme.</p></>}
      </section>
      <section><h2 className="text-xl font-bold">Types de cashback recensés</h2><div className="grid gap-3 sm:grid-cols-3">{Object.entries(labels).map(([type,label])=><div key={type} className="border rounded p-3"><strong>{merchants.filter(m=>m.offers.some(o=>o.type===type)).length}</strong><p>{label}</p></div>)}</div></section>
      <section><h2 className="text-xl font-bold">Offres par marchand</h2>
        <label htmlFor="platform-search" className="block my-2">Rechercher un marchand</label>
        <input id="platform-search" type="search" value={query} onChange={e=>{setQuery(e.target.value);setLimit(48);}} className="border rounded p-3 w-full sm:max-w-md mb-4"/>
        <p>{filtered.length} marchands</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.slice(0,limit).map(m=><article key={m.id} className="border rounded bg-white p-4"><h3 className="font-bold"><Link href={'/seller/meilleur-cashback-'+encodeURIComponent(m.slug)}><a>{m.name}</a></Link></h3>{m.offers.map(o=><p key={o.type}>{labels[o.type]||o.type} : {o.isRangeRate?'Jusqu’à ':''}{o.rate.toLocaleString('fr-FR')} {o.unit===RateUnit.Percent?'%':'€'}</p>)}<Link href={'/seller/meilleur-cashback-'+encodeURIComponent(m.slug)}><a className="text-blue-700">Comparer toutes les plateformes</a></Link></article>)}</div>
        {filtered.length>limit&&<button className="border rounded p-3 mt-4" onClick={()=>setLimit(n=>n+48)}>Afficher plus de marchands</button>}
      </section>
      <section><h2 className="text-xl font-bold">Questions fréquentes</h2><details><summary>Les taux sont-ils garantis ?</summary><p>Non, les taux et conditions peuvent évoluer. Vérifiez l’offre sur la plateforme avant votre achat.</p></details><details><summary>Comment comparer les offres ?</summary><p>Consultez la fiche du marchand pour comparer les plateformes et les types de cashback. Les offres ne sont pas automatiquement cumulables.</p></details></section>
      {others.length>0&&<section><h2 className="text-xl font-bold">Autres plateformes</h2><div className="flex flex-wrap gap-3">{others.map(o=><Link key={o.slug} href={'/cashback/'+o.slug}><a className="border rounded p-3">{o.name}</a></Link>)}</div></section>}
    </main><FooterLinks data={footerData}/>
  </>;
}

export const getServerSideProps:GetServerSideProps<Props>=async({params})=>{
  const slug=params?.slug;
  if(typeof slug!=='string'||!Object.prototype.hasOwnProperty.call(aliases,slug))return {notFound:true};
  const platforms=await prisma.cashbackerV2.findMany({where:{isActive:true},select:{id:true,name:true,signupBonus:true,paymentThreshold:true,paymentMethod:true,sponsorshipUrl:true}});
  const matches=platforms.filter(p=>aliases[slug].includes(normalize(p.name)));
  if(matches.length!==1)return {notFound:true};
  const {id,...platform}=matches[0];
  const positive={cashbackerId:id,isActive:true,rate:{gt:0},unit:{not:RateUnit.None}};
  const sellers=await prisma.sellerV2.findMany({where:{isActive:true,redirectSellerId:null,useV2:true,offers:{some:positive}},select:{id:true,name:true,offers:{where:positive,select:{type:true,rate:true,unit:true,isRangeRate:true}}},orderBy:[{top40:'desc'},{topSeller:'desc'},{name:'asc'}]});
  const legacy=await prisma.seller.findMany({where:{id:{in:sellers.map(s=>s.id)}},select:{id:true,slug:true}});
  const slugs=new Map(legacy.map(s=>[s.id,s.slug]));
  const merchants=sellers.filter(s=>!!slugs.get(s.id)).map(s=>({...s,slug:slugs.get(s.id)!}));
  const others=Object.entries(aliases).filter(([key])=>key!==slug).flatMap(([key,names])=>{const found=platforms.filter(p=>names.includes(normalize(p.name)));return found.length===1?[{name:found[0].name,slug:key}]:[];});
  return {props:{slug,platform,merchants,others}};
};
