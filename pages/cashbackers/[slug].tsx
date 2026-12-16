import type {GetServerSideProps} from 'next';
import Head from 'next/head';
import Link from 'next/link';
import {CashbackOfferTypeV2, Prisma, RateUnit} from '@prisma/client';
import {prisma} from '../../lib/prisma';
import {SearchHeader} from '../../components/generic/SearchHeader';
import {FooterLinks} from '../../components/generic/FooterLinks';
import {footerData} from '../../components/_static';

type Platform = {logoUrl:string; signupBonus:number; paymentThreshold:number; paymentMethod:string; sponsorshipUrl:string; reviewsUrl:string};
type Offer = {type:CashbackOfferTypeV2; rate:number; unit:RateUnit; isRangeRate:boolean};
type Merchant = {id:number; name:string; slug:string; offers:Offer[]};
type Props = {platform:Platform; merchantCount:number; counts:Record<CashbackOfferTypeV2,number>; merchants:Merchant[]};
const types:CashbackOfferTypeV2[] = [CashbackOfferTypeV2.WEB,CashbackOfferTypeV2.GIFT_CARD,CashbackOfferTypeV2.AUTOMATIC];
const labels:Record<CashbackOfferTypeV2,string> = {WEB:'Cashback en ligne',GIFT_CARD:'Bons d’achat',AUTOMATIC:'Cashback automatique'};
const euro = (value:number) => value.toLocaleString('fr-FR')+' €';
function safeUrl(value:string) {
  try {const url=new URL(value.trim()); return ['https:','http:'].includes(url.protocol)?url.href:'';} catch {return '';}
}
const sellerUrl = (slug:string) => '/seller/meilleur-cashback-'+encodeURIComponent(slug);

