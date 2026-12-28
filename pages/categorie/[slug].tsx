import type {GetServerSideProps} from 'next';
import Head from 'next/head';
import Link from 'next/link';
import {useState} from 'react';
import {RateUnit} from '@prisma/client';
import {prisma} from '../../lib/prisma';
import {SearchHeader} from '../../components/generic/SearchHeader';
import {FooterLinks} from '../../components/generic/FooterLinks';
import {footerData} from '../../components/_static';
import {withMultiBrandCardBonus, cardBonusLabel, CardBonusDisplay} from '../../lib/multiBrandCardBonus';
import {getCategoryEditorial} from '../../lib/categoryEditorial';

type CategoryLink={name:string;slug:string|null};
type Offer={type:string;rate:number;unit:string;isRangeRate:boolean;platform:string} & CardBonusDisplay;
type Merchant={id:number;name:string;slug:string;logoUrl:string|null;offers:Offer[]};
type Props={indexable:boolean;category:CategoryLink & {description:string|null;seoTitle:string|null;seoDescription:string|null};parent:CategoryLink|null;children:CategoryLink[];siblings:CategoryLink[];merchants:Merchant[]};
const categoryUrl=(slug:string)=>'/categorie/'+encodeURIComponent(slug);
const canonicalUrl=(slug:string)=>'https://meilleurscashback.com/categorie/'+encodeURIComponent(slug);
const sellerUrl=(slug:string)=>'/seller/meilleur-cashback-'+encodeURIComponent(slug);
const kinds=['WEB','GIFT_CARD','AUTOMATIC'];
const labels:Record<string,string>={WEB:'Cashback en ligne',GIFT_CARD:'Bons d’achat',AUTOMATIC:'Cashback automatique'};
const normalized=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();

function CategoryLinks({links}:{links:CategoryLink[]}) {
  return <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
    {links.map(c=>c.slug&&<Link key={c.slug} href={categoryUrl(c.slug)}><a className="bg-white rounded-lg border p-4 flex items-center justify-between gap-2 font-semibold hover:border-blue-500" style={{textDecoration:'none',color:'#172554'}}><span>{c.name}</span><span aria-hidden="true" style={{color:'#2563eb'}}>→</span></a></Link>)}
  </div>;
}

function MerchantList({merchants}:{merchants:Merchant[]}) {
  const [query,setQuery]=useState('');
  const [kind,setKind]=useState('ALL');
  const [alphabetical,setAlphabetical]=useState(false);
  const counts=kinds.map(type=>({type,count:merchants.filter(m=>m.offers.some(o=>o.type===type)).length}));
  let filtered=merchants.filter(m=>(!query||normalized(m.name).includes(normalized(query)))&&(kind==='ALL'||m.offers.some(o=>o.type===kind)));
  if(alphabetical)filtered=[...filtered].sort((a,b)=>a.name.localeCompare(b.name,'fr'));
  return <section id="marchands" aria-labelledby="merchant-heading">
    <h2 id="merchant-heading">Marchands avec cashback ({merchants.length.toLocaleString('fr-FR')})</h2>
    {!merchants.length?<div className="bg-white border rounded-xl p-5"><p>Aucune offre positive n’est recensée pour le moment dans cette catégorie de notre comparateur V2.</p><Link href="/sellers"><a style={{color:'#1d4ed8',fontWeight:600}}>Rechercher un marchand dans tout le comparateur →</a></Link></div>:<>
      <div className="bg-white border rounded-xl p-4 sm:p-5 space-y-4 mb-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2"><label htmlFor="merchant-query" className="block font-semibold text-sm mb-1">Rechercher une enseigne</label><input id="merchant-query" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nom du marchand…" className="w-full border rounded-lg px-3 py-2" style={{fontSize:16}}/></div>
          <div><label htmlFor="merchant-order" className="block font-semibold text-sm mb-1">Trier par</label><select id="merchant-order" value={alphabetical?'name':'popular'} onChange={e=>setAlphabetical(e.target.value==='name')} className="w-full border rounded-lg px-3 py-2" style={{fontSize:16}}><option value="popular">Popularité</option><option value="name">Nom (A–Z)</option></select></div>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par type de cashback">
          {[{type:'ALL',label:'Tous',count:merchants.length},...counts.map(c=>({...c,label:labels[c.type]}))].map(({type,label,count})=><button type="button" key={type} onClick={()=>setKind(type)} aria-pressed={kind===type} disabled={count===0} className="rounded-full border px-3 py-2 text-sm font-semibold" style={{background:kind===type?'#2563eb':'white',color:kind===type?'white':count===0?'#64748b':'#1d4ed8',borderColor:kind===type?'#2563eb':'#cbd5e1',cursor:count===0?'not-allowed':'pointer'}}>{label} ({count})</button>)}
        </div>
      </div>
      <p className="text-sm" aria-live="polite" style={{color:'#475569'}}>{filtered.length.toLocaleString('fr-FR')} marchand{filtered.length!==1?'s':''} affiché{filtered.length!==1?'s':''}. Les taux sont les meilleures offres positives recensées par type et unité ; ils peuvent évoluer.</p>
      {!filtered.length&&<p>Aucun marchand ne correspond à ces filtres. <button onClick={()=>{setQuery('');setKind('ALL');}} style={{color:'#1d4ed8',textDecoration:'underline'}}>Réinitialiser les filtres</button></p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map(m=><article key={m.id} className="flex flex-col bg-white border rounded-xl p-4 hover:border-blue-500">
          <Link href={sellerUrl(m.slug)}><a style={{color:'#172554',textDecoration:'none'}} className="flex items-center gap-3 mb-4">
            {m.logoUrl&&<img src={m.logoUrl} alt="" loading="lazy" style={{width:64,height:44,objectFit:'contain'}}/>}
            <h3 style={{fontSize:18,margin:0}}>{m.name}</h3>
          </a></Link>
          <div className="space-y-2 flex-1">
            {m.offers.filter(o=>kind==='ALL'||o.type===kind).map(o=><div key={o.type+'-'+o.unit} className="flex items-start justify-between gap-3 rounded-lg px-3 py-2" style={{background:'#f0fdf4'}}>
              <div><span className="text-sm">{labels[o.type]||o.type}</span><div className="text-xs" style={{color:'#475569'}}>{o.platform}</div></div>
              <div className="text-right"><strong style={{color:'#166534',whiteSpace:'nowrap'}}>{o.isRangeRate?'Jusqu’à ':''}{o.rate.toLocaleString('fr-FR')} {o.unit===RateUnit.Percent?'%':'€'}</strong>{o.cardBonus&&<div className="text-xs" style={{color:'#475569'}}>{cardBonusLabel(o.cardBonus)} (achat préalable)</div>}</div>
            </div>)}
          </div>
          <Link href={sellerUrl(m.slug)}><a className="block rounded-lg px-3 py-2 text-center font-semibold mt-4" style={{background:'#eff6ff',color:'#1d4ed8',textDecoration:'none'}}>Comparer les offres →</a></Link>
        </article>)}
      </div>
    </>}
  </section>;
}

