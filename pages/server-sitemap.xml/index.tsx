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
  if (slugs.length > 50000) throw new Error('Seller sitemap requires partitioning');

  const fields = slugs.map((slug) => ({
    loc: new URL('/seller/meilleur-cashback-' + encodeURIComponent(slug), base).href,
  }));

  return getServerSideSitemap(ctx, fields);
};

export default function Sitemap() {}
