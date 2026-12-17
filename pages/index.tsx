import {GetServerSideProps} from 'next';
import Head from 'next/head';
import Link from 'next/link';
import {RateUnit} from '@prisma/client';
import {prisma} from '../lib/prisma';
import {SearchHeader} from '../components/generic/SearchHeader';
import {SellerSearchBar} from '../components/business/SellerSearchBar';
import {FooterLinks} from '../components/generic/FooterLinks';
import {footerData} from '../components/_static';
import {getRecentMerchants} from '../lib/recentMerchants';
import type {RecentMerchant} from '../lib/recentMerchants';
import {RecentMerchantsSection} from '../components/business/RecentMerchants';
type Props={recentMerchants:RecentMerchant[];categories:{name:string;slug:string|null}[];merchants:{id:number;name:string;slug:string;logoUrl:string|null;rate:number|null}[];platforms:{id:number;name:string;signupBonus:number;logoUrl:string|null;sponsorshipUrl:string}[]};
const icons=['👕','👟','💄','🌿','🛋️','🛠️','💻','🍳','🛒','✈️','🚗','🏃','🎮','🧸','🐾','💳','📱','🎁','🛍️','💼'];
export default function Home({categories,merchants,platforms,recentMerchants}:Props){
return <><Head>
<title>MeilleursCashback – Comparez les meilleures offres de cashback</title>
<link rel="icon" href="/logo.webp"/>
<link rel="canonical" href="https://meilleurscashback.com/"/>
<meta name="description" content="Comparez les taux de cashback en ligne, les bons d’achat et le cashback automatique de vos marchands préférés. Trouvez la meilleure offre avant chaque achat."/>
<meta property="og:title" content="MeilleursCashback – Comparez les meilleures offres de cashback"/>
<meta property="og:type" content="website"/>
<meta property="og:description" content="Comparez les taux de cashback en ligne, les bons d’achat et le cashback automatique de vos marchands préférés."/>
<meta property="og:site_name" content="MeilleursCashback"/>
<meta property="og:url" content="https://meilleurscashback.com/"/>
<meta property="og:image" content="https://meilleurscashback.com/logo.webp"/>
</Head><SearchHeader/>
<main style={{background:'#f8fafc',color:'#172554'}}>
<section style={{background:'#eff6ff',padding:'48px 16px',textAlign:'center'}}><div className="mx-auto max-w-3xl"><p style={{color:'#2563eb',fontWeight:700}}>LE COMPARATEUR DE CASHBACK</p><h1 style={{fontSize:'clamp(30px,5vw,52px)',lineHeight:1.12,margin:'12px 0'}}>Vos achats, moins chers.</h1><p style={{fontSize:18}}>Comparez les offres de cashback avant chaque achat et trouvez la plateforme qui vous convient.</p><div style={{maxWidth:650,margin:'24px auto'}}><SellerSearchBar/></div><Link href="/sellers"><a>Voir tous les marchands →</a></Link></div></section>
<div className="mx-auto max-w-6xl px-4 py-8 space-y-10">
<section><h2>Marchands populaires</h2><p>Retrouvez les offres de vos enseignes préférées.</p><div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">{merchants.map(m=><Link key={m.id} href={'/seller/meilleur-cashback-'+encodeURIComponent(m.slug)}><a style={{background:'white',border:'1px solid #e2e8f0',borderRadius:14,padding:16,textAlign:'center',color:'#172554',textDecoration:'none'}}>{m.logoUrl&&<img src={m.logoUrl} alt="" style={{height:44,width:'100%',objectFit:'contain',marginBottom:8}}/>}<strong>{m.name}</strong><div style={{color:'#15803d',marginTop:8}}>{m.rate!==null?'Jusqu’à '+m.rate.toLocaleString('fr-FR')+' % en ligne':'Comparer les offres'}</div></a></Link>)}</div></section>
<RecentMerchantsSection merchants={recentMerchants}/>
<section><h2>Explorez les catégories</h2><div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">{categories.map((c,i)=>c.slug&&<Link key={c.slug} href={'/categorie/'+encodeURIComponent(c.slug)}><a style={{background:'white',border:'1px solid #e2e8f0',borderRadius:12,padding:16,color:'#172554',textDecoration:'none'}}><span style={{fontSize:25,display:'block'}}>{icons[i]||'🛍️'}</span><strong>{c.name}</strong></a></Link>)}</div></section>
<section><h2>Trois façons d’économiser</h2><div className="grid sm:grid-cols-3 gap-4">{[['🛒','Cashback en ligne','Activez une offre avant votre achat en ligne.'],['🎁','Bons d’achat','Achetez un bon d’achat avec une remise ou du cashback.'],['💳','Cashback automatique','Profitez des offres éligibles liées à votre carte bancaire.']].map(([icon,title,desc])=><article key={title} className="bg-white border rounded p-5"><span style={{fontSize:28}}>{icon}</span><h3>{title}</h3><p>{desc}</p></article>)}</div></section>
<section><h2>Comparez les plateformes de cashback</h2>
  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
    {platforms.map(p=>{
      const referral=p.sponsorshipUrl;
      const profileSlugs:Record<string,string>={ebuyclub:'ebuyclub',igraal:'igraal',poulpeo:'poulpeo',widilo:'widilo',joko:'joko',capitalkoala:'capital-koala'};
      const key=p.name.toLowerCase().replace(/[^a-z0-9]/g,'');
      const slug=Object.prototype.hasOwnProperty.call(profileSlugs,key)?profileSlugs[key]:null;
      const profileUrl=slug?'/cashbackers/'+slug:'/cashbackers';
      return <article key={p.id} className="bg-white border rounded p-3 sm:p-4 text-center hover:border-blue-500 hover:shadow-sm flex flex-col gap-2" style={{color:'#172554'}}>
        <a href={referral||profileUrl} target={referral?'_blank':undefined} rel={referral?'sponsored noopener noreferrer':undefined} className="block rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600" style={{color:'#172554',textDecoration:'none'}}>
          {p.logoUrl&&<img src={p.logoUrl} alt="" style={{height:40,width:'100%',objectFit:'contain'}}/>}
          <strong>{p.name}</strong>
          <p style={{color:'#b45309',margin:'8px 0'}}>{p.signupBonus>0?p.signupBonus+' € de bienvenue*':'Voir les conditions'}</p>
          <span className="block rounded-lg px-2 py-2 font-semibold" style={{background:'#2563eb',color:'#fff',fontSize:14}}>{referral?'Profiter de l’offre ↗':'En savoir plus →'}</span>
        </a>
        <Link href={profileUrl}><a aria-label={'Notre avis sur '+p.name} className="block rounded-lg border px-2 py-2 font-semibold mt-auto" style={{color:'#1d4ed8',borderColor:'#bfdbfe',textDecoration:'none',fontSize:14}}>Notre avis →</a></Link>
      </article>
    })}
  </div>
  <p>* Selon les conditions d’inscription de chaque plateforme. Certains liens sont des liens de parrainage ou affiliés.</p><Link href="/cashbackers"><a>Comparer les plateformes →</a></Link>
</section>
<section aria-labelledby="expertise-heading" className="bg-white border rounded-xl p-5 sm:p-8" style={{borderColor:'#dbeafe'}}>
  <div className="grid gap-6 md:grid-cols-2 items-center">
    <div>
      <h2 id="expertise-heading" style={{marginTop:0}}>Un comparateur conçu par un expert du cashback</h2>
      <p>MeilleursCashback.com s’appuie sur l’expérience de <a href="https://sitescashback.com/" target="_blank" rel="noopener noreferrer" style={{color:'#2563eb',textDecoration:'underline'}}>SitesCashback.com</a>, un blog spécialisé dans le cashback et les économies en ligne depuis plus de 10 ans.</p>
      <p>Notre objectif : vous aider à identifier les meilleures offres et à économiser sur vos achats du quotidien.</p>
      <a href="https://sitescashback.com/" target="_blank" rel="noopener noreferrer" className="inline-block rounded-lg px-4 py-3 font-semibold" style={{background:'#2563eb',color:'#fff',textDecoration:'none'}}>Découvrir SitesCashback.com ↗</a>
    </div>
    <div className="rounded-xl p-5 sm:p-6" style={{background:'#eff6ff',border:'1px solid #dbeafe'}}>
      <div className="flex items-center gap-4 mb-3">
        <img src="https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Logo_M6_%282020%2C_fond_clair%29.svg/330px-Logo_M6_%282020%2C_fond_clair%29.svg.png" alt="Logo M6" width={72} height={54} loading="lazy" decoding="async" referrerPolicy="no-referrer" style={{width:72,height:54,objectFit:'contain',flexShrink:0}}/>
        <h3 style={{fontSize:21,margin:0}}>Vu dans Capital sur M6</h3>
      </div>
      <p>Notre fondateur est intervenu en septembre 2021 dans l’émission Capital pour partager son expertise du cashback.</p>
      <a href="https://sitescashback.com/notre-site-blog-dans-emission-tv-capital-sur-m6-dimanche-5-septembre-2021-cashback/" target="_blank" rel="noopener noreferrer" style={{color:'#1d4ed8',fontWeight:600,textDecoration:'underline'}}>Découvrir notre passage dans Capital ↗</a>
    </div>
  </div>
</section>
<section><h2>Comment fonctionne le cashback ?</h2><p>Recherchez votre marchand, comparez les taux et choisissez une offre adaptée à votre achat. Vérifiez toujours les conditions avant de commander.</p><a href="https://sitescashback.com/le-cashback-explique/" target="_blank" rel="noopener noreferrer">Découvrir le guide du cashback</a></section></div></main><FooterLinks data={footerData}/></>;
}
export const getServerSideProps:GetServerSideProps<Props>=async()=>{
const categories=await prisma.categoryV2.findMany({where:{isActive:true,parentId:null,code:{not:null}},orderBy:{code:'asc'},select:{name:true,slug:true}});
const ids=[6728,817,4883,2292,4887,3959,1580,4803,1684,2878,2448,300];
const sellers=await prisma.sellerV2.findMany({where:{id:{in:ids},isActive:true,redirectSellerId:null,useV2:true},select:{id:true,name:true,logoUrl:true,offers:{where:{type:'WEB',unit:RateUnit.Percent,rate:{gt:0},isActive:true,cashbacker:{isActive:true}},select:{rate:true}}}});
const legacy=await prisma.seller.findMany({where:{id:{in:ids}},select:{id:true,slug:true}});
const slugs=new Map(legacy.map(s=>[s.id,s.slug]));
const merchants=sellers.filter(s=>!!slugs.get(s.id)).sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id)).map(s=>({id:s.id,name:s.name,logoUrl:s.logoUrl,slug:slugs.get(s.id)!,rate:s.offers.length?Math.max(...s.offers.map(o=>o.rate)):null}));
const cashbackers=await prisma.cashbackerV2.findMany({where:{isActive:true},orderBy:{rank:'asc'},select:{id:true,name:true,logoUrl:true,signupBonus:true,sponsorshipUrl:true}});
const platforms=cashbackers.filter(p=>{const name=p.name.toLowerCase().replace(/[^a-z0-9]/g,'');return !['flouzy','boursobank','boursorama','thecorner'].some(excluded=>name.includes(excluded));}).map(p=>{let sponsorshipUrl='';try{const url=new URL(p.sponsorshipUrl.trim());if(url.protocol==='https:'||url.protocol==='http:')sponsorshipUrl=url.href;}catch{}return {...p,sponsorshipUrl};});
let recentMerchants:RecentMerchant[]=[];
try { recentMerchants=await getRecentMerchants(6); } catch(error) { console.error('Recent merchants unavailable',error); }
return {props:{categories,merchants,platforms,recentMerchants}};
};