export default function CategoryPage({category,parent,children,siblings,merchants,indexable}:Props) {
  const title=category.seoTitle||'Cashback '+category.name+' : comparez les offres | MeilleursCashback';
  const examples=merchants.slice(0,3).map(m=>m.name).join(', ');
  const fallbackDesc=examples?'Comparez les offres de cashback de la catégorie '+category.name+', notamment '+examples+'. Retrouvez les taux et les plateformes avant vos achats.':'Comparez les offres de cashback des marchands de la catégorie '+category.name+' et découvrez les enseignes de notre comparateur.';
  const editorial=getCategoryEditorial(category.slug);
  const description=category.seoDescription?.trim()||editorial?.intro||fallbackDesc;
  const intro=category.description?.trim()||editorial?.intro||fallbackDesc;
  return <>
    <Head><title>{title}</title><meta name="description" content={description}/><meta name="robots" content={indexable?'index,follow':'noindex,follow'}/><link rel="canonical" href={canonicalUrl(category.slug!)}/><link rel="icon" href="/logo.webp"/><meta property="og:title" content={title}/><meta property="og:description" content={description}/></Head>
    <SearchHeader/>
    <main style={{background:'#f8fafc',color:'#172554'}}>
      <section style={{background:'#eff6ff',padding:'32px 16px'}}><div className="mx-auto max-w-6xl">
        <nav className="text-sm" aria-label="Fil d’Ariane"><Link href="/"><a>Accueil</a></Link>{parent?.slug&&<> / <Link href={categoryUrl(parent.slug)}><a>{parent.name}</a></Link></>} / {category.name}</nav>
        <h1 className="text-3xl sm:text-4xl font-bold" style={{lineHeight:1.15}}>Cashback : {category.name}</h1>
        <p className="whitespace-pre-line" style={{maxWidth:820,fontSize:18}}>{intro}</p>
        <div className="flex flex-wrap items-center gap-3 mt-4"><a href="#marchands" className="rounded-lg px-4 py-3 font-semibold" style={{background:'#2563eb',color:'#fff',textDecoration:'none'}}>Voir les {merchants.length.toLocaleString('fr-FR')} marchands recensés ↓</a><Link href="/cashbackers"><a style={{color:'#1d4ed8',fontWeight:600}}>Comparer les sites de cashback →</a></Link></div>
      </div></section>
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
        {children.length>0&&<section><h2>Explorez les sous-catégories</h2><CategoryLinks links={children}/></section>}
        <MerchantList key={category.slug||category.name} merchants={merchants}/>
        {siblings.length>0&&<section><h2>Autres sous-catégories de {parent?.name}</h2><CategoryLinks links={siblings}/></section>}
        <section className="bg-white border rounded-xl p-5 sm:p-8">
          <h2 style={{marginTop:0}}>Comment économiser sur vos achats dans la catégorie {category.name} ?</h2>
          {editorial && <p style={{lineHeight:1.6}}>{editorial.tip}</p>}
          <ol className="list-decimal pl-5 space-y-2"><li>Choisissez une enseigne de cette catégorie.</li><li>Comparez les offres en ligne, les bons d’achat et le cashback automatique disponibles.</li><li>Vérifiez les conditions de la plateforme avant d’effectuer votre achat.</li></ol>
          <p>Les montants en euros et les taux en pourcentage ne sont pas directement comparables sans connaître le montant de votre achat. Les différents types de cashback ne sont pas automatiquement cumulables.</p>
          <a href="https://sitescashback.com/le-cashback-explique/" target="_blank" rel="noopener noreferrer" style={{color:'#1d4ed8',fontWeight:600}}>Comprendre le cashback et son fonctionnement ↗</a>
        </section>
        <section className="space-y-3"><h2>Questions fréquentes</h2>
          {[
            ...(editorial ? [[editorial.question, editorial.answer]] : []),
            ['Comment trouver le meilleur cashback pour '+category.name+' ?','Recherchez votre marchand dans la liste et consultez sa fiche pour comparer les plateformes et les conditions. Les taux peuvent varier selon les promotions.'],
            ['Les offres de cashback sont-elles cumulables ?','Cela dépend des conditions de chaque plateforme et de chaque enseigne. Vérifiez la compatibilité des offres, notamment lors d’un paiement par bon d’achat.'],
            ['Pourquoi certaines enseignes ne sont-elles pas présentes ?','La sélection affiche les marchands avec une offre positive recensée dans notre comparateur V2 pour cette catégorie. Retrouvez d’autres enseignes dans le comparateur complet.']
          ].map(([question,answer])=><details key={question} className="bg-white border rounded-lg p-4"><summary className="font-semibold cursor-pointer">{question}</summary><p>{answer}</p></details>)}
        </section>
      </div>
    </main><FooterLinks data={footerData}/>
  </>;
}