export default function IgraalPage({platform,merchantCount,counts,merchants}:Props) {
  const title='iGraal : avis, cashback et bonus de bienvenue | MeilleursCashback';
  const desc='Découvrez notre avis sur iGraal, son fonctionnement, le bonus de bienvenue, les conditions de paiement et les offres de cashback recensées dans notre comparateur.';
  const canonical='https://meilleurscashback.com/cashbackers/igraal';
  const signupLabel=platform.signupBonus>0?'S’inscrire avec '+euro(platform.signupBonus)+' de bienvenue':'S’inscrire sur iGraal';
  const action=(extraClass='')=>platform.sponsorshipUrl&&<a href={platform.sponsorshipUrl} target="_blank" rel="sponsored noopener noreferrer" className={'inline-block rounded-lg px-5 py-3 font-semibold text-center '+extraClass} style={{background:'#2563eb',color:'#fff',textDecoration:'none'}}>{signupLabel} ↗</a>;
  return <>
    <Head>
      <title>{title}</title><meta name="description" content={desc}/><meta name="robots" content="noindex,follow"/>
      <link rel="canonical" href={canonical}/><link rel="icon" href="/logo.webp"/>
      <meta property="og:title" content={title}/><meta property="og:description" content={desc}/><meta property="og:type" content="website"/><meta property="og:url" content={canonical}/>
    </Head>
    <SearchHeader/>
    <main style={{background:'#f8fafc',color:'#172554'}}>
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
        <nav aria-label="Fil d’Ariane" className="text-sm"><Link href="/"><a>Accueil</a></Link> / <Link href="/cashbackers"><a>Sites de cashback</a></Link> / iGraal</nav>
        <section className="rounded-xl p-5 sm:p-8 border" style={{background:'#eff6ff',borderColor:'#dbeafe'}}>
          <div className="grid gap-6 md:grid-cols-3 items-center">
            <div className="md:col-span-2">
              {platform.logoUrl&&<img src={platform.logoUrl} alt="iGraal" style={{width:150,height:64,objectFit:'contain',objectPosition:'left center'}}/>}
              <h1 className="text-3xl sm:text-4xl font-bold" style={{lineHeight:1.15}}>iGraal : notre avis, cashback et bonus de bienvenue</h1>
              <p>iGraal permet de récupérer une partie de ses achats auprès de marchands partenaires. Comparez ses offres avec les autres plateformes avant de commander, pour choisir le cashback le plus intéressant.</p>
              <a href="#offres" style={{color:'#1d4ed8',textDecoration:'underline'}}>Voir les offres iGraal recensées ↓</a>
            </div>
            <div className="bg-white rounded-xl border p-5">
              <p style={{marginTop:0,fontWeight:600}}>Bonus de bienvenue</p>
              <div style={{fontSize:36,fontWeight:800,color:'#15803d'}}>{platform.signupBonus>0?euro(platform.signupBonus):'Voir les conditions'}</div>
              <p>Pour les nouveaux membres éligibles, selon les conditions de l’offre.</p>
              {action('w-full')}
              <p className="text-sm" style={{color:'#475569'}}>Lien de parrainage : nous pouvons recevoir une rémunération. Vérifiez le montant proposé et les conditions à l’inscription.</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="infos">
          <h2 id="infos">iGraal en bref</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="bg-white rounded-xl border p-5"><p style={{marginTop:0,color:'#475569'}}>Marchands avec une offre recensée</p><strong style={{fontSize:28}}>{merchantCount.toLocaleString('fr-FR')}</strong><p className="text-sm">Dans notre comparateur V2, pas l’ensemble du catalogue iGraal.</p></div>
            <div className="bg-white rounded-xl border p-5"><p style={{marginTop:0,color:'#475569'}}>Seuil de paiement</p><strong style={{fontSize:28}}>{platform.paymentThreshold>0?euro(platform.paymentThreshold):'À vérifier'}</strong><p className="text-sm">Selon les conditions de retrait.</p></div>
            <div className="bg-white rounded-xl border p-5"><p style={{marginTop:0,color:'#475569'}}>Modes de paiement</p><strong>{platform.paymentMethod||'À vérifier auprès d’iGraal'}</strong></div>
          </div>
        </section>

        <section aria-labelledby="avis" className="bg-white rounded-xl border p-5 sm:p-8">
          <h2 id="avis" style={{marginTop:0}}>Notre avis sur iGraal</h2>
          <p>Nous apprécions iGraal pour ses promotions ponctuelles et son catalogue de marchands. C’est une plateforme à comparer régulièrement avec eBuyClub, Poulpeo et Widilo : le meilleur taux dépend de l’enseigne et de l’offre du moment.</p>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-lg p-4" style={{background:'#f0fdf4'}}><h3 style={{color:'#166534',marginTop:0}}>Les points forts</h3><ul className="list-disc pl-5 space-y-2"><li>Offres de cashback auprès de nombreuses enseignes.</li><li>Promotions et taux temporairement augmentés sur certains marchands.</li><li>{platform.signupBonus>0?'Bonus de bienvenue de '+euro(platform.signupBonus)+' indiqué dans notre comparateur, sous conditions.':'Possibilité de bénéficier d’une offre de bienvenue selon les conditions.'}</li></ul></div>
            <div className="rounded-lg p-4" style={{background:'#fff7ed'}}><h3 style={{color:'#9a3412',marginTop:0}}>Points de vigilance</h3><ul className="list-disc pl-5 space-y-2"><li>Le cashback doit être validé avant de pouvoir être retiré.</li><li>Le montant et le délai varient suivant les marchands.</li><li>Certains codes promotionnels, produits ou achats peuvent être exclus.</li></ul></div>
          </div>
          {platform.reviewsUrl&&<p><a href={platform.reviewsUrl} target="_blank" rel="noopener noreferrer" style={{color:'#1d4ed8',textDecoration:'underline'}}>Lire l’avis détaillé ↗</a></p>}
          <Link href="/cashbackers"><a style={{color:'#1d4ed8',textDecoration:'underline'}}>Comparer iGraal aux autres plateformes</a></Link>
        </section>

        <section id="offres" aria-labelledby="offres-heading">
          <h2 id="offres-heading">Les offres de cashback iGraal</h2>
          <div className="grid gap-3 sm:grid-cols-3 mb-5">
            {types.map(type=><div key={type} className="bg-white rounded-lg border p-4"><h3 style={{marginTop:0,fontSize:18}}>{labels[type]}</h3><strong style={{fontSize:24}}>{counts[type].toLocaleString('fr-FR')}</strong><p style={{marginBottom:0,color:'#475569'}}>marchands recensés</p></div>)}
          </div>
          <p>Les taux ci-dessous sont ceux enregistrés dans notre comparateur et peuvent évoluer. Vérifiez toujours les conditions et le taux chez iGraal avant d’acheter. Un marchand peut apparaître dans plusieurs types d’offres.</p>
          {merchants.length>0?<><h3>Une sélection de marchands proposant du cashback iGraal</h3><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {merchants.map(m=><article key={m.id} className="bg-white rounded-xl border p-4">
              <h3 style={{marginTop:0}}><Link href={sellerUrl(m.slug)}><a style={{color:'#172554'}}>{m.name}</a></Link></h3>
              {m.offers.map(o=><div key={o.type} className="flex items-start justify-between gap-2 my-2"><span>{labels[o.type]}</span><strong style={{color:'#15803d',textAlign:'right'}}>{o.isRangeRate?'Jusqu’à ':''}{o.rate.toLocaleString('fr-FR')} {o.unit===RateUnit.Percent?'%':'€'}</strong></div>)}
              <Link href={sellerUrl(m.slug)}><a style={{color:'#1d4ed8',fontWeight:600}}>Comparer les taux →</a></Link>
            </article>)}
          </div></>:<p>Aucun marchand avec une offre positive n’est affiché actuellement dans cette sélection.</p>}
          <p><Link href="/sellers"><a style={{color:'#1d4ed8',textDecoration:'underline'}}>Voir tous les marchands du comparateur →</a></Link></p>
        </section>

        <section className="bg-white border rounded-xl p-5 sm:p-8">
          <h2 style={{marginTop:0}}>Comment obtenir du cashback avec iGraal ?</h2>
          <ol className="list-decimal pl-5 space-y-3"><li>Créez un compte iGraal si vous n’en possédez pas{platform.signupBonus>0&&<> et bénéficiez d’un bonus de bienvenue de {platform.signupBonus.toLocaleString('fr-FR')} euros dans votre cagnotte</>}.</li><li>Recherchez votre enseigne et vérifiez les modalités de cashback.</li><li>Activez l’offre sur iGraal, puis effectuez votre achat dans les conditions prévues.</li><li>Attendez la validation du cashback avant de demander le paiement de votre cagnotte.</li></ol>
          <a href="https://sitescashback.com/le-cashback-explique/" target="_blank" rel="noopener noreferrer" style={{color:'#1d4ed8',textDecoration:'underline'}}>Notre guide pour comprendre le cashback ↗</a>
        </section>

        <section className="space-y-3">
          <h2>Questions fréquentes sur iGraal</h2>
          {[
            ['Quel est le bonus de bienvenue iGraal ?',platform.signupBonus>0?'Notre comparateur indique '+euro(platform.signupBonus)+' pour les nouveaux inscrits éligibles via le lien de parrainage. Le montant et les conditions de l’offre peuvent évoluer.':'Vérifiez l’offre de bienvenue proposée lors de votre inscription.'],
            ['Quand peut-on retirer sa cagnotte ?',platform.paymentThreshold>0?'Le seuil enregistré dans notre comparateur est de '+euro(platform.paymentThreshold)+'. Le cashback doit être validé et les conditions du retrait respectées.':'Consultez les conditions de paiement dans votre compte iGraal.'],
            ['iGraal propose-t-il toujours le meilleur taux ?', 'Non. Les taux diffèrent selon les enseignes et peuvent changer avec les promotions. Comparez plusieurs plateformes avant chaque achat.'],
            ['Peut-on cumuler les offres et les codes promo ?', 'Cela dépend des conditions de chaque offre. Vérifiez les règles du marchand et d’iGraal avant de passer commande.']
          ].map(([question,answer])=><details key={question} className="bg-white rounded-lg border p-4"><summary className="cursor-pointer font-semibold">{question}</summary><p>{answer}</p></details>)}
        </section>

        <section className="rounded-xl border p-5 sm:p-8 text-center" style={{background:'#eff6ff',borderColor:'#dbeafe'}}>
          <h2 style={{marginTop:0}}>Envie d’essayer iGraal ?</h2><p>Consultez le bonus et les conditions de l’offre avant de vous inscrire.</p>
          {action()}<p className="text-sm">Lien de parrainage, sous réserve d’éligibilité.</p>
        </section>
      </div>
    </main>
    <FooterLinks data={footerData}/>
  </>;
}

