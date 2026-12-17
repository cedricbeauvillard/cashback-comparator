const siteUrl = process.env.NEXT_PUBLIC_DOMAIN_URL;

module.exports = {
  siteUrl,
  exclude: ['/404', '/preview-accueil', '/preview-cashbackers', '/nouveaux-marchands'],
  generateRobotsTxt: true,
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        disallow: ['/404'],
      },
      {userAgent: '*', allow: '/'},
    ],
    additionalSitemaps: [`${siteUrl}server-sitemap.xml`],
  },
};
