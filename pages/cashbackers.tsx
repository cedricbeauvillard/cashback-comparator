import type {GetServerSideProps} from 'next';
import Head from 'next/head';
import Link from 'next/link';
import {CashbackOfferTypeV2, RateUnit} from '@prisma/client';
import {prisma} from '../lib/prisma';
import {SearchHeader} from '../components/generic/SearchHeader';
import {FooterLinks} from '../components/generic/FooterLinks';
import {footerData} from '../components/_static';

type Platform = {id:number; name:string; slug:string; logoUrl:string; score:number; signupBonus:number; paymentThreshold:number; paymentMethod:string; sponsorshipUrl:string; counts:Record<CashbackOfferTypeV2,number>};
type Props = {platforms:Platform[]};
const featured:Record<string,{name:string;slug:string}> = {
  ebuyclub:{name:'eBuyClub',slug:'ebuyclub'},
  igraal:{name:'iGraal',slug:'igraal'},
  poulpeo:{name:'Poulpeo',slug:'poulpeo'},
  widilo:{name:'Widilo',slug:'widilo'},
  joko:{name:'Joko',slug:'joko'},
  capitalkoala:{name:'Capital Koala',slug:'capital-koala'},
};
const offerTypes:CashbackOfferTypeV2[] = [CashbackOfferTypeV2.WEB,CashbackOfferTypeV2.GIFT_CARD,CashbackOfferTypeV2.AUTOMATIC];
const labels:Record<CashbackOfferTypeV2,string> = {WEB:'En ligne',GIFT_CARD:'Bons d’achat',AUTOMATIC:'Automatique'};
const normalized=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]/g,'');
const euro=(amount:number)=>amount.toLocaleString('fr-FR')+' €';
function safeUrl(value:string) {
  try {const url=new URL(value.trim());return ['http:','https:'].includes(url.protocol)?url.href:'';} catch{return '';}
}
const profileUrl=(p:Platform)=>'/cashbackers/'+p.slug;

function PlatformName({platform:p}:{platform:Platform}) {
  return <div>
    <Link href={profileUrl(p)}><a style={{color:'#172554',textDecoration:'none'}} className="inline-block">
      {p.logoUrl&&<img src={p.logoUrl} alt="" style={{width:110,height:48,objectFit:'contain',objectPosition:'left center'}}/>}
      <strong className="block" style={{fontSize:18}}>{p.name}</strong>
    </a></Link>
    {p.score>0&&p.score<=5&&<div className="text-sm mt-1" aria-label={'Notre note : '+p.score+' sur 5'}><span aria-hidden="true" style={{color:'#b45309',letterSpacing:1}}>{'★'.repeat(p.score)}{'☆'.repeat(5-p.score)}</span> <span>{p.score}/5</span></div>}
  </div>;
}
function SignupBonus({platform:p}:{platform:Platform}) {
  return <div><strong style={{fontSize:23,color:'#15803d'}}>{p.signupBonus>0?euro(p.signupBonus):'À vérifier'}</strong>{p.signupBonus>0&&<div className="text-sm" style={{color:'#475569'}}>de bienvenue*</div>}</div>;
}
function Offers({platform:p}:{platform:Platform}) {
  return <div className="space-y-1">
    {offerTypes.map(type=><div key={type} className="flex items-center justify-between gap-3 text-sm"><span>{labels[type]}</span><span className="rounded px-2 py-1 text-right" style={{background:p.counts[type]>0?'#dcfce7':'#f1f5f9',color:p.counts[type]>0?'#166534':'#475569',whiteSpace:'nowrap'}}>{p.counts[type]>0?p.counts[type].toLocaleString('fr-FR'):'Non recensé'}</span></div>)}
  </div>;
}
function Actions({platform:p}:{platform:Platform}) {
  return <div className="flex flex-col gap-2">
    {p.sponsorshipUrl&&<a href={p.sponsorshipUrl} target="_blank" rel="sponsored noopener noreferrer" className="block rounded-lg px-3 py-2 text-center font-semibold" style={{background:'#2563eb',color:'#fff',textDecoration:'none'}}>S’inscrire ↗</a>}
    <Link href={profileUrl(p)}><a className="block rounded-lg border px-3 py-2 text-center font-semibold" style={{color:'#1d4ed8',borderColor:'#bfdbfe',textDecoration:'none'}}>Notre avis →</a></Link>
  </div>;
}

