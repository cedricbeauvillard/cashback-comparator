import {getServerSideSitemap} from 'next-sitemap';
import {GetServerSideProps} from 'next';
import {prisma} from '../../lib/prisma';

export const getServerSideProps: GetServerSideProps = async (ctx) => {
  const sellers = await prisma.sellerV2.findMany({
    where: {isActive: true, redirectSellerId: null, slug: {not: null}},
    select: {slug: true},
    orderBy: {id: 'asc'},
  });

  const slugs = Array.from(new Set(sellers.map(({slug}) => slug?.trim() || '').filter(Boolean)));
  const base = process.env.NEXT_PUBLIC_DOMAIN_URL;
  if (!base) throw new Error('Missing NEXT_PUBLIC_DOMAIN_URL');

  const fields = slugs.map((slug) => ({
    loc: new URL('/seller/meilleur-cashback-' + encodeURIComponent(slug), base).href,
  }));

  // Only approved, active platform profiles are included. Preview and category routes stay excluded.
  const profileSlugs: Record<string, string> = {
    igraal: 'igraal',
    ebuyclub: 'ebuyclub',
    poulpeo: 'poulpeo',
    widilo: 'widilo',
    joko: 'joko',
    capitalkoala: 'capital-koala',
  };
  const platforms = await prisma.cashbackerV2.findMany({
    where: {isActive: true},
    select: {name: true},
  });
  const activeProfileSlugs = new Set<string>();
  for (const {name} of platforms) {
    const key = name.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (Object.prototype.hasOwnProperty.call(profileSlugs, key)) {
      activeProfileSlugs.add(profileSlugs[key]);
    }
  }
  for (const slug of Array.from(activeProfileSlugs).sort()) {
    fields.push({loc: new URL('/cashbackers/' + slug, base).href});
  }
  if (fields.length > 50000) throw new Error('Sitemap requires partitioning');

  return getServerSideSitemap(ctx, fields);
};

export default function Sitemap() {}