export const getServerSideProps:GetServerSideProps<Props>=async({params,res})=>{
  if(params?.slug!=='igraal')return {notFound:true};
  res.setHeader('X-Robots-Tag','noindex, follow');
  const cashbackers=await prisma.cashbackerV2.findMany({where:{isActive:true},select:{id:true,name:true,logoUrl:true,signupBonus:true,paymentThreshold:true,paymentMethod:true,sponsorshipUrl:true,reviewsUrl:true}});
  const found=cashbackers.find(p=>p.name.toLowerCase().replace(/[^a-z0-9]/g,'')==='igraal');
  if(!found)return {notFound:true};
  const positive:Prisma.CashbackOfferV2WhereInput={cashbackerId:found.id,isActive:true,rate:{gt:0},unit:{not:RateUnit.None}};
  const base:Prisma.SellerV2WhereInput={isActive:true,redirectSellerId:null,useV2:true};
  const matched:Prisma.SellerV2WhereInput={...base,offers:{some:positive}};
  const [merchantCount,webCount,giftCount,autoCount,sellers]=await Promise.all([
    prisma.sellerV2.count({where:matched}),
    prisma.sellerV2.count({where:{...base,offers:{some:{...positive,type:CashbackOfferTypeV2.WEB}}}}),
    prisma.sellerV2.count({where:{...base,offers:{some:{...positive,type:CashbackOfferTypeV2.GIFT_CARD}}}}),
    prisma.sellerV2.count({where:{...base,offers:{some:{...positive,type:CashbackOfferTypeV2.AUTOMATIC}}}}),
    prisma.sellerV2.findMany({where:matched,orderBy:[{top40:'desc'},{topSeller:'desc'},{name:'asc'},{id:'asc'}],take:36,select:{id:true,name:true,offers:{where:positive,select:{type:true,rate:true,unit:true,isRangeRate:true},orderBy:{type:'asc'}}}})
  ]);
  const legacy=await prisma.seller.findMany({where:{id:{in:sellers.map(s=>s.id)}},select:{id:true,slug:true}});
  const slugs=new Map(legacy.map(s=>[s.id,s.slug]));
  const merchants=sellers.filter(s=>!!slugs.get(s.id)).slice(0,12).map(s=>({...s,slug:slugs.get(s.id)!}));
  const platform:Platform={logoUrl:found.logoUrl,signupBonus:found.signupBonus,paymentThreshold:found.paymentThreshold,paymentMethod:found.paymentMethod,sponsorshipUrl:safeUrl(found.sponsorshipUrl),reviewsUrl:safeUrl(found.reviewsUrl)};
  return {props:{platform,merchantCount,counts:{WEB:webCount,GIFT_CARD:giftCount,AUTOMATIC:autoCount},merchants}};
};