export default function CompareCashbackers({platforms}:Props) {
  return <>
    <Head>
      <title>Meilleurs sites de cashback : comparatif, avis et bonus | MeilleursCashback</title>
      <meta name="description" content="Comparez les sites de cashback : bonus de bienvenue, conditions de paiement, offres en ligne, automatiques et bons d’achat. Découvrez nos avis et les liens de parrainage."/>
      <link rel="canonical" href="https://meilleurscashback.com/cashbackers"/>
      <meta property="og:title" content="Meilleurs sites de cashback : comparatif, avis et bonus | MeilleursCashback"/>
      <meta property="og:description" content="Comparez les bonus, les conditions de paiement et les offres des sites de cashback."/><meta property="og:type" content="website"/><meta property="og:url" content="https://meilleurscashback.com/cashbackers"/><meta property="og:site_name" content="MeilleursCashback"/><meta property="og:image" content="https://meilleurscashback.com/logo.webp"/>
      <link rel="icon" href="/logo.webp"/>
    </Head>
    <SearchHeader/>
    <main style={{background:'#f8fafc',color:'#172554'}}>
      <section style={{background:'#eff6ff',padding:'36px 16px'}}><div className="mx-auto max-w-6xl">
        <nav className="text-sm" aria-label="Fil d’Ariane"><Link href="/"><a>Accueil</a></Link> / Sites de cashback</nav>
        <h1 className="text-3xl sm:text-4xl font-bold" style={{lineHeight:1.15,marginBottom:12}}>Comparatif des meilleurs sites de cashback</h1>
        <p style={{maxWidth:820,fontSize:18}}>Comparez les bonus de bienvenue, les conditions de paiement et les offres recensées sur les principales plateformes. Découvrez notre avis sur chacune pour trouver celle qui correspond à vos achats.</p>
        <div className="flex flex-wrap gap-3 mt-4"><a href="#comparatif" className="rounded-lg px-4 py-3 font-semibold" style={{background:'#2563eb',color:'#fff',textDecoration:'none'}}>Comparer les plateformes ↓</a><Link href="/sellers"><a className="rounded-lg border px-4 py-3 font-semibold" style={{color:'#1d4ed8',borderColor:'#bfdbfe',background:'#fff',textDecoration:'none'}}>Comparer les taux par marchand →</a></Link></div>
      </div></section>
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
        <section id="comparatif" aria-labelledby="comparatif-heading">
          <h2 id="comparatif-heading">Les sites de cashback comparés</h2>
          <p>Les plateformes sont présentées dans l’ordre de notre classement éditorial enregistré en base. Le meilleur taux dépend néanmoins du marchand et de l’offre du moment.</p>
          {platforms.length===0&&<p>Aucune plateforme active n’est disponible actuellement.</p>}
          <div className="hidden lg:block bg-white rounded-xl border overflow-x-auto">
            <table className="w-full text-left" style={{borderCollapse:'collapse',minWidth:820}}>
              <thead style={{background:'#eff6ff'}}><tr>{['Plateforme','Bonus de bienvenue','Paiement','Offres V2 recensées','Inscription et avis'].map(label=><th key={label} scope="col" style={{padding:14,fontSize:14,textAlign:'left'}}>{label}</th>)}</tr></thead>
              <tbody>
              {platforms.map(p=><tr key={p.id} style={{borderTop:'1px solid #e2e8f0'}}>
                <th scope="row" style={{padding:16,textAlign:'left',verticalAlign:'middle',minWidth:140}}><PlatformName platform={p}/></th>
                <td style={{padding:16,verticalAlign:'middle',minWidth:130}}><SignupBonus platform={p}/></td>
                <td style={{padding:16,verticalAlign:'middle',maxWidth:200}}><strong>{p.paymentThreshold>0?'Dès '+euro(p.paymentThreshold):'Seuil à vérifier'}</strong><p className="text-sm" style={{color:'#475569',margin:'6px 0'}}>{p.paymentMethod||'Modes à vérifier'}</p></td>
                <td style={{padding:16,verticalAlign:'middle',minWidth:190}}><Offers platform={p}/></td>
                <td style={{padding:16,verticalAlign:'middle',minWidth:145}}><Actions platform={p}/></td>
              </tr>)}
              </tbody>
            </table>
          </div>
          <div className="lg:hidden grid gap-4 sm:grid-cols-2">
            {platforms.map(p=><article key={p.id} className="bg-white rounded-xl border p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4"><PlatformName platform={p}/><SignupBonus platform={p}/></div>
              <div className="border-t pt-3"><strong>{p.paymentThreshold>0?'Paiement dès '+euro(p.paymentThreshold):'Seuil de paiement à vérifier'}</strong><p className="text-sm" style={{color:'#475569',margin:'6px 0'}}>{p.paymentMethod||'Modes à vérifier'}</p></div>
              <div className="border-t pt-3"><h3 className="text-sm font-bold" style={{marginTop:0}}>Offres V2 recensées</h3><Offers platform={p}/></div>
              <Actions platform={p}/>
            </article>)}
          </div>
          <p className="text-sm" style={{color:'#475569'}}>* Bonus réservé aux nouveaux membres éligibles, selon les conditions de chaque plateforme. Certains liens sont des liens de parrainage : nous pouvons être rémunérés si vous les utilisez. Les montants et conditions peuvent évoluer.</p>
          <p className="text-sm" style={{color:'#475569'}}>Les chiffres d’offres correspondent aux marchands actuellement recensés avec une offre positive dans notre base V2. « Non recensé » indique qu’aucune offre de ce type n’a encore été recensée dans ce périmètre, pas que la plateforme n’en propose pas. Un marchand peut figurer dans plusieurs types.</p>
        </section>

        <section aria-labelledby="choisir-heading">
          <h2 id="choisir-heading">Comment choisir son site de cashback ?</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <article className="bg-white border rounded-xl p-5"><h3 style={{marginTop:0}}>1. Comparez les taux pour votre achat</h3><p>Le taux le plus intéressant dépend de votre enseigne. Consultez notre comparateur avant chaque achat.</p><Link href="/sellers"><a style={{color:'#1d4ed8',fontWeight:600}}>Rechercher un marchand →</a></Link></article>
            <article className="bg-white border rounded-xl p-5"><h3 style={{marginTop:0}}>2. Vérifiez le bonus et les conditions</h3><p>Le bonus peut être avantageux pour un nouveau membre. Comparez aussi les modalités de validation, le seuil de paiement et les modes de retrait.</p><a href="#comparatif" style={{color:'#1d4ed8',fontWeight:600}}>Revenir au comparatif ↑</a></article>
            <article className="bg-white border rounded-xl p-5"><h3 style={{marginTop:0}}>3. Choisissez le type de cashback adapté</h3><p>Le cashback en ligne, les bons d’achat et les offres liées au paiement répondent à des besoins différents. Le cumul n’est jamais automatique.</p><a href="https://sitescashback.com/le-cashback-explique/" target="_blank" rel="noopener noreferrer" style={{color:'#1d4ed8',fontWeight:600}}>Comprendre le cashback ↗</a></article>
          </div>
        </section>

        <section className="rounded-xl border p-5 sm:p-8 bg-white">
          <h2 style={{marginTop:0}}>Notre expérience du cashback</h2>
          <p>MeilleursCashback.com s’appuie sur l’expérience de SitesCashback.com, un blog spécialisé dans le cashback depuis plus de 10 ans. Notre fondateur a partagé son expertise dans Capital sur M6 en septembre 2021.</p>
          <div className="flex flex-wrap gap-5">
            <a href="https://sitescashback.com/" target="_blank" rel="noopener noreferrer" style={{color:'#1d4ed8',fontWeight:600}}>Découvrir SitesCashback.com ↗</a>
            <a href="https://sitescashback.com/notre-site-blog-dans-emission-tv-capital-sur-m6-dimanche-5-septembre-2021-cashback/" target="_blank" rel="noopener noreferrer" style={{color:'#1d4ed8',fontWeight:600}}>Notre passage dans Capital ↗</a>
          </div>
        </section>
        <section className="space-y-3">
          <h2>Questions fréquentes</h2>
          {[
            ['Quel est le meilleur site de cashback ?','Cela dépend des achats que vous prévoyez. Comparez les taux par marchand ainsi que les conditions de retrait, les bonus et les types d’offres disponibles.'],
            ['Peut-on être inscrit sur plusieurs sites de cashback ?','Oui, vous pouvez comparer plusieurs plateformes et choisir celle dont l’offre est la plus intéressante pour chaque achat. Vérifiez les conditions de chaque service.'],
            ['Peut-on bénéficier de deux cashbacks sur le même achat ?','Le cumul dépend des offres concernées. Ne supposez pas que plusieurs cashbacks en ligne ou un cashback et un bon d’achat sont compatibles.']
          ].map(([question,answer])=><details key={question} className="rounded-lg border bg-white p-4"><summary className="font-semibold cursor-pointer">{question}</summary><p>{answer}</p></details>)}
        </section>
      </div>
    </main>
    <FooterLinks data={footerData}/>
  </>;
}