export const getServerSideProps:GetServerSideProps<Props>=async({params,res})=>{
  const slug=params?.slug;
  if(typeof slug!=='string')return {notFound:true};
  const category=await prisma.categoryV2.findFirst({where:{slug,isActive:true,code:{not:null}},select:{id:true,name:true,slug:true,isIndexable:true,description:true,seoTitle:true,seoDescription:true,parent:{select:{name:true,slug:true,isActive:true,children:{where:{isActive:true,code:{not:null},slug:{not:null}},select:{name:true,slug:true},orderBy:[{sortOrder:'asc'},{name:'asc'}]}}},children:{where:{isActive:true,code:{not:null}},select:{id:true,name:true,slug:true},orderBy:[{sortOrder:'asc'},{name:'asc'}]}}});
  if(!category)return {notFound:true};
  const positive={isActive:true,rate:{gt:0},unit:{not:RateUnit.None},cashbacker:{isActive:true}};
  const sellers=await prisma.sellerV2.findMany({where:{isActive:true,redirectSellerId:null,categories:{some:{categoryId:{in:[category.id,...category.children.map(c=>c.id)]}}},offers:{some:positive}},select:{id:true,name:true,slug:true,logoUrl:true,offers:{where:positive,select:{type:true,rate:true,unit:true,isRangeRate:true,cashbacker:{select:{name:true,rank:true}}}}},orderBy:[{top40:'desc'},{topSeller:'desc'},{name:'asc'}]});

  const merchants=sellers.filter(s=>!!s.slug?.trim()).map(s=>{
    const best=new Map<string,Offer>();
    const ordered=[...s.offers].sort((a,b)=>a.cashbacker.rank-b.cashbacker.rank||a.cashbacker.name.localeCompare(b.cashbacker.name,'fr'));
    for(const raw of ordered){const o=withMultiBrandCardBonus(raw,raw.cashbacker.name,s);const key=o.type+'-'+o.unit;const previous=best.get(key);if(!previous||o.rate>previous.rate||(o.rate===previous.rate&&!o.isRangeRate&&previous.isRangeRate))best.set(key,{type:o.type,rate:o.rate,baseRate:o.baseRate,cardBonus:o.cardBonus,unit:o.unit,isRangeRate:o.isRangeRate,platform:o.cashbacker.name});}
    return {id:s.id,name:s.name,logoUrl:s.logoUrl,slug:s.slug!,offers:Array.from(best.values()).sort((a,b)=>kinds.indexOf(a.type)-kinds.indexOf(b.type)||a.unit.localeCompare(b.unit))};
  });
  const indexable=category.isIndexable&&merchants.length>=3;
  if(!indexable)res.setHeader('X-Robots-Tag','noindex, follow');
  return {props:{indexable,category:{name:category.name,slug:category.slug,description:category.description,seoTitle:category.seoTitle,seoDescription:category.seoDescription},parent:category.parent?.isActive?{name:category.parent.name,slug:category.parent.slug}:null,children:category.children.map(({name,slug})=>({name,slug})),siblings:category.parent?.isActive?category.parent.children.filter(c=>c.slug!==category.slug):[],merchants}};
};
