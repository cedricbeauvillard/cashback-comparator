import type {GetServerSideProps} from 'next';
import Head from 'next/head';
import Link from 'next/link';
import {CashbackOfferTypeV2, Prisma, RateUnit} from '@prisma/client';
import {prisma} from '../../lib/prisma';
import {SearchHeader} from '../../components/generic/SearchHeader';
import {FooterLinks} from '../../components/generic/FooterLinks';
import {footerData} from '../../components/_static';
import {withMultiBrandCardBonus, cardBonusLabel, CardBonusDisplay} from '../../lib/multiBrandCardBonus';

type Platform = {logoUrl:string; signupBonus:number; paymentThreshold:number; paymentMethod:string; sponsorshipUrl:string; reviewsUrl:string};
type Offer = {type:CashbackOfferTypeV2; rate:number; unit:RateUnit; isRangeRate:boolean} & CardBonusDisplay;
type Merchant = {id:number; name:string; slug:string; offers:Offer[]};
type Props = {slug:ProfileSlug; platform:Platform; merchantCount:number; counts:Record<CashbackOfferTypeV2,number>; merchants:Merchant[]};
const types:CashbackOfferTypeV2[] = [CashbackOfferTypeV2.WEB,CashbackOfferTypeV2.GIFT_CARD,CashbackOfferTypeV2.AUTOMATIC];
const labels:Record<CashbackOfferTypeV2,string> = {WEB:'Cashback en ligne',GIFT_CARD:'Bons d’achat',AUTOMATIC:'Cashback automatique'};
const euro = (value:number) => value.toLocaleString('fr-FR')+' €';
function safeUrl(value:string) {
  try {const url=new URL(value.trim()); return ['https:','http:'].includes(url.protocol)?url.href:'';} catch {return '';}
}
const sellerUrl = (slug:string) => '/seller/meilleur-cashback-'+encodeURIComponent(slug);

