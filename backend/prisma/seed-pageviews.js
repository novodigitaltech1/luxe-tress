const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seed() {
  const now = new Date();
  const pageViews = [];
  const pages = ['/', '/products', '/products/silk-extensions-20', '/products/body-wave-18', '/collections/new-arrivals', '/collections/best-sellers', '/blogs/hair-care-tips', '/about', '/contact', '/cart', '/checkout', '/account', '/products/deep-curly-frontal', '/products/straight-closure', '/products/kinky-clip-ins'];
  const referrers = ['google.com', 'instagram.com', 'facebook.com', 'pinterest.com', 'tiktok.com', null, null, null];
  const devices = ['Desktop', 'Mobile', 'Tablet'];
  const browsers = ['Chrome', 'Safari', 'Firefox', 'Edge'];
  const oses = ['Windows', 'macOS', 'iOS', 'Android'];

  for (let d = 0; d < 90; d++) {
    const day = new Date(now);
    day.setDate(day.getDate() - d);
    const viewsPerDay = 40 + Math.floor(Math.random() * 60);
    for (let v = 0; v < viewsPerDay; v++) {
      const hour = Math.floor(Math.random() * 24);
      const min = Math.floor(Math.random() * 60);
      const ts = new Date(day);
      ts.setHours(hour, min, 0, 0);
      const devIdx = Math.floor(Math.random() * 100) < 55 ? 0 : Math.floor(Math.random() * 100) < 85 ? 1 : 2;
      pageViews.push({
        path: pages[Math.floor(Math.random() * pages.length)],
        referrer: referrers[Math.floor(Math.random() * referrers.length)],
        ip: '192.168.' + Math.floor(Math.random()*255) + '.' + Math.floor(Math.random()*255),
        sessionId: 'sess_' + Math.random().toString(36).substr(2, 9),
        device: devices[devIdx],
        browser: browsers[Math.floor(Math.random() * browsers.length)],
        os: oses[Math.floor(Math.random() * oses.length)],
        createdAt: ts,
      });
    }
  }

  const BATCH = 500;
  for (let i = 0; i < pageViews.length; i += BATCH) {
    await prisma.pageView.createMany({ data: pageViews.slice(i, i + BATCH) });
  }
  console.log('Seeded ' + pageViews.length + ' page views');
  await prisma.$disconnect();
}
seed().catch(e => { console.error(e); process.exit(1); });
