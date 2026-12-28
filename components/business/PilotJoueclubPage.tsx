import {Card, createStyles} from '@mantine/core';
import Head from 'next/head';
import {VFC, useState} from 'react';
import {SearchHeader} from '../generic/SearchHeader';
import {FooterLinks} from '../generic/FooterLinks';
import {footerData} from '../_static';
import {withMultiBrandCardBonus, cardBonusLabel, cardBonusCondition, CardBonusDisplay} from '../../lib/multiBrandCardBonus';

export type PilotOffer = {
  id: number;
  type: 'WEB' | 'GIFT_CARD' | 'AUTOMATIC';
  rate: number;
  unit: 'EURO' | 'PERCENT' | 'NONE';
  isRangeRate: boolean;
  description: string | null;
  lastCheckedAt?: string | null;
  cashbacker: {
    id: number; name: string; logoUrl: string; rank: number;
    score: number; signupBonus: number; sponsorshipUrl: string; reviewsUrl: string;
  };
};

type DisplayOffer = PilotOffer & CardBonusDisplay;

export type MerchantCategoryLink = {name: string; slug: string; parent: {name: string; slug: string} | null};

const categoryPath = (slug: string) => '/categorie/' + encodeURIComponent(slug);
const cashbackerProfile = (name: string) => {
  const key = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const slugs: Record<string, string> = {igraal: 'igraal', ebuyclub: 'ebuyclub', poulpeo: 'poulpeo', widilo: 'widilo', joko: 'joko', capitalkoala: 'capital-koala'};
  return Object.prototype.hasOwnProperty.call(slugs, key) ? '/cashbackers/' + slugs[key] : undefined;
};

type Props = {merchantCategories?: MerchantCategoryLink[]; name: string; slug: string; merchantDescription?: string | null; merchantLogoUrl?: string | null; offers: PilotOffer[]; platforms?: PilotOffer['cashbacker'][]; relatedMerchants?: {name: string; slug: string}[]};
const useStyles = createStyles((theme) => ({
  content: {maxWidth: 1180, width: '100%', margin: '1rem', padding: '1.5rem', borderRadius: 16,
    [theme.fn.smallerThan('sm')]: {padding: '1rem', margin: '0.5rem'}},
  columns: {display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 16,
    [theme.fn.smallerThan('sm')]: {gridTemplateColumns: '1fr'}},
}));
const formatRate = (offer: PilotOffer) =>
  `${offer.isRangeRate ? 'Jusqu’à ' : ''}${offer.rate.toLocaleString('fr-FR')} ${offer.unit === 'PERCENT' ? '%' : '€'}`;

const Logo: VFC<{url?: string | null; name: string; size?: number; wide?: boolean}> = ({url, name, size = 42, wide = false}) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const valid = url && (/^https?:\/\//i.test(url) || /^\/(?!\/)/.test(url)) && failedUrl !== url;
  return <span style={{display:'inline-flex', flexShrink:0, width:wide ? 92 : size, height:wide ? 54 : size, alignItems:'center', justifyContent:'center', background:'#fff', border:wide ? 'none' : '1px solid #e2e8f0', borderRadius:wide ? 0 : 8, overflow:'hidden'}}>
    {valid ? <img src={url!} alt="" width={wide ? 92 : size-8} height={wide ? 54 : size-8} style={{objectFit:'contain'}} onError={() => setFailedUrl(url!)} /> : <span aria-hidden="true" style={{fontWeight:700,color:'#475569'}}>{name.slice(0,2).toUpperCase()}</span>}
  </span>;
};