const profiles = {
  "igraal": {
    "name": "iGraal",
    "intro": "iGraal permet de récupérer une partie de ses achats auprès de marchands partenaires. Comparez ses offres avec les autres plateformes avant de commander, pour choisir le cashback le plus intéressant.",
    "review": "Nous apprécions iGraal pour ses promotions ponctuelles et son catalogue de marchands. C’est une plateforme à comparer régulièrement avec eBuyClub, Poulpeo et Widilo : le meilleur taux dépend de l’enseigne et de l’offre du moment.",
    "strengths": [
      "Offres de cashback auprès de nombreuses enseignes.",
      "Promotions et taux temporairement augmentés sur certains marchands."
    ],
    "cautions": [
      "Le cashback doit être validé avant de pouvoir être retiré.",
      "Le montant et le délai varient suivant les marchands.",
      "Certains codes promotionnels, produits ou achats peuvent être exclus."
    ],
    "steps": [
      "Recherchez votre enseigne et vérifiez les modalités de cashback.",
      "Activez l’offre sur iGraal, puis effectuez votre achat dans les conditions prévues.",
      "Attendez la validation du cashback avant de demander le paiement de votre cagnotte."
    ],
    "faq": [],
    "source": "https://fr.igraal.com/conditions-de-referencement-et-classement-des-offres"
  },
  "ebuyclub": {
    "name": "eBuyClub",
    "intro": "eBuyClub permet d’économiser sur de nombreux achats en ligne et en magasin grâce au cashback classique, aux bons d’achat et à certaines offres sur ticket de caisse.",
    "review": "Nous apprécions particulièrement eBuyClub pour la diversité de ses modes de cashback. Les bons d’achat sont intéressants à comparer pour les dépenses du quotidien, y compris lorsqu’une enseigne propose peu ou pas de cashback classique.",
    "strengths": [
      "Cashback en ligne, bons d’achat et offres sur justificatif d’achat.",
      "Possibilité de recevoir du cashback immédiatement lors de l’achat de certains bons d’achat."
    ],
    "cautions": [
      "Vérifiez les dates de validité et les modalités d’utilisation des bons d’achat.",
      "Les bons d’achat ne sont généralement pas remboursables ; achetez uniquement le montant utile.",
      "Le cumul du cashback en ligne et des bons d’achat dépend de chaque enseigne."
    ],
    "steps": [
      "Recherchez votre enseigne et choisissez le type d’offre qui correspond à votre achat.",
      "Activez le cashback en ligne, achetez un bon d’achat adapté ou suivez les instructions de l’offre sur ticket de caisse.",
      "Vérifiez votre cagnotte et demandez le paiement lorsque les conditions sont remplies."
    ],
    "faq": [
      [
        "Comment fonctionnent les bons d’achat eBuyClub ?",
        "Achetez un bon pour une enseigne partenaire dans votre espace eBuyClub, puis réglez votre achat avec ce bon selon ses conditions. Le cashback correspondant est crédité dans votre cagnotte."
      ]
    ],
    "source": "https://www.ebuyclub.com/comment-ca-marche"
  },
  "poulpeo": {
    "name": "Poulpeo",
    "intro": "Poulpeo propose des remboursements sur les achats auprès de boutiques partenaires ainsi que des offres ponctuelles. C’est une plateforme à comparer pour les achats en ligne et les économies du quotidien.",
    "review": "Nous apprécions Poulpeo pour ses taux promotionnels et son programme de fidélité Poulpeo+. Il mérite d’être comparé avec iGraal, eBuyClub et Widilo, notamment lors d’opérations de cashback boosté.",
    "strengths": [
      "Programme gratuit Poulpeo+ avec des avantages réservés aux membres éligibles.",
      "Offres de cashback en ligne et promotions ponctuelles auprès de boutiques partenaires."
    ],
    "cautions": [
      "Activez le cashback avant chaque commande éligible.",
      "Les avantages Poulpeo+ sont soumis à des conditions de fidélité.",
      "La validation de la commande peut prendre du temps ; vérifiez les délais du marchand."
    ],
    "steps": [
      "Connectez-vous à Poulpeo et recherchez votre boutique.",
      "Activez le cashback puis finalisez votre commande en respectant les conditions.",
      "Suivez son enregistrement et sa validation avant de demander un paiement."
    ],
    "faq": [
      [
        "Qu’est-ce que Poulpeo+ ?",
        "Il s’agit d’un statut de fidélité gratuit qui donne accès à certains avantages. Le statut s’obtient après quatre cashbacks validés au cours des douze derniers mois, selon les conditions du programme."
      ]
    ],
    "source": "https://www.poulpeo.com/avantages-poulpeo-plus.htm"
  },
  "widilo": {
    "name": "Widilo",
    "intro": "Widilo propose du cashback sur les achats en ligne et sur des bons d’achat. Les taux peuvent varier selon les boutiques et les promotions en cours.",
    "review": "Widilo est une plateforme que nous apprécions de comparer avant un achat, notamment lors de promotions sur des enseignes populaires. Son offre de bons d’achat est aussi utile à examiner pour les achats prévus en ligne ou en magasin.",
    "strengths": [
      "Cashback sur les achats en ligne auprès des enseignes partenaires.",
      "Bons d’achat pouvant générer du cashback dès leur achat."
    ],
    "cautions": [
      "Consultez les conditions du marchand et la base de calcul du cashback.",
      "Les conditions d’utilisation d’un bon d’achat varient selon l’enseigne.",
      "Ne supposez pas que le cashback en ligne est cumulable avec un paiement par bon d’achat."
    ],
    "steps": [
      "Recherchez votre enseigne et comparez cashback en ligne et bons d’achat.",
      "Activez le cashback avant de passer commande ou achetez le bon d’achat choisi.",
      "Suivez les montants dans votre cagnotte et demandez le retrait lorsque les conditions sont réunies."
    ],
    "faq": [
      [
        "Peut-on cumuler un bon d’achat Widilo et du cashback en ligne ?",
        "Le cumul dépend des règles de la boutique. Vérifiez si un paiement par carte cadeau ouvre droit au cashback et sur quelle part du montant il est calculé."
      ]
    ],
    "source": "https://www.widilo.fr/faq/mes-bons-d-achat/comment-fonctionnent-les-bons-d-achat"
  },
  "joko": {
    "name": "Joko",
    "intro": "Joko réunit dans une application des offres de cashback en ligne, des bons d’achat et des offres liées à un moyen de paiement connecté. Certaines permettent d’économiser sur des achats en magasin.",
    "review": "Nous apprécions Joko pour son approche mobile et la possibilité de regrouper plusieurs mécanismes de cashback dans une même application. Les offres liées à la carte bancaire sont particulièrement intéressantes à examiner pour les achats habituels, en respectant leurs conditions.",
    "strengths": [
      "Offres liées à un moyen de paiement connecté auprès de marchands éligibles.",
      "Cashback en ligne et bons d’achat dans la même application."
    ],
    "cautions": [
      "Les offres liées à la carte doivent être activées et payées avec un moyen de paiement compatible et connecté.",
      "Vérifiez les conditions d’éligibilité, notamment pour les achats en magasin.",
      "Lisez les informations sur les données et le consentement avant de connecter votre banque."
    ],
    "steps": [
      "Dans l’application Joko, recherchez une enseigne et le type d’offre disponible.",
      "Activez l’offre : pour un achat en ligne, passez par Joko ; pour une offre CB, utilisez le moyen de paiement connecté ; pour un bon d’achat, suivez ses modalités.",
      "Vérifiez l’enregistrement de vos gains et les conditions de retrait."
    ],
    "faq": [
      [
        "Dois-je connecter ma banque pour utiliser Joko ?",
        "La connexion d’un moyen de paiement compatible est nécessaire pour les offres liées à la carte bancaire. Pour les autres offres, consultez les modalités indiquées par Joko."
      ]
    ],
    "source": "https://support.joko.com/fr/articles/200583-joko-comment-ca-marche"
  },
  "capital-koala": {
    "name": "Capital Koala",
    "intro": "Capital Koala permet de transformer les remboursements de vos achats en une cagnotte destinée notamment à l’épargne des enfants. Il est possible de désigner des bénéficiaires et de leur attribuer les sommes accumulées.",
    "review": "Capital Koala se distingue par son approche familiale : les remboursements peuvent être affectés aux enfants ou à d’autres bénéficiaires autorisés. Ce fonctionnement particulier mérite d’être comparé aux plateformes qui permettent de retirer les gains pour soi-même.",
    "strengths": [
      "Possibilité d’affecter les remboursements à l’épargne d’un enfant.",
      "Possibilité de faire participer des proches au projet d’épargne familial."
    ],
    "cautions": [
      "Le compte Koala n’est pas un compte bancaire ; vérifiez les conditions de versement.",
      "Les remboursements dépendent des offres partenaires et de leur validation.",
      "Vérifiez la destination des remboursements et les modalités d’affectation aux bénéficiaires."
    ],
    "steps": [
      "Indiquez les bénéficiaires auxquels vous souhaitez affecter vos remboursements.",
      "Activez une offre Capital Koala et effectuez votre achat selon les conditions du partenaire.",
      "Renseignez le livret du bénéficiaire lorsqu’il est disponible et suivez les modalités de transfert des remboursements."
    ],
    "faq": [
      [
        "Faut-il déjà avoir ouvert un livret pour son enfant ?",
        "Non, Capital Koala indique que les remboursements peuvent être accumulés sur le compte Koala avant de rattacher un livret au bénéficiaire."
      ]
    ],
    "source": "https://www.capitalcoala.com/faq"
  }
};
type ProfileSlug = keyof typeof profiles;
const normalized = (name:string) => name.toLowerCase().replace(/[^a-z0-9]/g,'');

