import {GetServerSideProps} from 'next';
import {useState} from 'react';
import Head from 'next/head';
import Link from 'next/link';
import {RateUnit} from '@prisma/client';
import {prisma} from '../../lib/prisma';
import {SearchHeader} from '../../components/generic/SearchHeader';
import {FooterLinks} from '../../components/generic/FooterLinks';
import {footerData} from '../../components/_static';

type CategoryLink = {name:string;slug:string|null};
type Merchant = {id:number;name:string;slug:string;popular:boolean;offers:{type:string;rate:number;unit:string;isRangeRate:boolean}[]};
type Props = {category:CategoryLink & {description:string|null;seoTitle:string|null;seoDescription:string|null};parent:CategoryLink|null;children:CategoryLink[];related:CategoryLink[];merchants:Merchant[]};
const categoryUrl = (slug:string) => '/categorie/'+encodeURIComponent(slug);
const labels:Record<string,string> = {WEB:'En ligne',GIFT_CARD:"Bon d’achat",AUTOMATIC:'Automatique'};

export default function CategoryPage({category,parent,children,related,merchants}:Props){
  const title=category.seoTitle || 'Cashback '+category.name+' : comparez les offres';
  const description=category.seoDescription || 'Comparez les offres de cashback des marchands de la catégorie '+category.name+'.';
  const [query,setQuery]=useState('');
  const normalize=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const filtered=merchants.filter(m=>normalize(m.name).includes(normalize(query.trim())));
  const popular=merchants.filter(m=>m.popular).slice(0,6);
  const base='https://meilleurscashback.com';
  const merchantUrl=(slug:string)=>'/seller/meilleur-cashback-'+encodeURIComponent(slug);
  const crumbs=[{name:'Accueil',url:base},...(parent?.slug?[{name:parent.name,url:base+categoryUrl(parent.slug)}]:[]),{name:category.name,url:base+categoryUrl(category.slug!)}];
  const structured={'@context':'https://schema.org','@graph':[
    {'@type':'BreadcrumbList',itemListElement:crumbs.map((c,i)=>({'@type':'ListItem',position:i+1,name:c.name,item:c.url}))},
    {'@type':'ItemList',itemListElement:merchants.map((m,i)=>({'@type':'ListItem',position:i+1,name:m.name,url:base+merchantUrl(m.slug)}))}
  ]};
  return <>
    <Head><title>{title}</title><meta name="description" content={description}/><meta name="robots" content="noindex,follow"/><link rel="canonical" href={'https://meilleurscashback.com'+categoryUrl(category.slug!)}/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/></Head>
    <SearchHeader/>
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <nav aria-label="Fil d’Ariane"><Link href="/"><a>Accueil</a></Link>{parent?.slug&&<> / <Link href={categoryUrl(parent.slug)}><a>{parent.name}</a></Link></>} / {category.name}</nav>
      <h1 className="text-3xl font-bold">Cashback : {category.name}</h1>
      <p className="whitespace-pre-line">{category.description || description}</p>
      {children.length>0&&<section><h2 className="text-xl font-bold">Sous-catégories</h2><div className="flex flex-wrap gap-3">{children.map(c=>c.slug&&<Link key={c.slug} href={categoryUrl(c.slug)}><a className="border rounded-lg px-4 py-3 hover:bg-gray-50">{c.name}</a></Link>)}</div></section>}
      {popular.length>0&&<section><h2 className="text-xl font-bold mb-3">Marchands populaires</h2><div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{popular.map(m=><Link key={m.id} href={merchantUrl(m.slug)}><a className="border rounded-lg p-4 hover:bg-gray-50"><strong>{m.name}</strong><p className="text-sm text-blue-700">Comparer les offres</p></a></Link>)}</div></section>}
      <section><h2 className="text-xl font-bold">Marchands avec cashback ({merchants.length})</h2>
      <label htmlFor="merchant-search" className="block mt-3 mb-1">Rechercher une boutique</label>
      <input id="merchant-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nom du marchand" className="border rounded-lg p-3 w-full sm:max-w-md mb-4"/>
      {merchants.length>0&&filtered.length===0&&<p>Aucun marchand ne correspond à votre recherche.</p>}
      {!merchants.length&&<p>Aucune offre positive recensée actuellement dans cette catégorie.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(m=><article key={m.id} className="border rounded bg-white p-4">
        <h3 className="font-bold"><Link href={'/seller/meilleur-cashback-'+encodeURIComponent(m.slug)}><a>{m.name}</a></Link></h3>
        {m.offers.map(o=><p key={o.type+'-'+o.unit}>{labels[o.type]||o.type} : {o.isRangeRate?'Jusqu’à ':''}{o.rate.toLocaleString('fr-FR')} {o.unit===RateUnit.Percent?'%':'€'}</p>)}
        <Link href={'/seller/meilleur-cashback-'+encodeURIComponent(m.slug)}><a className="text-blue-700">Comparer les offres</a></Link>
      </article>)}</div></section>
      <section><h2 className="text-xl font-bold">Questions fréquentes</h2><details><summary>Comment obtenir du cashback dans cette catégorie ?</summary><p>Choisissez un marchand, comparez les plateformes et vérifiez les conditions avant votre achat.</p></details><details><summary>Les offres sont-elles cumulables ?</summary><p>Cela dépend des conditions de chaque plateforme. Les différents types de cashback ne sont pas automatiquement cumulables.</p></details></section>
      {related.length>0&&<section><h2 className="text-xl font-bold mb-3">Découvrez également</h2><div className="flex flex-wrap gap-3">{related.map(c=>c.slug&&<Link key={c.slug} href={categoryUrl(c.slug)}><a className="border rounded-lg px-4 py-3 hover:bg-gray-50">{c.name}</a></Link>)}</div></section>}
    </main><FooterLinks data={footerData}/>
  </>;
}

