import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
}

async function main() {
  console.log('🌱 Starting database seed...\n');

  const superAdminPassword = await hashPassword('SuperAdmin123!');
  const adminPassword = await hashPassword('Admin123!');
  const customerPassword = await hashPassword('Customer123!');

  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@luxetress.com' },
    update: {},
    create: {
      email: 'superadmin@luxetress.com',
      password: superAdminPassword,
      firstName: 'Super',
      lastName: 'Admin',
      role: 'SUPER_ADMIN',
      isActive: true,
      isEmailVerified: true,
    },
  });
  console.log('✅ Super Admin created:', superAdmin.email);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@luxetress.com' },
    update: {},
    create: {
      email: 'admin@luxetress.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      isActive: true,
      isEmailVerified: true,
    },
  });
  console.log('✅ Admin created:', admin.email);

  const manager = await prisma.user.upsert({
    where: { email: 'manager@luxetress.com' },
    update: {},
    create: {
      email: 'manager@luxetress.com',
      password: adminPassword,
      firstName: 'Store',
      lastName: 'Manager',
      role: 'MANAGER',
      isActive: true,
      isEmailVerified: true,
    },
  });
  console.log('✅ Manager created:', manager.email);

  const customer = await prisma.user.upsert({
    where: { email: 'customer@luxetress.com' },
    update: {},
    create: {
      email: 'customer@luxetress.com',
      password: customerPassword,
      firstName: 'John',
      lastName: 'Doe',
      role: 'CUSTOMER',
      isActive: true,
      isEmailVerified: true,
    },
  });
  console.log('✅ Customer created:', customer.email);

  const permissions = [
    { name: 'products.view', module: 'products', action: 'view' },
    { name: 'products.create', module: 'products', action: 'create' },
    { name: 'products.update', module: 'products', action: 'update' },
    { name: 'products.delete', module: 'products', action: 'delete' },
    { name: 'categories.view', module: 'categories', action: 'view' },
    { name: 'categories.create', module: 'categories', action: 'create' },
    { name: 'categories.update', module: 'categories', action: 'update' },
    { name: 'categories.delete', module: 'categories', action: 'delete' },
    { name: 'brands.view', module: 'brands', action: 'view' },
    { name: 'brands.create', module: 'brands', action: 'create' },
    { name: 'brands.update', module: 'brands', action: 'update' },
    { name: 'brands.delete', module: 'brands', action: 'delete' },
    { name: 'orders.view', module: 'orders', action: 'view' },
    { name: 'orders.update', module: 'orders', action: 'update' },
    { name: 'orders.cancel', module: 'orders', action: 'cancel' },
    { name: 'customers.view', module: 'customers', action: 'view' },
    { name: 'customers.update', module: 'customers', action: 'update' },
    { name: 'reviews.view', module: 'reviews', action: 'view' },
    { name: 'reviews.approve', module: 'reviews', action: 'approve' },
    { name: 'reviews.delete', module: 'reviews', action: 'delete' },
    { name: 'coupons.view', module: 'coupons', action: 'view' },
    { name: 'coupons.create', module: 'coupons', action: 'create' },
    { name: 'coupons.update', module: 'coupons', action: 'update' },
    { name: 'coupons.delete', module: 'coupons', action: 'delete' },
    { name: 'blogs.view', module: 'blogs', action: 'view' },
    { name: 'blogs.create', module: 'blogs', action: 'create' },
    { name: 'blogs.update', module: 'blogs', action: 'update' },
    { name: 'blogs.delete', module: 'blogs', action: 'delete' },
    { name: 'settings.view', module: 'settings', action: 'view' },
    { name: 'settings.update', module: 'settings', action: 'update' },
    { name: 'users.view', module: 'users', action: 'view' },
    { name: 'users.create', module: 'users', action: 'create' },
    { name: 'users.update', module: 'users', action: 'update' },
    { name: 'users.delete', module: 'users', action: 'delete' },
    { name: 'roles.view', module: 'roles', action: 'view' },
    { name: 'roles.create', module: 'roles', action: 'create' },
    { name: 'roles.update', module: 'roles', action: 'update' },
    { name: 'roles.delete', module: 'roles', action: 'delete' },
    { name: 'reports.view', module: 'reports', action: 'view' },
    { name: 'analytics.view', module: 'analytics', action: 'view' },
    { name: 'shipping.view', module: 'shipping', action: 'view' },
    { name: 'shipping.update', module: 'shipping', action: 'update' },
    { name: 'taxes.view', module: 'taxes', action: 'view' },
    { name: 'taxes.update', module: 'taxes', action: 'update' },
    { name: 'payment.view', module: 'payment', action: 'view' },
    { name: 'payment.update', module: 'payment', action: 'update' },
    { name: 'media.view', module: 'media', action: 'view' },
    { name: 'media.upload', module: 'media', action: 'upload' },
    { name: 'media.delete', module: 'media', action: 'delete' },
    { name: 'cms.view', module: 'cms', action: 'view' },
    { name: 'cms.create', module: 'cms', action: 'create' },
    { name: 'cms.update', module: 'cms', action: 'update' },
    { name: 'cms.delete', module: 'cms', action: 'delete' },
  ];

  for (const perm of permissions) {
    await prisma.permission.upsert({
      where: { name: perm.name },
      update: {},
      create: perm,
    });
  }
  console.log(`✅ ${permissions.length} permissions created`);

  const adminRole = await prisma.role.upsert({
    where: { name: 'Admin' },
    update: {},
    create: {
      name: 'Admin',
      description: 'Full admin access',
      isSystem: true,
    },
  });

  const managerRole = await prisma.role.upsert({
    where: { name: 'Manager' },
    update: {},
    create: {
      name: 'Manager',
      description: 'Store manager access',
      isSystem: true,
    },
  });

  const editorRole = await prisma.role.upsert({
    where: { name: 'Editor' },
    update: {},
    create: {
      name: 'Editor',
      description: 'Content editor access',
      isSystem: true,
    },
  });
  console.log('✅ Roles created');

  const allPermissions = await prisma.permission.findMany();
  const adminPermissionIds = allPermissions.map((p: any) => p.id);

  await prisma.rolePermission.deleteMany({
    where: { roleId: adminRole.id },
  });
  await prisma.rolePermission.createMany({
    data: adminPermissionIds.map((permissionId: any) => ({
      roleId: adminRole.id,
      permissionId,
    })),
  });

  const managerPermNames = [
    'products.view', 'products.create', 'products.update',
    'categories.view', 'categories.create', 'categories.update',
    'brands.view', 'brands.create', 'brands.update',
    'orders.view', 'orders.update',
    'customers.view',
    'reviews.view', 'reviews.approve',
    'coupons.view', 'coupons.create', 'coupons.update',
    'blogs.view', 'blogs.create', 'blogs.update',
    'media.view', 'media.upload',
    'reports.view', 'analytics.view',
  ];
  const managerPermIds = allPermissions
    .filter((p: any) => managerPermNames.includes(p.name))
    .map((p: any) => p.id);

  await prisma.rolePermission.deleteMany({
    where: { roleId: managerRole.id },
  });
  await prisma.rolePermission.createMany({
    data: managerPermIds.map((permissionId: any) => ({
      roleId: managerRole.id,
      permissionId,
    })),
  });

  const editorPermNames = [
    'blogs.view', 'blogs.create', 'blogs.update', 'blogs.delete',
    'cms.view', 'cms.create', 'cms.update', 'cms.delete',
    'media.view', 'media.upload',
    'reviews.view',
  ];
  const editorPermIds = allPermissions
    .filter((p: any) => editorPermNames.includes(p.name))
    .map((p: any) => p.id);

  await prisma.rolePermission.deleteMany({
    where: { roleId: editorRole.id },
  });
  await prisma.rolePermission.createMany({
    data: editorPermIds.map((permissionId: any) => ({
      roleId: editorRole.id,
      permissionId,
    })),
  });
  console.log('✅ Role permissions assigned');

  const categories = [
    { name: 'Human Hair Wigs', slug: 'human-hair-wigs', description: 'Premium quality human hair wigs' },
    { name: 'Synthetic Wigs', slug: 'synthetic-wigs', description: 'High-quality synthetic fiber wigs' },
    { name: 'Lace Front Wigs', slug: 'lace-front-wigs', description: 'Natural-looking lace front wigs' },
    { name: 'Full Lace Wigs', slug: 'full-lace-wigs', description: 'Versatile full lace cap wigs' },
    { name: 'Bob Wigs', slug: 'bob-wigs', description: 'Classic and trendy bob style wigs' },
    { name: 'Curly Wigs', slug: 'curly-wigs', description: 'Beautiful curly texture wigs' },
    { name: 'Straight Wigs', slug: 'straight-wigs', description: 'Sleek straight style wigs' },
    { name: 'Wavy Wigs', slug: 'wavy-wigs', description: 'Natural wave pattern wigs' },
    { name: 'Color Wigs', slug: 'color-wigs', description: 'Fashion color wigs and highlights' },
    { name: 'Short Wigs', slug: 'short-wigs', description: 'Chic short style wigs' },
    { name: 'Long Wigs', slug: 'long-wigs', description: 'Gorgeous long length wigs' },
    { name: 'Accessories', slug: 'accessories', description: 'Wig care and styling accessories' },
  ];

  const createdCategories = [];
  for (const cat of categories) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    createdCategories.push(created);
  }
  console.log(`✅ ${categories.length} categories created`);

  const brands = [
    { name: 'LuxeTress Original', slug: 'luxetress-original', description: 'Our premium house brand' },
    { name: 'Crown Glory', slug: 'crown-glory', description: 'Luxury wig collection' },
    { name: 'Natural Beauty', slug: 'natural-beauty', description: 'Natural-looking wigs' },
    { name: 'Style Queen', slug: 'style-queen', description: 'Trendy fashion wigs' },
    { name: 'Pure Silk', slug: 'pure-silk', description: 'Silk-straight premium wigs' },
    { name: 'Volume Plus', slug: 'volume-plus', description: 'Maximum volume collection' },
  ];

  const createdBrands = [];
  for (const brand of brands) {
    const created = await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: {},
      create: brand,
    });
    createdBrands.push(created);
  }
  console.log(`✅ ${brands.length} brands created`);

  const catMap: Record<string, string> = {};
  for (const c of createdCategories) catMap[c.slug] = c.id;
  const brandMap: Record<string, string> = {};
  for (const b of createdBrands) brandMap[b.slug] = b.id;

  const products = [
    // ── Human Hair Wigs (4) ──────────────────────────
    {
      name: 'Brazilian Virgin Hair Wig - Natural Straight',
      slug: 'brazilian-virgin-hair-natural-straight',
      sku: 'LT-BVH-NS-001',
      description: 'Premium Brazilian virgin hair wig with natural straight texture. Made from 100% unprocessed human hair for the most natural look and feel.',
      shortDescription: '100% Brazilian virgin hair, natural straight',
      price: 299.99, compareAtPrice: 399.99,
      categoryId: catMap['human-hair-wigs'], brandId: brandMap['luxetress-original'],
      isFeatured: true, isNewArrival: true,
      tags: ['human-hair', 'brazilian', 'straight', 'virgin'],
    },
    {
      name: 'Peruvian Raw Hair Wig - Kinky Straight',
      slug: 'peruvian-raw-hair-kinky-straight',
      sku: 'LT-PRH-KS-001',
      description: 'Raw Peruvian hair in a versatile kinky straight texture. Can be flat-ironed bone straight or worn in its natural state.',
      shortDescription: 'Raw Peruvian hair, kinky straight',
      price: 329.99, compareAtPrice: 429.99,
      categoryId: catMap['human-hair-wigs'], brandId: brandMap['crown-glory'],
      isFeatured: true,
      tags: ['human-hair', 'peruvian', 'kinky-straight'],
    },
    {
      name: 'Malaysian Human Hair Wig - Silky Straight',
      slug: 'malaysian-human-hair-silky-straight',
      sku: 'LT-MHH-SS-001',
      description: 'Luxuriously soft Malaysian hair with a silky straight finish. Lightweight, tangle-free, and holds curls beautifully.',
      shortDescription: 'Malaysian silky straight, lightweight',
      price: 279.99,
      categoryId: catMap['human-hair-wigs'], brandId: brandMap['natural-beauty'],
      tags: ['human-hair', 'malaysian', 'silky'],
    },
    {
      name: 'Indian Remy Hair Wig - Body Wave',
      slug: 'indian-remy-hair-body-wave',
      sku: 'LT-IRH-BW-001',
      description: 'Cuticle-aligned Indian Remy hair with a natural body wave. Lasts 1-2 years with proper care.',
      shortDescription: 'Indian Remy, body wave, long-lasting',
      price: 349.99, compareAtPrice: 449.99,
      categoryId: catMap['human-hair-wigs'], brandId: brandMap['pure-silk'],
      isFeatured: true,
      tags: ['human-hair', 'indian', 'remy', 'body-wave'],
    },

    // ── Synthetic Wigs (4) ───────────────────────────
    {
      name: 'Heat-Resistant Synthetic Wig - Loose Deep',
      slug: 'heat-resistant-synthetic-loose-deep',
      sku: 'LT-HRS-LD-001',
      description: 'Premium heat-resistant synthetic fiber (up to 350°F). Loose deep wave pattern with a natural sheen.',
      shortDescription: 'Heat-resistant synthetic, loose deep',
      price: 59.99, compareAtPrice: 89.99,
      categoryId: catMap['synthetic-wigs'], brandId: brandMap['style-queen'],
      tags: ['synthetic', 'heat-resistant', 'loose-deep'],
    },
    {
      name: 'Jamaican Bounce Synthetic Wig',
      slug: 'jamaican-bounce-synthetic',
      sku: 'LT-JBS-001',
      description: 'Fun and flirty Jamaican bounce curls in premium synthetic fiber. Pre-styled and ready to wear.',
      shortDescription: 'Jamaican bounce curls, pre-styled',
      price: 49.99,
      categoryId: catMap['synthetic-wigs'], brandId: brandMap['style-queen'],
      isNewArrival: true,
      tags: ['synthetic', 'jamaican-bounce', 'curly'],
    },
    {
      name: 'Yaki Straight Synthetic Wig - 18 Inch',
      slug: 'yaki-straight-synthetic-18',
      sku: 'LT-YSS-18-001',
      description: 'Natural yaki texture synthetic wig that mimics relaxed African-American hair. 18 inches of sleek style.',
      shortDescription: 'Yaki straight synthetic, 18 inch',
      price: 44.99,
      categoryId: catMap['synthetic-wigs'], brandId: brandMap['natural-beauty'],
      tags: ['synthetic', 'yaki', 'straight'],
    },
    {
      name: 'Lace Front Synthetic Wig - Deep Wave',
      slug: 'lace-front-synthetic-deep-wave',
      sku: 'LT-LFS-DW-001',
      description: 'Affordable lace front synthetic wig with deep wave pattern. Natural-looking hairline at a fraction of the price.',
      shortDescription: 'Lace front synthetic, deep wave',
      price: 69.99, compareAtPrice: 99.99,
      categoryId: catMap['synthetic-wigs'], brandId: brandMap['volume-plus'],
      isFeatured: true,
      tags: ['synthetic', 'lace-front', 'deep-wave'],
    },

    // ── Lace Front Wigs (4) ──────────────────────────
    {
      name: 'HD Lace Front Wig - Body Wave',
      slug: 'hd-lace-front-body-wave',
      sku: 'LT-HDLF-BW-001',
      description: 'Invisible HD lace front wig with gorgeous body wave pattern. Pre-plucked hairline with baby hairs for an ultra-realistic appearance.',
      shortDescription: 'HD transparent lace, body wave pattern',
      price: 249.99, compareAtPrice: 329.99,
      categoryId: catMap['lace-front-wigs'], brandId: brandMap['crown-glory'],
      isFeatured: true,
      tags: ['lace-front', 'hd-lace', 'body-wave'],
    },
    {
      name: 'Transparent Lace Front Wig - Straight 20"',
      slug: 'transparent-lace-front-straight-20',
      sku: 'LT-TLF-ST-20',
      description: 'Transparent Swiss lace front with silky straight human hair. 20 inches of flawless length.',
      shortDescription: 'Transparent lace, straight 20 inch',
      price: 199.99, compareAtPrice: 269.99,
      categoryId: catMap['lace-front-wigs'], brandId: brandMap['luxetress-original'],
      tags: ['lace-front', 'transparent', 'straight'],
    },
    {
      name: '13x4 Lace Front Wig - Curly 16"',
      slug: '13x4-lace-front-curly-16',
      sku: 'LT-134L-CU-16',
      description: '13x4 ear-to-ear lace front with bouncy curly pattern. Half hand-tied lace for natural parting.',
      shortDescription: '13x4 lace front, bouncy curls',
      price: 219.99,
      categoryId: catMap['lace-front-wigs'], brandId: brandMap['natural-beauty'],
      isNewArrival: true,
      tags: ['lace-front', '13x4', 'curly'],
    },
    {
      name: '13x6 HD Lace Front Wig - Water Wave',
      slug: '13x6-hd-lace-front-water-wave',
      sku: 'LT-136H-WW-001',
      description: 'Extra-deep 13x6 HD lace for deep side parts. Gorgeous water wave texture with pre-bleached knots.',
      shortDescription: '13x6 HD lace, water wave',
      price: 279.99, compareAtPrice: 359.99,
      categoryId: catMap['lace-front-wigs'], brandId: brandMap['crown-glory'],
      isFeatured: true,
      tags: ['lace-front', '13x6', 'hd-lace', 'water-wave'],
    },

    // ── Full Lace Wigs (4) ───────────────────────────
    {
      name: 'Full Lace Wig - Deep Curly',
      slug: 'full-lace-deep-curly',
      sku: 'LT-FLW-DC-001',
      description: 'Full lace construction with deep curly pattern. Allows versatile styling including updos and high ponytails.',
      shortDescription: 'Full lace cap, deep curly texture',
      price: 349.99, compareAtPrice: 449.99,
      categoryId: catMap['full-lace-wigs'], brandId: brandMap['natural-beauty'],
      isFeatured: true,
      tags: ['full-lace', 'deep-curly', 'versatile'],
    },
    {
      name: 'Full Lace Wig - Loose Curly 24"',
      slug: 'full-lace-loose-curly-24',
      sku: 'LT-FLW-LC-24',
      description: 'Full lace cap with romantic loose curls. 24 inches of volume and movement.',
      shortDescription: 'Full lace, loose curly 24 inch',
      price: 369.99,
      categoryId: catMap['full-lace-wigs'], brandId: brandMap['crown-glory'],
      tags: ['full-lace', 'loose-curly', 'long'],
    },
    {
      name: 'Full Lace Wig - Silky Straight 22"',
      slug: 'full-lace-silky-straight-22',
      sku: 'LT-FLW-SS-22',
      description: 'Bone straight full lace wig. Perfect for sleek, polished styles. Can be curled with heat tools.',
      shortDescription: 'Full lace, silky straight 22 inch',
      price: 339.99, compareAtPrice: 429.99,
      categoryId: catMap['full-lace-wigs'], brandId: brandMap['pure-silk'],
      tags: ['full-lace', 'straight', 'silky'],
    },
    {
      name: 'Full Lace Wig - Big Bouncy Curly',
      slug: 'full-lace-big-bouncy-curly',
      sku: 'LT-FLW-BBC-001',
      description: 'Show-stopping big bouncy curls with a full lace cap. Maximum volume and glamour.',
      shortDescription: 'Full lace, big bouncy curls',
      price: 389.99,
      categoryId: catMap['full-lace-wigs'], brandId: brandMap['volume-plus'],
      isNewArrival: true, isFeatured: true,
      tags: ['full-lace', 'bouncy', 'curly', 'volume'],
    },

    // ── Bob Wigs (4) ─────────────────────────────────
    {
      name: 'Classic Bob Wig - Silky Straight',
      slug: 'classic-bob-silky-straight',
      sku: 'LT-CBW-SS-001',
      description: 'Timeless bob cut with silky straight texture. Perfect for everyday wear with minimal maintenance required.',
      shortDescription: 'Classic bob, silky straight texture',
      price: 179.99, compareAtPrice: 229.99,
      categoryId: catMap['bob-wigs'], brandId: brandMap['style-queen'],
      isNewArrival: true,
      tags: ['bob', 'straight', 'everyday'],
    },
    {
      name: 'Curly Bob Wig - Glueless',
      slug: 'curly-bob-glueless',
      sku: 'LT-CB-GL-001',
      description: 'Easy-wear curly bob with glueless elastic band. Ready to wear straight out of the box.',
      shortDescription: 'Curly bob, glueless cap',
      price: 129.99, compareAtPrice: 169.99,
      categoryId: catMap['bob-wigs'], brandId: brandMap['natural-beauty'],
      tags: ['bob', 'curly', 'glueless'],
    },
    {
      name: 'Blunt Cut Bob Wig - Straight 12"',
      slug: 'blunt-cut-bob-straight-12',
      sku: 'LT-BCB-ST-12',
      description: 'Sharp blunt-cut bob at 12 inches. Clean, modern silhouette that frames the face beautifully.',
      shortDescription: 'Blunt cut bob, straight 12 inch',
      price: 159.99,
      categoryId: catMap['bob-wigs'], brandId: brandMap['pure-silk'],
      tags: ['bob', 'blunt', 'straight'],
    },
    {
      name: 'Asymmetrical Bob Wig - Wavy',
      slug: 'asymmetrical-bob-wavy',
      sku: 'LT-ABW-WV-001',
      description: 'Fashion-forward asymmetrical bob with soft waves. Longer in front, shorter in back for an edgy look.',
      shortDescription: 'Asymmetrical bob, wavy texture',
      price: 149.99, compareAtPrice: 199.99,
      categoryId: catMap['bob-wigs'], brandId: brandMap['style-queen'],
      isNewArrival: true,
      tags: ['bob', 'asymmetrical', 'wavy'],
    },

    // ── Curly Wigs (4) ───────────────────────────────
    {
      name: 'Kinky Curly Wig - Natural Texture',
      slug: 'kinky-curly-natural-texture',
      sku: 'LT-KCW-NT-001',
      description: 'Beautiful kinky curly texture that mimics natural 4C hair. Breathable cap construction for all-day comfort.',
      shortDescription: 'Kinky curly, natural 4C texture',
      price: 219.99, compareAtPrice: 279.99,
      categoryId: catMap['curly-wigs'], brandId: brandMap['luxetress-original'],
      isFeatured: true,
      tags: ['curly', 'kinky', 'natural-texture'],
    },
    {
      name: 'Deep Wave Wig - Pre-Plucked 18"',
      slug: 'deep-wave-pre-plucked-18',
      sku: 'LT-DWP-18-001',
      description: 'Stunning deep wave pattern with pre-plucked hairline and bleached knots. Ready to install.',
      shortDescription: 'Deep wave, pre-plucked, 18 inch',
      price: 239.99,
      categoryId: catMap['curly-wigs'], brandId: brandMap['crown-glory'],
      tags: ['curly', 'deep-wave', 'pre-plucked'],
    },
    {
      name: 'Water Wave Wig - Glueless',
      slug: 'water-wave-glueless',
      sku: 'LT-WWG-GL-001',
      description: 'Popular water wave texture with glueless wear capability. Elastic band and combs for secure fit.',
      shortDescription: 'Water wave, glueless, easy wear',
      price: 179.99, compareAtPrice: 229.99,
      categoryId: catMap['curly-wigs'], brandId: brandMap['natural-beauty'],
      isFeatured: true, isBestSeller: true,
      tags: ['curly', 'water-wave', 'glueless'],
    },
    {
      name: 'Jerry Curl Wig - Short 10"',
      slug: 'jerry-curl-short-10',
      sku: 'LT-JC-10-001',
      description: 'Retro-inspired jerry curl pattern at a chic 10-inch length. Bouncy, defined curls that turn heads.',
      shortDescription: 'Jerry curl, short 10 inch',
      price: 169.99,
      categoryId: catMap['curly-wigs'], brandId: brandMap['style-queen'],
      tags: ['curly', 'jerry-curl', 'short'],
    },

    // ── Straight Wigs (4) ────────────────────────────
    {
      name: 'Bone Straight Wig - 24" Raw Hair',
      slug: 'bone-straight-24-raw',
      sku: 'LT-BSW-24-001',
      description: 'Ultra-sleek bone straight texture at 24 inches. Raw hair that holds its straightness even in humidity.',
      shortDescription: 'Bone straight 24 inch, raw hair',
      price: 389.99, compareAtPrice: 499.99,
      categoryId: catMap['straight-wigs'], brandId: brandMap['pure-silk'],
      isFeatured: true,
      tags: ['straight', 'bone-straight', 'raw', 'long'],
    },
    {
      name: 'Silk Press Wig - Straight 16"',
      slug: 'silk-press-straight-16',
      sku: 'LT-SPW-16-001',
      description: 'Sleek silk press look in a convenient wig. 16 inches of silky straight perfection.',
      shortDescription: 'Silk press, straight 16 inch',
      price: 229.99,
      categoryId: catMap['straight-wigs'], brandId: brandMap['luxetress-original'],
      tags: ['straight', 'silk-press', 'medium'],
    },
    {
      name: 'Yaki Straight Wig - Relaxed Look',
      slug: 'yaki-straight-relaxed-look',
      sku: 'LT-YSW-RL-001',
      description: 'Mimics the look of relaxed African-American hair. Subtle texture for a natural straight style.',
      shortDescription: 'Yaki straight, relaxed texture',
      price: 199.99, compareAtPrice: 259.99,
      categoryId: catMap['straight-wigs'], brandId: brandMap['natural-beauty'],
      tags: ['straight', 'yaki', 'natural'],
    },
    {
      name: 'Razor Cut Straight Wig - Asymmetric',
      slug: 'razor-cut-straight-asymmetric',
      sku: 'LT-RCW-AS-001',
      description: 'Edgy razor-cut straight wig with asymmetric hemline. Fashion-forward and low maintenance.',
      shortDescription: 'Razor cut straight, asymmetric',
      price: 189.99,
      categoryId: catMap['straight-wigs'], brandId: brandMap['style-queen'],
      isNewArrival: true,
      tags: ['straight', 'razor-cut', 'asymmetric'],
    },

    // ── Wavy Wigs (4) ────────────────────────────────
    {
      name: 'Beach Wave Wig - Sun-Kissed',
      slug: 'beach-wave-sun-kissed',
      sku: 'LT-BWSK-001',
      description: 'Effortless beach wave texture with subtle sun-kissed highlights. Perfect for a laid-back glam look.',
      shortDescription: 'Beach waves, sun-kissed highlights',
      price: 209.99, compareAtPrice: 279.99,
      categoryId: catMap['wavy-wigs'], brandId: brandMap['style-queen'],
      isFeatured: true,
      tags: ['wavy', 'beach-wave', 'highlights'],
    },
    {
      name: 'Natural Wave Wig - 14" Glueless',
      slug: 'natural-wave-14-glueless',
      sku: 'LT-NW-14-GL',
      description: 'Subtle natural wave pattern at 14 inches. Glueless cap with adjustable straps for a secure fit.',
      shortDescription: 'Natural wave 14 inch, glueless',
      price: 169.99,
      categoryId: catMap['wavy-wigs'], brandId: brandMap['luxetress-original'],
      tags: ['wavy', 'natural-wave', 'glueless'],
    },
    {
      name: 'French Wave Wig - 20" Elegant',
      slug: 'french-wave-20-elegant',
      sku: 'LT-FWE-20-001',
      description: 'Romantic French wave pattern with soft, flowing movement. 20 inches of elegance.',
      shortDescription: 'French wave, elegant 20 inch',
      price: 259.99, compareAtPrice: 329.99,
      categoryId: catMap['wavy-wigs'], brandId: brandMap['crown-glory'],
      tags: ['wavy', 'french-wave', 'elegant'],
    },
    {
      name: 'Loose Wave Wig - 22" HD Lace',
      slug: 'loose-wave-22-hd-lace',
      sku: 'LT-LWW-22-HD',
      description: 'Soft loose wave pattern with HD lace front. 22 inches of effortless beauty.',
      shortDescription: 'Loose wave 22 inch, HD lace',
      price: 289.99,
      categoryId: catMap['wavy-wigs'], brandId: brandMap['natural-beauty'],
      isNewArrival: true,
      tags: ['wavy', 'loose-wave', 'hd-lace'],
    },

    // ── Color Wigs (4) ───────────────────────────────
    {
      name: 'Ombre Color Wig - Honey Blonde',
      slug: 'ombre-honey-blonde',
      sku: 'LT-OCW-HB-001',
      description: 'Stunning ombre color transition from dark roots to honey blonde ends. Premium synthetic fiber that looks and feels like real hair.',
      shortDescription: 'Ombre honey blonde, synthetic',
      price: 149.99, compareAtPrice: 199.99,
      categoryId: catMap['color-wigs'], brandId: brandMap['style-queen'],
      tags: ['ombre', 'color', 'blonde'],
    },
    {
      name: 'Burgundy Red Wig - Body Wave 18"',
      slug: 'burgundy-red-body-wave-18',
      sku: 'LT-BRW-BW-18',
      description: 'Rich burgundy red color with body wave texture. Statement-making color that complements all skin tones.',
      shortDescription: 'Burgundy red, body wave 18 inch',
      price: 179.99,
      categoryId: catMap['color-wigs'], brandId: brandMap['style-queen'],
      tags: ['color', 'burgundy', 'body-wave'],
    },
    {
      name: 'Platinum Blonde Wig - Straight 14"',
      slug: 'platinum-blonde-straight-14',
      sku: 'LT-PBW-ST-14',
      description: 'Striking platinum blonde color on silky straight hair. 14 inches of bold, head-turning style.',
      shortDescription: 'Platinum blonde, straight 14 inch',
      price: 189.99, compareAtPrice: 249.99,
      categoryId: catMap['color-wigs'], brandId: brandMap['crown-glory'],
      tags: ['color', 'platinum', 'blonde', 'straight'],
    },
    {
      name: 'Highlight Wig - 1B/27 Curly 16"',
      slug: 'highlight-1b27-curly-16',
      sku: 'LT-HLW-27-CU-16',
      description: 'Classic 1B/27 highlight blend on curly hair. Natural black base with caramel blonde highlights.',
      shortDescription: '1B/27 highlights, curly 16 inch',
      price: 199.99,
      categoryId: catMap['color-wigs'], brandId: brandMap['natural-beauty'],
      isFeatured: true,
      tags: ['color', 'highlight', '1b27', 'curly'],
    },

    // ── Short Wigs (4) ───────────────────────────────
    {
      name: 'Pixie Cut Wig - Curly Top',
      slug: 'pixie-cut-curly-top',
      sku: 'LT-PCW-CT-001',
      description: 'Chic pixie cut with curly top texture. Low maintenance and effortlessly stylish.',
      shortDescription: 'Pixie cut, curly top',
      price: 119.99, compareAtPrice: 159.99,
      categoryId: catMap['short-wigs'], brandId: brandMap['style-queen'],
      tags: ['short', 'pixie', 'curly'],
    },
    {
      name: 'Ear-Length Bob Wig - Straight',
      slug: 'ear-length-bob-straight',
      sku: 'LT-ELB-ST-001',
      description: 'Sophisticated ear-length bob with straight texture. Clean lines for a polished, professional look.',
      shortDescription: 'Ear-length bob, straight',
      price: 139.99,
      categoryId: catMap['short-wigs'], brandId: brandMap['pure-silk'],
      tags: ['short', 'bob', 'straight'],
    },
    {
      name: 'Finger Wave Wig - Vintage Style',
      slug: 'finger-wave-vintage-style',
      sku: 'LT-FWV-VS-001',
      description: 'Glamorous finger wave pattern inspired by 1920s vintage style. Perfect for special occasions.',
      shortDescription: 'Finger wave, vintage glamour',
      price: 159.99, compareAtPrice: 209.99,
      categoryId: catMap['short-wigs'], brandId: brandMap['crown-glory'],
      isNewArrival: true,
      tags: ['short', 'finger-wave', 'vintage'],
    },
    {
      name: 'Tapered Cut Wig - Natural Curls',
      slug: 'tapered-cut-natural-curls',
      sku: 'LT-TCW-NC-001',
      description: 'Modern tapered cut with defined natural curls on the top. Shorter at the sides, voluminous on top.',
      shortDescription: 'Tapered cut, natural curls',
      price: 129.99,
      categoryId: catMap['short-wigs'], brandId: brandMap['natural-beauty'],
      tags: ['short', 'tapered', 'natural-curls'],
    },

    // ── Long Wigs (4) ────────────────────────────────
    {
      name: '30 Inch Long Wig - Loose Wave',
      slug: '30-inch-loose-wave',
      sku: 'LT-LW-30-LW-001',
      description: 'Stunning 30 inch long wig with loose wave pattern. Made from premium human hair with natural movement and shine.',
      shortDescription: '30 inch, loose wave, human hair',
      price: 379.99, compareAtPrice: 479.99,
      categoryId: catMap['long-wigs'], brandId: brandMap['crown-glory'],
      isFeatured: true,
      tags: ['long', 'loose-wave', 'human-hair'],
    },
    {
      name: '32 Inch Wig - Bone Straight',
      slug: '32-inch-bone-straight',
      sku: 'LT-LW-32-BS-001',
      description: 'Maximum length 32 inch bone straight wig. Sleek, dramatic, and absolutely stunning.',
      shortDescription: '32 inch, bone straight',
      price: 449.99, compareAtPrice: 549.99,
      categoryId: catMap['long-wigs'], brandId: brandMap['pure-silk'],
      tags: ['long', 'bone-straight', 'extra-long'],
    },
    {
      name: '28 Inch Wig - Deep Curly',
      slug: '28-inch-deep-curly',
      sku: 'LT-LW-28-DC-001',
      description: 'Show-stopping 28 inch deep curly wig. Voluminous, defined curls that cascade past the shoulders.',
      shortDescription: '28 inch, deep curly',
      price: 399.99,
      categoryId: catMap['long-wigs'], brandId: brandMap['volume-plus'],
      isNewArrival: true, isFeatured: true,
      tags: ['long', 'deep-curly', 'volume'],
    },
    {
      name: '26 Inch Wig - Body Wave HD Lace',
      slug: '26-inch-body-wave-hd-lace',
      sku: 'LT-LW-26-BW-HD',
      description: 'Glamorous 26 inch body wave with invisible HD lace. Pre-plucked hairline for a flawless install.',
      shortDescription: '26 inch body wave, HD lace',
      price: 369.99, compareAtPrice: 459.99,
      categoryId: catMap['long-wigs'], brandId: brandMap['luxetress-original'],
      tags: ['long', 'body-wave', 'hd-lace'],
    },

    // ── Accessories (5) ──────────────────────────────
    {
      name: 'Wig Cap - Nude Stocking (Pack of 6)',
      slug: 'wig-cap-nude-stocking-6pack',
      sku: 'LT-WC-NS-6P',
      description: 'Ultra-thin nude stocking wig caps for secure and comfortable wig wearing. Includes 6 caps per pack.',
      shortDescription: 'Nude stocking caps, 6 pack',
      price: 9.99,
      categoryId: catMap['accessories'], brandId: brandMap['luxetress-original'],
      tags: ['accessory', 'wig-cap'],
    },
    {
      name: 'Wig Stand - Foldable Travel',
      slug: 'wig-stand-foldable-travel',
      sku: 'LT-WS-FT-001',
      description: 'Portable foldable wig stand for travel and storage. Keeps your wig in shape on the go.',
      shortDescription: 'Foldable wig stand, travel-friendly',
      price: 14.99,
      categoryId: catMap['accessories'], brandId: brandMap['luxetress-original'],
      tags: ['accessory', 'wig-stand', 'travel'],
    },
    {
      name: 'Wig Brush - Detangling Comb Set',
      slug: 'wig-brush-detangling-comb-set',
      sku: 'LT-WB-DC-SET',
      description: 'Professional detangling brush and wide-tooth comb set. Gentle on all wig types.',
      shortDescription: 'Detangling brush + comb set',
      price: 12.99, compareAtPrice: 19.99,
      categoryId: catMap['accessories'], brandId: brandMap['natural-beauty'],
      tags: ['accessory', 'brush', 'comb', 'detangle'],
    },
    {
      name: 'Wig Adhesive Glue - Waterproof',
      slug: 'wig-adhesive-glue-waterproof',
      sku: 'LT-WAG-WP-001',
      description: 'Strong hold waterproof wig adhesive. Latex-free formula, safe for sensitive skin. Holds up to 6 weeks.',
      shortDescription: 'Waterproof wig glue, strong hold',
      price: 18.99,
      categoryId: catMap['accessories'], brandId: brandMap['luxetress-original'],
      tags: ['accessory', 'glue', 'adhesive'],
    },
    {
      name: 'Silk Wig Bonnet - Satin Lined',
      slug: 'silk-wig-bonnet-satin-lined',
      sku: 'LT-SWB-SL-001',
      description: 'Satin-lined silk bonnet for protecting your wig while sleeping. Preserves style and reduces frizz.',
      shortDescription: 'Silk bonnet, satin-lined',
      price: 16.99,
      categoryId: catMap['accessories'], brandId: brandMap['luxetress-original'],
      isNewArrival: true,
      tags: ['accessory', 'bonnet', 'silk', 'protection'],
    },
  ];

  let productCount = 0;
  for (const product of products) {
    const created = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        status: 'ACTIVE',
        isFeatured: product.isFeatured ?? false,
        isNewArrival: product.isNewArrival ?? false,
        isBestSeller: product.isBestSeller ?? false,
      },
      create: {
        ...product,
        status: 'ACTIVE',
        averageRating: parseFloat((Math.random() * 1.5 + 3.5).toFixed(1)),
        reviewCount: Math.floor(Math.random() * 50) + 5,
        totalSold: Math.floor(Math.random() * 200) + 10,
      },
    });

    await prisma.inventory.upsert({
      where: { productId: created.id },
      update: {
        quantity: Math.floor(Math.random() * 100) + 20,
      },
      create: {
        productId: created.id,
        sku: product.sku,
        quantity: Math.floor(Math.random() * 100) + 20,
        lowStockThreshold: 5,
        trackInventory: true,
      },
    });
    productCount++;
  }
  console.log(`✅ ${productCount} products created with inventory`);

  const settingDefaults = [
    { key: 'store_name', value: 'Luxe Tress', group: 'general' },
    { key: 'store_email', value: 'support@luxetress.com', group: 'general' },
    { key: 'store_phone', value: '+1 (800) 555-LUXE', group: 'general' },
    { key: 'store_address', value: '123 Fashion Ave, New York, NY 10001', group: 'general' },
    { key: 'currency', value: 'USD', group: 'payment' },
    { key: 'tax_rate', value: 0, group: 'tax' },
    { key: 'free_shipping_threshold', value: 100, group: 'shipping' },
    { key: 'flat_rate_shipping', value: 9.99, group: 'shipping' },
    { key: 'smtp_host', value: 'smtp.gmail.com', group: 'email' },
    { key: 'smtp_port', value: 587, group: 'email' },
    { key: 'meta_title', value: 'Luxe Tress - Premium Wigs & Hair Extensions', group: 'seo' },
    { key: 'meta_description', value: 'Shop premium quality wigs and hair extensions at Luxe Tress. Human hair wigs, lace front wigs, and more.', group: 'seo' },
    { key: 'maintenance_mode', value: false, group: 'system' },
    { key: 'allow_registration', value: true, group: 'system' },
  ];

  for (const setting of settingDefaults) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: {
        key: setting.key,
        value: setting.value,
        group: setting.group,
      },
    });
  }
  console.log(`✅ ${settingDefaults.length} settings created`);

  // Seed navigation menus
  const menuDefaults = [
    {
      key: 'menu_header',
      value: [
        { id: 'nav_shop', label: 'Shop', href: '/products', isExternal: false, sortOrder: 1, children: [
          { id: 'nav_shop_all', label: 'All Wigs', href: '/products', isExternal: false, sortOrder: 1 },
          { id: 'nav_new', label: 'New Arrivals', href: '/products?sort=newest', isExternal: false, sortOrder: 2 },
          { id: 'nav_bestsellers', label: 'Best Sellers', href: '/products?isBestSeller=true', isExternal: false, sortOrder: 3 },
          { id: 'nav_sale', label: 'Sale', href: '/products?onSale=true', isExternal: false, sortOrder: 4 },
        ]},
        { id: 'nav_categories', label: 'Categories', href: '/categories', isExternal: false, sortOrder: 2, children: [
          { id: 'nav_cat_lf', label: 'Lace Front Wigs', href: '/categories/lace-front-wigs', isExternal: false, sortOrder: 1 },
          { id: 'nav_cat_fl', label: 'Full Lace Wigs', href: '/categories/full-lace-wigs', isExternal: false, sortOrder: 2 },
          { id: 'nav_cat_hh', label: 'Human Hair Wigs', href: '/categories/human-hair-wigs', isExternal: false, sortOrder: 3 },
          { id: 'nav_cat_syn', label: 'Synthetic Wigs', href: '/categories/synthetic-wigs', isExternal: false, sortOrder: 4 },
          { id: 'nav_cat_curly', label: 'Curly Wigs', href: '/categories/curly-wigs', isExternal: false, sortOrder: 5 },
          { id: 'nav_cat_straight', label: 'Straight Wigs', href: '/categories/straight-wigs', isExternal: false, sortOrder: 6 },
          { id: 'nav_cat_wavy', label: 'Wavy Wigs', href: '/categories/wavy-wigs', isExternal: false, sortOrder: 7 },
          { id: 'nav_cat_bob', label: 'Bob Wigs', href: '/categories/bob-wigs', isExternal: false, sortOrder: 8 },
          { id: 'nav_cat_long', label: 'Long Wigs', href: '/categories/long-wigs', isExternal: false, sortOrder: 9 },
          { id: 'nav_cat_short', label: 'Short Wigs', href: '/categories/short-wigs', isExternal: false, sortOrder: 10 },
          { id: 'nav_cat_color', label: 'Color Wigs', href: '/categories/color-wigs', isExternal: false, sortOrder: 11 },
          { id: 'nav_cat_acc', label: 'Accessories', href: '/categories/accessories', isExternal: false, sortOrder: 12 },
        ]},
        { id: 'nav_brands', label: 'Brands', href: '/brands', isExternal: false, sortOrder: 3 },
        { id: 'nav_blog', label: 'Blog', href: '/blog', isExternal: false, sortOrder: 4 },
        { id: 'nav_about', label: 'About', href: '/about', isExternal: false, sortOrder: 5 },
        { id: 'nav_faq', label: 'FAQ', href: '/faq', isExternal: false, sortOrder: 6 },
      ],
      group: 'menu',
    },
    {
      key: 'menu_footer_links',
      value: [
        { id: 'sec_quick', sectionTitle: 'Quick Links', sortOrder: 1, links: [
          { id: 'link_shop_all', label: 'Shop All', href: '/products', isExternal: false, sortOrder: 1 },
          { id: 'link_new', label: 'New Arrivals', href: '/products?sort=newest', isExternal: false, sortOrder: 2 },
          { id: 'link_bestsellers', label: 'Best Sellers', href: '/products?isBestSeller=true', isExternal: false, sortOrder: 3 },
          { id: 'link_sale', label: 'Sale', href: '/products?onSale=true', isExternal: false, sortOrder: 4 },
        ]},
        { id: 'sec_cs', sectionTitle: 'Customer Service', sortOrder: 2, links: [
          { id: 'link_contact', label: 'Contact Us', href: '/contact', isExternal: false, sortOrder: 1 },
          { id: 'link_faq', label: 'FAQ', href: '/faq', isExternal: false, sortOrder: 2 },
          { id: 'link_shipping', label: 'Shipping & Returns', href: '/shipping', isExternal: false, sortOrder: 3 },
          { id: 'link_size_guide', label: 'Size Guide', href: '/size-guide', isExternal: false, sortOrder: 4 },
        ]},
        { id: 'sec_legal', sectionTitle: 'Legal', sortOrder: 3, links: [
          { id: 'link_privacy', label: 'Privacy Policy', href: '/privacy', isExternal: false, sortOrder: 1 },
          { id: 'link_terms', label: 'Terms of Service', href: '/terms', isExternal: false, sortOrder: 2 },
          { id: 'link_cookies', label: 'Cookie Policy', href: '/cookies', isExternal: false, sortOrder: 3 },
        ]},
      ],
      group: 'menu',
    },
    {
      key: 'menu_footer_social',
      value: [
        { id: 'soc_fb', platform: 'Facebook', href: 'https://facebook.com', icon: 'facebook', label: 'Facebook', sortOrder: 1, isActive: true },
        { id: 'soc_tw', platform: 'Twitter', href: 'https://twitter.com', icon: 'twitter', label: 'Twitter', sortOrder: 2, isActive: true },
        { id: 'soc_ig', platform: 'Instagram', href: 'https://instagram.com', icon: 'instagram', label: 'Instagram', sortOrder: 3, isActive: true },
        { id: 'soc_yt', platform: 'YouTube', href: 'https://youtube.com', icon: 'youtube', label: 'YouTube', sortOrder: 4, isActive: true },
      ],
      group: 'menu',
    },
    {
      key: 'menu_footer_payments',
      value: [
        { id: 'pm_visa', name: 'Visa', sortOrder: 1, isActive: true },
        { id: 'pm_mc', name: 'Mastercard', sortOrder: 2, isActive: true },
        { id: 'pm_amex', name: 'American Express', sortOrder: 3, isActive: true },
        { id: 'pm_pp', name: 'PayPal', sortOrder: 4, isActive: true },
        { id: 'pm_ap', name: 'Apple Pay', sortOrder: 5, isActive: true },
      ],
      group: 'menu',
    },
  ];

  for (const menu of menuDefaults) {
    await prisma.setting.upsert({
      where: { key: menu.key },
      update: { value: menu.value as any, group: menu.group },
      create: {
        key: menu.key,
        value: menu.value as any,
        group: menu.group,
      },
    });
  }
  console.log(`✅ ${menuDefaults.length} navigation menus created`);

  console.log('\n🎉 Database seed completed successfully!\n');
  console.log('Login credentials:');
  console.log('─────────────────────────────────────');
  console.log('Super Admin: superadmin@luxetress.com / SuperAdmin123!');
  console.log('Admin:       admin@luxetress.com / Admin123!');
  console.log('Manager:     manager@luxetress.com / Admin123!');
  console.log('Customer:    customer@luxetress.com / Customer123!');
  console.log('─────────────────────────────────────\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