export default function CashbackerProfile({slug,platform,merchantCount,counts,merchants}:Props) {
  const profile=profiles[slug];
  const name=profile.name;
  const title=name+' : avis, cashback et bonus de bienvenue | MeilleursCashback';
  const desc='Découvrez notre avis sur '+name+', son fonctionnement, le bonus de bienvenue, les conditions de paiement et les offres de cashback recensées dans notre comparateur.';
  const canonical='https://meilleurscashback.com/cashbackers/'+slug;
  const signupLabel=platform.signupBonus>0?'S’inscrire avec '+euro(platform.signupBonus)+' de bienvenue':'S’inscrire sur '+name;
  const action=(extraClass='')=>platform.sponsorshipUrl&&<a href={platform.sponsorshipUrl} target="_blank" rel="sponsored noopener noreferrer" className={'inline-block rounded-lg px-5 py-3 font-semibold text-center '+extraClass} style={{background:'#2563eb',color:'#fff',textDecoration:'none'}}>{signupLabel} ↗</a>;
  return <>
    <Head>
      <title>{title}</title><meta name="description" content={desc}/>
      <link rel="canonical" href={canonical}/><link rel="icon" href="/logo.webp"/>
      <meta property="og:title" content={title}/><meta property="og:description" content={desc}/><meta property="og:type" content="website"/><meta property="og:url" content={canonical}/>
    </Head>
    <SearchHeader/>
    <main style={{background:'#f8fafc',color:'#172554'}}>
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
        <nav aria-label="Fil d’Ariane" className="text-sm"><Link href="/"><a>Accueil</a></Link> / <Link href="/cashbackers"><a>Sites de cashback</a></Link> / {name}</nav>
        <section className="rounded-xl p-5 sm:p-8 border" style={{background:'#eff6ff',borderColor:'#dbeafe'}}>
          <div className="grid gap-6 md:grid-cols-3 items-center">
            <div className="md:col-span-2">
              {platform.logoUrl&&<img src={platform.logoUrl} alt={name} style={{width:150,height:64,objectFit:'contain',objectPosition:'left center'}}/>}
              <h1 className="text-3xl sm:text-4xl font-bold" style={{lineHeight:1.15}}>{name} : notre avis, cashback et bonus de bienvenue</h1>
              <p>{profile.intro}</p>
              <a href="#offres" style={{color:'#1d4ed8',textDecoration:'underline'}}>Voir les offres {name} recensées ↓</a>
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
          <h2 id="infos">{name} en bref</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="bg-white rounded-xl border p-5"><p style={{marginTop:0,color:'#475569'}}>Marchands avec une offre recensée</p><strong style={{fontSize:28}}>{merchantCount.toLocaleString('fr-FR')}</strong><p className="text-sm">Dans notre comparateur V2, pas l’ensemble du catalogue {name}.</p></div>
            <div className="bg-white rounded-xl border p-5"><p style={{marginTop:0,color:'#475569'}}>Seuil de paiement</p><strong style={{fontSize:28}}>{platform.paymentThreshold>0?euro(platform.paymentThreshold):'À vérifier'}</strong><p className="text-sm">Selon les conditions de versement.</p></div>
            <div className="bg-white rounded-xl border p-5"><p style={{marginTop:0,color:'#475569'}}>Modes de paiement</p><strong>{platform.paymentMethod||'À vérifier auprès de la plateforme'}</strong></div>
          </div>
        </section>

        <section aria-labelledby="avis" className="bg-white rounded-xl border p-5 sm:p-8">
          <h2 id="avis" style={{marginTop:0}}>Notre avis sur {name}</h2>
          <p>{profile.review}</p>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-lg p-4" style={{background:'#f0fdf4'}}><h3 style={{color:'#166534',marginTop:0}}>Les points forts</h3><ul className="list-disc pl-5 space-y-2">{profile.strengths.map(item=><li key={item}>{item}</li>)}<li>{platform.signupBonus>0?'Bonus de bienvenue de '+euro(platform.signupBonus)+' indiqué dans notre comparateur, sous conditions.':'Possibilité de bénéficier d’une offre de bienvenue selon les conditions.'}</li></ul></div>
            <div className="rounded-lg p-4" style={{background:'#fff7ed'}}><h3 style={{color:'#9a3412',marginTop:0}}>Points de vigilance</h3><ul className="list-disc pl-5 space-y-2">{profile.cautions.map(item=><li key={item}>{item}</li>)}</ul></div>
          </div>
          {platform.reviewsUrl&&<p><a href={platform.reviewsUrl} target="_blank" rel="noopener noreferrer" style={{color:'#1d4ed8',textDecoration:'underline'}}>Lire l’avis détaillé ↗</a></p>}
          <Link href="/cashbackers"><a style={{color:'#1d4ed8',textDecoration:'underline'}}>Comparer {name} aux autres plateformes</a></Link>
        </section>

        <section id="offres" aria-labelledby="offres-heading">
          <h2 id="offres-heading">Les offres de cashback {name}</h2>
          <div className="grid gap-3 sm:grid-cols-3 mb-5">
            {types.map(type=><div key={type} className="bg-white rounded-lg border p-4"><h3 style={{marginTop:0,fontSize:18}}>{labels[type]}</h3><strong style={{fontSize:24}}>{counts[type].toLocaleString('fr-FR')}</strong><p style={{marginBottom:0,color:'#475569'}}>marchands recensés</p></div>)}
          </div>
          <p>Les taux ci-dessous sont ceux référencés dans notre comparateur et peuvent évoluer. Les taux bon d’achat identifiés par la mention carte incluent le bonus obtenu en achetant préalablement cette carte multi-enseignes et en réglant le bon avec elle. Vérifiez toujours les conditions et le taux auprès de {name} avant d’acheter. Un marchand peut apparaître dans plusieurs types d’offres.</p>
          {merchants.length>0?<><h3>Une sélection de marchands proposant du cashback {name}</h3><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {merchants.map(m=><article key={m.id} className="bg-white rounded-xl border p-4">
              <h3 style={{marginTop:0}}><Link href={sellerUrl(m.slug)}><a style={{color:'#172554'}}>{m.name}</a></Link></h3>
              {m.offers.map(o=><div key={o.type} className="flex items-start justify-between gap-2 my-2"><span>{labels[o.type]}</span><div style={{textAlign:'right'}}><strong style={{color:'#15803d'}}>{o.isRangeRate?'Jusqu’à ':''}{o.rate.toLocaleString('fr-FR')} {o.unit===RateUnit.Percent?'%':'€'}</strong>{o.cardBonus&&<div className="text-xs" style={{color:'#475569'}}>{cardBonusLabel(o.cardBonus)} (achat préalable)</div>}</div></div>)}
              <Link href={sellerUrl(m.slug)}><a style={{color:'#1d4ed8',fontWeight:600}}>Comparer les taux →</a></Link>
            </article>)}
          </div></>:<p>Nous n’affichons pas encore d’offre positive pour cette plateforme dans notre comparateur V2. Cela ne signifie pas que la plateforme ne propose pas de cashback.</p>}
          <p><Link href="/sellers"><a style={{color:'#1d4ed8',textDecoration:'underline'}}>Voir tous les marchands du comparateur →</a></Link></p>
        </section>

        <section className="bg-white border rounded-xl p-5 sm:p-8">
          <h2 style={{marginTop:0}}>Comment obtenir du cashback avec {name} ?</h2>
          <ol className="list-decimal pl-5 space-y-3"><li>Créez un compte {name} si vous n’en possédez pas{platform.signupBonus>0&&<> et bénéficiez d’un bonus de bienvenue de {platform.signupBonus.toLocaleString('fr-FR')} euros dans votre cagnotte</>}{slug!=='igraal'&&platform.signupBonus>0?' (sous conditions)':''}.</li>{profile.steps.map(step=><li key={step}>{step}</li>)}</ol>
          <a href="https://sitescashback.com/le-cashback-explique/" target="_blank" rel="noopener noreferrer" style={{color:'#1d4ed8',textDecoration:'underline'}}>Notre guide pour comprendre le cashback ↗</a>
          <p className="text-sm"><a href={profile.source} target="_blank" rel="noopener noreferrer" style={{color:'#1d4ed8',textDecoration:'underline'}}>Informations et conditions officielles de {name} ↗</a></p>
        </section>

        <section className="space-y-3">
          <h2>Questions fréquentes sur {name}</h2>
          {[
            ['Quel est le bonus de bienvenue '+name+' ?',platform.signupBonus>0?'Notre comparateur indique '+euro(platform.signupBonus)+' pour les nouveaux inscrits éligibles via le lien de parrainage. Le montant et les conditions de l’offre peuvent évoluer.':'Vérifiez l’offre de bienvenue proposée lors de votre inscription.'],
            [slug==='capital-koala'?'Quand les remboursements sont-ils versés ?':'Quand peut-on retirer sa cagnotte ?',platform.paymentThreshold>0?'Le seuil enregistré dans notre comparateur est de '+euro(platform.paymentThreshold)+'. Les remboursements doivent être validés et les conditions de versement respectées.':'Consultez les conditions de paiement dans votre compte.'],
            [name+' propose-t-il toujours le meilleur taux ?', 'Non. Les taux diffèrent selon les enseignes et peuvent changer avec les promotions. Comparez plusieurs plateformes avant chaque achat.'],
            ['Peut-on cumuler les offres et les codes promo ?', 'Cela dépend des conditions de chaque offre. Vérifiez les règles du marchand et de la plateforme avant de passer commande.'],
            ...profile.faq
          ].map(([question,answer])=><details key={question} className="bg-white rounded-lg border p-4"><summary className="cursor-pointer font-semibold">{question}</summary><p>{answer}</p></details>)}
        </section>

        <section className="rounded-xl border p-5 sm:p-8 text-center" style={{background:'#eff6ff',borderColor:'#dbeafe'}}>
          <h2 style={{marginTop:0}}>Envie d’essayer {name} ?</h2><p>Consultez le bonus et les conditions de l’offre avant de vous inscrire.</p>
          {action()}<p className="text-sm">Lien de parrainage, sous réserve d’éligibilité.</p>
        </section>
      </div>
    </main>
    <FooterLinks data={footerData}/>
  </>;
}

