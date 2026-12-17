import Link from 'next/link';
import type {RecentMerchant} from '../../lib/recentMerchants';

export function RecentMerchantGrid({merchants}: {merchants: RecentMerchant[]}) {
  return <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
    {merchants.map(m => <Link key={m.id} href={'/seller/meilleur-cashback-' + encodeURIComponent(m.slug)}>
      <a className="bg-white border rounded-xl p-3 sm:p-4 text-center flex flex-col gap-2 hover:border-blue-500 hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
        style={{color:'#172554', textDecoration:'none', minWidth:0}}>
        {m.logoUrl ? <img src={m.logoUrl} alt="" loading="lazy" decoding="async" style={{height:44,width:'100%',objectFit:'contain'}}/> :
          <span aria-hidden="true" className="flex items-center justify-center rounded-lg bg-blue-50 font-semibold" style={{height:44,color:'#1d4ed8',fontSize:20}}>{m.name.trim().slice(0,2).toUpperCase()}</span>}
        <strong className="break-words">{m.name}</strong>
        <div className="mt-auto text-sm font-semibold" style={{color:'#15803d'}}>
          {m.webPercent !== null && <div>Jusqu’à {m.webPercent.toLocaleString('fr-FR')} %</div>}
          {m.webEuro !== null && <div>Jusqu’à {m.webEuro.toLocaleString('fr-FR')} €</div>}
          {m.webPercent === null && m.webEuro === null
            ? <div>Voir les offres de cashback</div>
            : <span className="font-normal text-xs">Cashback en ligne</span>}
        </div>
      </a>
    </Link>)}
  </div>;
}

export function RecentMerchantsSection({merchants}: {merchants: RecentMerchant[]}) {
  if (!merchants.length) return null;
  return <section aria-labelledby="recent-merchants-heading">
    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
      <h2 id="recent-merchants-heading" style={{margin:0}}>Derniers marchands ajoutés</h2>
      <Link href="/nouveaux-marchands"><a className="font-semibold" style={{color:'#1d4ed8'}}>Voir tous les nouveaux marchands →</a></Link>
    </div>
    <RecentMerchantGrid merchants={merchants}/>
  </section>;
}