export const getServerSideProps:GetServerSideProps<Props>=async()=>{
  const cashbackers=await prisma.cashbackerV2.findMany({where:{isActive:true},orderBy:[{rank:'asc'},{id:'asc'}],select:{id:true,name:true,logoUrl:true,score:true,signupBonus:true,paymentThreshold:true,paymentMethod:true,sponsorshipUrl:true}});
  const selected=cashbackers.filter(p=>Object.prototype.hasOwnProperty.call(featured,normalized(p.name)));
  const grouped=await prisma.cashbackOfferV2.groupBy({by:['cashbackerId','type'],where:{cashbackerId:{in:selected.map(p=>p.id)},isActive:true,rate:{gt:0},unit:{not:RateUnit.None},seller:{isActive:true,redirectSellerId:null,AND:[{slug:{not:null}},{slug:{not:''}}]}},_count:{_all:true}});
  const countsByPlatform=new Map<string,number>(grouped.map(row=>[row.cashbackerId+':'+row.type,row._count._all]));
  const platforms=selected.map(p=>{
    const profile=featured[normalized(p.name)];
    return {...p,name:profile.name,slug:profile.slug,sponsorshipUrl:safeUrl(p.sponsorshipUrl),counts:{WEB:countsByPlatform.get(p.id+':WEB')||0,GIFT_CARD:countsByPlatform.get(p.id+':GIFT_CARD')||0,AUTOMATIC:countsByPlatform.get(p.id+':AUTOMATIC')||0}};
  });
  return {props:{platforms}};
};