export const getServerSideProps:GetServerSideProps<Props>=async({params})=>{
  const requested=params?.slug;
  if(typeof requested!=='string'||!Object.prototype.hasOwnProperty.call(profiles,requested))return {notFound:true};
  const slug=requested as ProfileSlug;
  const cashbackers=await prisma.cashbackerV2.findMany({where:{isActive:true},select:{id:true,name:true,logoUrl:true,signupBonus:true,paymentThreshold:true,paymentMethod:true,sponsorshipUrl:true,reviewsUrl:true}});
  const found=cashbackers.find(p=>normalized(p.name)===normalized(profiles[slug].name));
  if(!found)return {notFound:true};
  const positive:Prisma.CashbackOfferV2WhereInput={cashbackerId:found.id,isActive:true,rate:{gt:0},unit:{not:RateUnit.None}};
  const base:Prisma.SellerV2WhereInput={isActive:true,redirectSellerId:null,AND:[{slug:{not:null}},{slug:{not:''}}]};
  const matched:Prisma.SellerV2WhereInput={...base,offers:{some:positive}};
  const [merchantCount,webCount,giftCount,autoCount,sellers]=await Promise.all([
    prisma.sellerV2.count({where:matched}),
    prisma.sellerV2.count({where:{...base,offers:{some:{...positive,type:CashbackOfferTypeV2.WEB}}}}),
    prisma.sellerV2.count({where:{...base,offers:{some:{...positive,type:CashbackOfferTypeV2.GIFT_CARD}}}}),
    prisma.sellerV2.count({where:{...base,offers:{some:{...positive,type:CashbackOfferTypeV2.AUTOMATIC}}}}),
    prisma.sellerV2.findMany({where:matched,orderBy:[{top40:'desc'},{topSeller:'desc'},{name:'asc'},{id:'asc'}],take:36,select:{id:true,name:true,slug:true,offers:{where:positive,select:{type:true,rate:true,unit:true,isRangeRate:true},orderBy:{type:'asc'}}}})
  ]);

  const merchants=sellers.filter(s=>!!s.slug?.trim()).slice(0,12).map(s=>({...s,slug:s.slug!,offers:s.offers.map(o=>withMultiBrandCardBonus(o,found.name,s))}));
  const platform:Platform={logoUrl:found.logoUrl,signupBonus:found.signupBonus,paymentThreshold:found.paymentThreshold,paymentMethod:found.paymentMethod,sponsorshipUrl:safeUrl(found.sponsorshipUrl),reviewsUrl:safeUrl(found.reviewsUrl)};
  return {props:{slug,platform,merchantCount,counts:{WEB:webCount,GIFT_CARD:giftCount,AUTOMATIC:autoCount},merchants}};
};
