import type {GetServerSideProps} from 'next';
import Head from 'next/head';
import Link from 'next/link';
import {getRecentMerchants} from '../lib/recentMerchants';
import type {RecentMerchant} from '../lib/recentMerchants';
import {RecentMerchantGrid} from '../components/business/RecentMerchants';
import {SearchHeader} from '../components/generic/SearchHeader';
import {FooterLinks} from '../components/generic/FooterLinks';
import {footerData} from '../components/_static';

type Props = {merchants: RecentMerchant[]};

export default function NouveauxMarchands({merchants}: Props) {
  return <>
    <Head>
      <title>Nouveaux marchands avec cashback | MeilleursCashback</title>
      <meta name="description" content="Découvrez les derniers marchands référencés sur MeilleursCashback et comparez leurs offres de cashback."/>
      <link rel="canonical" href="https://meilleurscashback.com/nouveaux-marchands"/>
      <meta name="robots" content="noindex,follow"/>
    </Head>
    <SearchHeader/>
    <main style={{background:'#f8fafc',color:'#172554'}}>
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
        <nav aria-label="Fil d’Ariane" className="text-sm"><Link href="/"><a>Accueil</a></Link> / Nouveaux marchands</nav>
        <section>
          <h1 style={{fontSize:'clamp(28px,4vw,40px)',lineHeight:1.15}}>Derniers marchands ajoutés</h1>
          <p>Découvrez jusqu’à 50 des enseignes récemment référencées disposant d’une offre de cashback, puis comparez les offres sur chaque fiche.</p>
          <p className="text-sm" style={{color:'#475569'}}>Ordre de référencement estimé d’après les identifiants des marchands. Les offres et leurs conditions peuvent évoluer.</p>
        </section>
        {merchants.length ? <RecentMerchantGrid merchants={merchants}/> : <div className="bg-white border rounded-xl p-5"><p>Aucun nouveau marchand disponible pour le moment.</p></div>}
        <Link href="/sellers"><a className="inline-block rounded-lg px-4 py-3 font-semibold" style={{background:'#2563eb',color:'#fff',textDecoration:'none'}}>Voir tous les marchands →</a></Link>
      </div>
    </main>
    <FooterLinks data={footerData}/>
  </>;
}

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const merchants = await getRecentMerchants(50);
  return {props:{merchants}};
};