const PilotJoueclubPage: VFC<Props> = ({name, slug, merchantDescription, merchantLogoUrl, offers, platforms = [], relatedMerchants = [], merchantCategories = []}) => {
  const mainCategory = merchantCategories[0];
  const otherCategories = merchantCategories.slice(1).filter(c => c.slug !== mainCategory?.parent?.slug);
  const {classes} = useStyles();
  const active = offers.filter((o) => o.rate > 0 && o.unit !== 'NONE')
    .map(o => withMultiBrandCardBonus(o, o.cashbacker.name, {name, slug}));
  const smyths = slug.toLowerCase() === 'smyths-toys';
  const noOffer = active.length === 0;
  const groups: Array<{type: PilotOffer['type']; title: string; explanation: string}> = [
    {type: 'WEB', title: 'Cashback sur les achats en ligne', explanation: 'Activez le cashback sur la plateforme avant de commander.'},
    {type: 'GIFT_CARD', title: 'Cashback sur les bons d’achat', explanation: 'Vérifiez les conditions d’utilisation du bon avant de l’acheter.'},
    {type: 'AUTOMATIC', title: 'Cashback automatique', explanation: 'Vérifiez les modalités d’activation et les conditions propres à la plateforme.'},
  ];
  const byType = (type: PilotOffer['type']) => active.filter((o) => o.type === type)
    .sort((a, b) => a.unit === b.unit ? b.rate - a.rate || a.cashbacker.rank - b.cashbacker.rank : a.unit === 'PERCENT' ? -1 : 1);
  const web = byType('WEB');
  const gifts = byType('GIFT_CARD');
  const automatic = byType('AUTOMATIC');
  const describeBest = (items: DisplayOffer[]) => {
    if (!items.length) return 'Aucune offre positive de ce type n’est actuellement référencée dans notre comparateur.';
    return (['PERCENT', 'EURO'] as const).map(unit => {
      const matching = items.filter(o => o.unit === unit);
      if (!matching.length) return '';
      const best = matching[0].rate;
      return matching.filter(o => o.rate === best).map(o => formatRate(o) + ' chez ' + o.cashbacker.name + (o.cardBonus ? ' (' + cardBonusLabel(o.cardBonus) + ')' : '')).join(' ; ');
    }).filter(Boolean).join(' ; ') + '. Les conditions peuvent varier selon les achats et les clients.';
  };
  const bonusPlatforms = Array.from(new Map(active.filter(o => o.cashbacker.signupBonus > 0).map(o => [o.cashbacker.id, o.cashbacker] as const)).values()).sort((a,b) => b.signupBonus - a.signupBonus || a.rank - b.rank);
  const platformCount = new Set(active.map(o => o.cashbacker.id)).size;
  const titleOffer = web[0] || gifts[0] || automatic[0];
  const seoTitle = titleOffer ? `${name} : ${formatRate(titleOffer)} de cashback${titleOffer.cardBonus ? ' via ' + titleOffer.cardBonus : ''}` : `${name} : cashback et alternatives`;
  const channels = [web.length > 0 ? 'sur vos achats en ligne' : '', gifts.length > 0 ? 'via des bons d’achat' : '', automatic.length > 0 ? 'via le cashback automatique' : ''].filter(Boolean);
  const channelText = channels.length > 1 ? channels.slice(0,-1).join(', ') + ' ou ' + channels[channels.length-1] : channels[0];
  const seoDescription = noOffer ? `Aucun cashback ${name} référencé actuellement. Découvrez les alternatives pour économiser sur vos achats.` :
    `${platformCount} plateforme${platformCount > 1 ? 's proposent' : ' propose'} du cashback chez ${name} ${channelText}. Comparez les offres et économisez.`;
  const canonical = `https://meilleurscashback.com/seller/meilleur-cashback-${encodeURIComponent(slug)}`;
  const renderTopOfferBadges = (offer: PilotOffer) => (
    <div style={{marginTop: 10}}>
      <div style={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8}}>
        {offer.cashbacker.signupBonus > 0 && <span style={{display: 'inline-block', padding: '8px 12px', borderRadius: 9, background: '#fff7ed', border: '1px solid #fdba74', color: '#9a3412', fontSize: 13, fontWeight: 800}}>+ {offer.cashbacker.signupBonus} € de bienvenue*</span>}
        <a href={offer.cashbacker.sponsorshipUrl} target="_blank" rel="noopener noreferrer sponsored" style={{color: '#1d4ed8', fontWeight: 700}}>Profiter de l’offre</a>
      </div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 9}}>
        <a href="https://sitescashback.com/classement-des-meilleurs-sites-de-cashback/" target="_blank" rel="noopener noreferrer" style={{display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 9px', borderRadius: 7, background: '#dbeafe', color: '#1e40af', fontSize: 13, fontWeight: 800}}>🏅 N° {offer.cashbacker.rank} au classement</a>
        <span style={{display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 9px', borderRadius: 7, background: '#fffbeb', color: '#92400e', fontSize: 13, fontWeight: 800}}>★ {offer.cashbacker.score}/5</span>
      </div>
    </div>
  );
  const renderOffer = (o: DisplayOffer) => (
    <div key={o.id} style={{border: '1px solid #e2e8f0', borderRadius: 14, padding: 18, marginTop: 12, background: '#fff'}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16}}>
        <div style={{display:"flex",alignItems:"center",gap:16,maxWidth:"100%"}}>
          <Logo url={o.cashbacker.logoUrl} name={o.cashbacker.name} wide/>
          <div style={{minWidth:0}}><strong style={{fontSize: 18}}>{o.cashbacker.name}</strong>
          {o.cashbacker.signupBonus > 0 && <div style={{display: 'inline-block', marginTop: 7, padding: '6px 10px', borderRadius: 8, background: '#fff7ed', border: '1px solid #fed7aa', color: '#9a3412', fontSize: 13, fontWeight: 800}}>+ {o.cashbacker.signupBonus} € de bienvenue*</div>}
          <div style={{display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 9}}>
            <a href="https://sitescashback.com/classement-des-meilleurs-sites-de-cashback/" target="_blank" rel="noopener noreferrer" style={{display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 9px', borderRadius: 7, background: '#eff6ff', color: '#1e40af', fontSize: 13, fontWeight: 800}}>🏅 N° {o.cashbacker.rank} au classement</a>
            <span style={{display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 9px', borderRadius: 7, background: '#fffbeb', color: '#92400e', fontSize: 13, fontWeight: 800}}>★ {o.cashbacker.score}/5</span>
          </div>
        </div>
        </div>
        <div><strong style={{fontSize: 27, color: '#0f766e'}}>{formatRate(o)}</strong>
          {o.cardBonus && <div style={{fontSize: 13, color:'#475569'}}>{cardBonusLabel(o.cardBonus)} (taux direct : {o.baseRate.toLocaleString('fr-FR')} %)</div>}
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
          <a href={o.cashbacker.sponsorshipUrl} target="_blank" rel="noopener noreferrer sponsored"
            style={{background: '#2563eb', color: '#fff', padding: '11px 15px', borderRadius: 9, textAlign: 'center', textDecoration: 'none', fontWeight: 700}}>Profiter du cashback</a>
          {cashbackerProfile(o.cashbacker.name) && <a href={cashbackerProfile(o.cashbacker.name)} style={{textAlign: 'center'}}>Fiche {o.cashbacker.name}</a>}
          <a href={o.cashbacker.reviewsUrl} target="_blank" rel="noopener noreferrer" style={{textAlign: 'center'}}>Lire notre avis détaillé</a>
        </div>
      </div>
      {o.cardBonus && <p style={{fontSize: 13, color: '#475569', marginBottom: 0}}>{cardBonusCondition(o.cardBonus)} {o.cardBonus === 'eBuyCard' && <a href="https://sitescashback.com/ebuycard-double-cashback-fonctionnement/" target="_blank" rel="noopener noreferrer">Comment utiliser l’eBuyCard ?</a>}</p>}
      {o.description && <p style={{fontSize: 13, color: '#475569', marginBottom: 0, whiteSpace: 'pre-line'}}>Conditions indiquées : {o.description}</p>}
      {o.lastCheckedAt && <p style={{fontSize:12,color:'#64748b',marginTop:8,marginBottom:0}}>Taux vérifié le {new Date(o.lastCheckedAt).toLocaleDateString('fr-FR', {timeZone:'Europe/Paris',day:'numeric',month:'long',year:'numeric'})}</p>}
    </div>
  );
  return <div>
    <Head>
      <title>{seoTitle}</title>
      <meta name="description" content={seoDescription} />
      <link rel="canonical" href={canonical} />
      <meta property="og:title" content={seoTitle} />
      <meta property="og:description" content={seoDescription} />
      <meta property="og:url" content={canonical} />
    </Head>
    <main>
      <SearchHeader />
      <div style={{display: 'flex', justifyContent: 'center'}}>
        <Card withBorder className={classes.content}>
          <nav aria-label="Fil d’Ariane" style={{color: '#64748b', fontSize: 13, margin: '1em 0', lineHeight: 1.7}}>
            <a href="/">Accueil</a>
            {mainCategory?.parent && <> / <a href={categoryPath(mainCategory.parent.slug)}>{mainCategory.parent.name}</a></>}
            {mainCategory && <> / <a href={categoryPath(mainCategory.slug)}>{mainCategory.name}</a></>}
            {' / '}<span aria-current="page">{name}</span>
          </nav>
          <div style={{display:"flex",alignItems:"center",gap:14}}><Logo url={merchantLogoUrl} name={name} size={72}/><h1 style={{fontSize: 'clamp(1.7rem, 3vw, 2.5rem)', marginTop: 8}}>Cashback {name} : comparez les offres</h1></div>
          <p>{noOffer ? `Aucune offre de cashback positive n’est actuellement référencée chez ${name} parmi les plateformes comparées.` : `Comparez les offres de cashback chez ${name}. Les taux sont indicatifs et soumis aux conditions des plateformes.`}</p>
          {otherCategories.length > 0 && <div style={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 13}}>
            <span style={{color: '#475569'}}>Autres catégories :</span>
            {otherCategories.map(c => <a key={c.slug} href={categoryPath(c.slug)} style={{background: '#eff6ff', borderRadius: 8, padding: '4px 9px', color: '#1d4ed8'}}>{c.name}</a>)}
          </div>}
          {smyths && noOffer && <section style={{background: '#f0fdf4', borderRadius: 14, padding: 20, marginTop: 20}}><h2>Où acheter vos jouets avec du cashback ?</h2><p>Comparez les offres disponibles chez ces enseignes alternatives avant votre achat.</p><div className={classes.columns}><a href="/seller/meilleur-cashback-king-jouet" style={{fontWeight: 700, color: '#1d4ed8'}}>Comparer le cashback King Jouet →</a><a href="/seller/meilleur-cashback-jou%C3%A9club" style={{fontWeight: 700, color: '#1d4ed8'}}>Comparer le cashback JouéClub →</a></div></section>}
          {!noOffer && <div className={classes.columns} style={{margin: '22px 0', ...(automatic.length ? {gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))'} : {})}}>
            <div style={{background: '#eff6ff', borderRadius: 14, padding: 20}}>
              <strong>Meilleur cashback web affiché</strong>
              <div style={{fontSize: 30, fontWeight: 800, marginTop: 10}}>{web[0] ? formatRate(web[0]) : 'Aucune offre'}</div>
              {web.length ? web.filter((o) => o.rate === web[0].rate && o.unit === web[0].unit).map((o) => (
                <div key={o.id} style={{marginTop: 12}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%",maxWidth:360,gap:12}}><strong>Sur {o.cashbacker.name}</strong><Logo url={o.cashbacker.logoUrl} name={o.cashbacker.name} size={64}/></div>
                  {renderTopOfferBadges(o)}
                </div>
              )) : <div>Aucun taux positif renseigné</div>}
            </div>
            <div style={{background: '#f0fdf4', borderRadius: 14, padding: 20}}>
              <strong>Meilleur cashback sur bon d’achat</strong>
              <div style={{fontSize: 30, fontWeight: 800, marginTop: 10}}>{gifts[0] ? formatRate(gifts[0]) : 'Aucune offre'}</div>
              {gifts[0]?.cardBonus && <div style={{fontSize:13,color:'#475569'}}>{cardBonusLabel(gifts[0].cardBonus)} (avec achat préalable de la carte)</div>}
              {gifts[0] ? <div style={{marginTop: 12}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%",maxWidth:360,gap:12}}><strong>Sur {gifts[0].cashbacker.name}</strong><Logo url={gifts[0].cashbacker.logoUrl} name={gifts[0].cashbacker.name} size={64}/></div>
                {renderTopOfferBadges(gifts[0])}
              </div> : <div>Aucun taux positif renseigné</div>}
            </div>
            {automatic.length > 0 && <div style={{background: '#f5f3ff', borderRadius: 14, padding: 20}}>
              <strong>Meilleur cashback automatique</strong>
              <div style={{fontSize: 30, fontWeight: 800, marginTop: 10}}>{formatRate(automatic[0])}</div>
              {automatic.filter((o) => o.rate === automatic[0].rate && o.unit === automatic[0].unit).map((o) => (
                <div key={o.id} style={{marginTop: 12}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%",maxWidth:360,gap:12}}><strong>Sur {o.cashbacker.name}</strong><Logo url={o.cashbacker.logoUrl} name={o.cashbacker.name} size={64}/></div>
                  {renderTopOfferBadges(o)}
                </div>
              ))}
            </div>}
          </div>
          }
          {gifts.length > 0 && <aside style={{background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:12,padding:16,marginTop:16}}>
            <strong>Comment économiser avec les bons d’achat {name} ?</strong>
            <p>Achetez un bon d’achat via une plateforme de cashback, puis utilisez-le pour régler vos achats selon ses conditions. Vérifiez sa validité en ligne ou en magasin et les possibilités de cumul.</p>
            <a href="https://sitescashback.com/acheter-des-bons-dachat-en-reduction-le-bon-plan-ebuyclub/" target="_blank" rel="noopener noreferrer" style={{color:'#1d4ed8',fontWeight:700}}>Comprendre le cashback sur les bons d’achat →</a>
          </aside>}
          {automatic.length > 0 && <aside style={{background:'#f5f3ff',border:'1px solid #ddd6fe',borderRadius:12,padding:16,marginTop:16}}>
            <strong>Comment fonctionne le cashback automatique chez {name} ?</strong>
            <p>Selon la plateforme, associez votre carte bancaire ou activez l’offre avant de payer. Le remboursement peut ensuite être détecté automatiquement pour les transactions éligibles. Vérifiez les conditions et les magasins participants.</p>
          </aside>}
          {groups.map((group) => {
            const items = byType(group.type);
            if (!items.length) return null;
            return <section key={group.type} style={{marginTop: 30}}>
              <h2 style={{fontSize: 23}}>{group.title}</h2>
              <p style={{color: '#475569'}}>{group.explanation}</p>
              {items.map(renderOffer)}
            </section>;
          })}
          {smyths && noOffer && <section style={{marginTop: 30}}><h2>Classement des plateformes de cashback</h2><p>Aucune offre Smyths Toys référencée actuellement. Les bonus ci-dessous concernent les inscriptions éligibles, pas un achat chez Smyths Toys.</p>{platforms.map(p => <div key={p.id} style={{border: '1px solid #e2e8f0', borderRadius: 12, padding: 14, marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center'}}><strong>{p.name}</strong><a href="https://sitescashback.com/classement-des-meilleurs-sites-de-cashback/" target="_blank" rel="noopener noreferrer">N° {p.rank} au classement</a><span>★ {p.score}/5</span>{p.signupBonus > 0 && <span>+ {p.signupBonus} € de bienvenue*</span>}<span>Aucun cashback référencé</span>{cashbackerProfile(p.name) && <a href={cashbackerProfile(p.name)}>Fiche {p.name}</a>}<a href={p.reviewsUrl} target="_blank" rel="noopener noreferrer">Lire notre avis détaillé</a></div>)}</section>}
          <section style={{marginTop: 36, lineHeight: 1.7}}>
            <h2>Présentation de {name}</h2>
            {merchantDescription?.trim() ? <p style={{whiteSpace:'pre-line'}}>{merchantDescription}</p> : slug.toLowerCase() === 'king-jouet' ? <p>King Jouet est une enseigne spécialisée dans les jeux et jouets pour enfants : jeux de société, jeux de construction, figurines, poupées et jeux éducatifs. Retrouvez les offres référencées pour vos achats et comparez également le <a href="/seller/meilleur-cashback-jou%C3%A9club">cashback JouéClub</a> avant de commander.</p> : smyths ? <p>Smyths Toys est une enseigne spécialisée dans les jeux et jouets pour enfants : jeux de construction, figurines, jeux de société, jeux vidéo et articles de puériculture. Pour économiser sur vos achats, comparez également les offres des autres enseignes de jouets.</p> : slug.normalize('NFC').toLowerCase() === 'jouéclub' ? <p>JouéClub est une enseigne française spécialisée dans les jeux et jouets : jeux de société, jeux de construction, poupées, figurines et jeux éducatifs. Les achats peuvent être effectués en ligne ou en magasin selon les modalités proposées.</p> : <p>Retrouvez et comparez les offres de cashback disponibles chez {name}, selon les plateformes et les conditions indiquées pour chaque offre.</p>}
            <h2>Questions fréquentes sur le cashback {name}</h2>
            <details><summary>Quel est le meilleur cashback {name} en ligne ?</summary><p>{describeBest(web)}</p></details>
            <details><summary>Existe-t-il des bons d’achat {name} avec du cashback ?</summary><p>{describeBest(gifts)} {gifts.some(o => o.cardBonus) && 'Le bonus carte suppose l’achat préalable de la carte multi-enseignes et son utilisation comme moyen de paiement du bon.'} {gifts.length > 0 && 'Vérifiez les conditions d’utilisation du bon avant achat.'}</p></details>
            <details><summary>Existe-t-il du cashback automatique chez {name} ?</summary><p>{describeBest(automatic)}</p></details>
            {web.length > 0 && gifts.length > 0 && <details><summary>Peut-on cumuler cashback web et bon d’achat {name} ?</summary><p>Le cumul dépend des conditions de chaque offre et ne doit pas être considéré comme acquis.</p></details>}
            {!noOffer && <details><summary>Le taux est-il identique pour tous les clients ?</summary><p>Non. Certaines offres distinguent les nouveaux clients des clients existants. Consultez les conditions de chaque plateforme.</p></details>}
            {bonusPlatforms.length > 0 && <details><summary>Quels bonus de bienvenue sont disponibles pour les plateformes proposant du cashback {name} ?</summary><p>{bonusPlatforms.map(p => p.name + ' : ' + p.signupBonus.toLocaleString('fr-FR') + ' €').join(' ; ')}. Ces bonus concernent les inscriptions éligibles et ne sont pas un remboursement supplémentaire garanti sur votre achat.</p></details>}
            {relatedMerchants.length > 0 && <details><summary>Quelles autres enseignes proposent du cashback dans cette catégorie ?</summary><p>{relatedMerchants.map((m,i) => <span key={m.slug}>{i > 0 && ' · '}<a href={`/seller/meilleur-cashback-${encodeURIComponent(m.slug)}`}>{m.name}</a></span>)}</p></details>}
            {smyths && noOffer && <details><summary>Existe-t-il du cashback chez Smyths Toys ?</summary><p>Aucune offre positive n’est actuellement référencée dans notre comparateur. Consultez les fiches King Jouet et JouéClub pour trouver des alternatives.</p></details>}
            <p style={{fontSize: 13, color: '#64748b'}}>* Bonus de bienvenue réservés aux personnes éligibles. Vérifiez les taux, exclusions et conditions avant votre achat. Les offres en euros et en pourcentage ne sont pas directement comparables.</p>
          </section>
          {relatedMerchants.length > 0 && <section style={{marginTop:30}}>
            <h2>Découvrez aussi le cashback chez ces enseignes</h2>
            <div className={classes.columns}>
              {relatedMerchants.map(merchant => <a key={merchant.slug} href={`/seller/meilleur-cashback-${encodeURIComponent(merchant.slug)}`} style={{border:'1px solid #e2e8f0',borderRadius:10,padding:14,color:'#1d4ed8',fontWeight:700}}>Cashback {merchant.name} →</a>)}
            </div>
          </section>}
        </Card>
      </div>
    </main>
    <footer><FooterLinks data={footerData} /></footer>
  </div>;
};
export default PilotJoueclubPage;