export const getServerSideProps:GetServerSideProps<Props>=async({params})=>{
  const slug=params?.slug;
  if(typeof slug!=='string')return {notFound:true};
  const category=await prisma.categoryV2.findFirst({where:{slug,isActive:true,code:{not:null}},select:{id:true,parentId:true,name:true,slug:true,description:true,seoTitle:true,seoDescription:true,parent:{select:{name:true,slug:true,isActive:true}},children:{where:{isActive:true,code:{not:null}},select:{id:true,name:true,slug:true},orderBy:{sortOrder:'asc'}}}});
  if(!category)return {notFound:true};
  const positive={isActive:true,rate:{gt:0},unit:{not:RateUnit.None},cashbacker:{isActive:true}};
  const sellers=await prisma.sellerV2.findMany({where:{isActive:true,redirectSellerId:null,useV2:true,categories:{some:{categoryId:{in:[category.id,...category.children.map(c=>c.id)]}}},offers:{some:positive}},select:{id:true,name:true,top40:true,topSeller:true,offers:{where:positive,select:{type:true,rate:true,unit:true,isRangeRate:true}}},orderBy:[{top40:'desc'},{topSeller:'desc'},{name:'asc'}]});
  const legacy=await prisma.seller.findMany({where:{id:{in:sellers.map(s=>s.id)}},select:{id:true,slug:true}});
  const slugs=new Map(legacy.map(s=>[s.id,s.slug]));
  const merchants=sellers.filter(s=>!!slugs.get(s.id)).map(s=>{
    const best=new Map<string,Merchant['offers'][number]>();
    for(const o of s.offers){const key=o.type+'-'+o.unit;const previous=best.get(key);if(!previous||o.rate>previous.rate||(o.rate===previous.rate&&!o.isRangeRate))best.set(key,o);}
    return {id:s.id,name:s.name,slug:slugs.get(s.id)!,popular:!!(s.top40||s.topSeller),offers:Array.from(best.values())};
  });
  const related=await prisma.categoryV2.findMany({where:{id:{not:category.id},parentId:category.parentId,isActive:true,code:{not:null},slug:{not:null}},select:{name:true,slug:true},orderBy:{sortOrder:'asc'},take:6});
  return {props:{category:{name:category.name,slug:category.slug,description:category.description,seoTitle:category.seoTitle,seoDescription:category.seoDescription},parent:category.parent?.isActive?{name:category.parent.name,slug:category.parent.slug}:null,children:category.children.map(({name,slug})=>({name,slug})),related,merchants}};
};
