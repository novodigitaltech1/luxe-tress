const http = require('http');
const API_BASE = 'http://localhost:3001/api/v1';

function request(method, path, body, token) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, API_BASE);
    const data = body ? JSON.stringify(body) : null;
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = 'Bearer ' + token;
    const req = http.request(url, { method, headers }, (res) => {
      let chunk = '';
      res.on('data', (c) => (chunk += c));
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(chunk) }); } catch { resolve({ status: res.statusCode, data: chunk }); }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

const pages = [
  {
    title: 'Size Guide',
    slug: 'size-guide',
    excerpt: 'Find your perfect wig size with our comprehensive measurement guide.',
    isPublished: true,
    metaTitle: 'Wig Size Guide - Luxe Tress',
    metaDescription: 'Learn how to measure your head and find the perfect wig size at Luxe Tress.',
    content: `<h2>How to Measure Your Head</h2>
<p>Finding the right wig size starts with accurate head measurements. Use a soft measuring tape and follow these steps:</p>

<h3>Step 1: Circumference</h3>
<p>Place the measuring tape at the center of your forehead, just above your hairline. Wrap it around your head, passing behind your ears, over the nape of your neck, and back to the starting point. This is your head circumference.</p>

<h3>Step 2: Front to Back</h3>
<p>Place the tape at your front hairline, center it on top of your head, and measure to the nape of your neck where your hairline ends.</p>

<h3>Step 3: Ear to Ear</h3>
<p>Place the tape at your temple, just above where your ear meets your head. Pass it over the top of your head to the same point on the other ear.</p>

<h2>Size Chart</h2>
<table>
<thead>
<tr><th>Size</th><th>Circumference</th><th>Front to Back</th><th>Ear to Ear</th></tr>
</thead>
<tbody>
<tr><td><strong>Extra Small (XS)</strong></td><td>20.5 - 21.5 inches</td><td>12.5 - 13 inches</td><td>11.5 - 12 inches</td></tr>
<tr><td><strong>Small (S)</strong></td><td>21.5 - 22.5 inches</td><td>13 - 13.5 inches</td><td>12 - 12.5 inches</td></tr>
<tr><td><strong>Medium (M)</strong></td><td>22.5 - 23.5 inches</td><td>13.5 - 14 inches</td><td>12.5 - 13 inches</td></tr>
<tr><td><strong>Large (L)</strong></td><td>23.5 - 24.5 inches</td><td>14 - 14.5 inches</td><td>13 - 13.5 inches</td></tr>
<tr><td><strong>Extra Large (XL)</strong></td><td>24.5 - 25.5 inches</td><td>14.5 - 15 inches</td><td>13.5 - 14 inches</td></tr>
</tbody>
</table>

<h2>Tips for the Perfect Fit</h2>
<ul>
<li><strong>Most common size is Medium</strong> — it fits approximately 80% of women.</li>
<li>If you're between sizes, we recommend going with the larger size for comfort.</li>
<li>Lace front wigs and full lace wigs have adjustable straps for a customized fit.</li>
<li>If you have a large forehead, consider sizing up for a more natural look.</li>
<li>Custom sizing is available — <a href="/contact">contact us</a> for a personalized fit.</li>
</ul>

<h2>Need Help?</h2>
<p>Not sure which size is right for you? Our wig experts are here to help. <a href="/contact">Contact us</a> for a free sizing consultation.</p>`,
  },
  {
    title: 'Shipping & Returns',
    slug: 'shipping-returns',
    excerpt: 'Everything you need to know about shipping options, delivery times, and our return policy.',
    isPublished: true,
    metaTitle: 'Shipping & Returns - Luxe Tress',
    metaDescription: 'Learn about shipping options, delivery times, and our hassle-free return policy at Luxe Tress.',
    content: `<h2>Shipping Information</h2>

<h3>Free Shipping</h3>
<p>We offer <strong>free standard shipping</strong> on all orders over $100 within the continental United States.</p>

<h3>Shipping Rates</h3>
<table>
<thead>
<tr><th>Method</th><th>Timeframe</th><th>Cost</th></tr>
</thead>
<tbody>
<tr><td>Standard Shipping</td><td>5-7 business days</td><td>Free over $100 / $7.95</td></tr>
<tr><td>Express Shipping</td><td>2-3 business days</td><td>$14.95</td></tr>
<tr><td>Overnight Shipping</td><td>1 business day</td><td>$24.95</td></tr>
<tr><td>International Shipping</td><td>7-14 business days</td><td>Calculated at checkout</td></tr>
</tbody>
</table>

<h3>Order Processing</h3>
<p>Orders are processed within 1-2 business days. You'll receive a tracking number via email once your order ships.</p>

<h2>Returns & Exchanges</h2>

<h3>30-Day Return Policy</h3>
<p>We want you to love your purchase. Return most items within 30 days of delivery for a full refund.</p>

<h3>Return Conditions</h3>
<ul>
<li>Items must be unworn, unstyled, and in original condition</li>
<li>Original packaging and all tags must be attached</li>
<li>No odors, stains, or damage</li>
</ul>

<h3>How to Return</h3>
<ol>
<li>Log into your account and go to "My Orders"</li>
<li>Select the item you want to return</li>
<li>Click "Request Return" and print your prepaid label</li>
<li>Pack securely and drop off at the carrier location</li>
</ol>

<h3>Refund Timeline</h3>
<p>Refunds are processed within 5-7 business days after we receive your return. Allow 3-5 additional business days for the refund to appear on your statement.</p>

<h3>Exchanges</h3>
<p>Want a different size, color, or style? <a href="/contact">Contact our team</a> to arrange an exchange.</p>`,
  },
  {
    title: 'Track Your Order',
    slug: 'track-order',
    excerpt: 'Track your Luxe Tress order in real-time using your order number and email.',
    isPublished: true,
    metaTitle: 'Track Your Order - Luxe Tress',
    metaDescription: 'Track your Luxe Tress order status in real-time.',
    content: `<h2>Track Your Order</h2>
<p>Once your order has shipped, you can track it in two ways:</p>

<h3>1. Through Your Account</h3>
<p>Log into your <a href="/login">Luxe Tress account</a> and navigate to <strong>My Orders</strong>. Click on the order you want to track to see real-time shipping updates.</p>

<h3>2. Through Your Email</h3>
<p>You'll receive a shipping confirmation email with a tracking number and a direct link to track your package with the carrier.</p>

<h2>Order Statuses</h2>
<ul>
<li><strong>Processing</strong> — Your order is being prepared for shipment</li>
<li><strong>Shipped</strong> — Your order is on its way! Check your email for tracking info</li>
<li><strong>In Transit</strong> — Your package is being delivered</li>
<li><strong>Delivered</strong> — Your package has arrived</li>
</ul>

<h2>Didn't Receive Your Tracking Email?</h2>
<p>Check your spam/junk folder. If you still can't find it, <a href="/contact">contact our support team</a> with your order number and we'll help you right away.</p>

<h2>Need Help?</h2>
<p>If your order seems delayed or you have concerns about your shipment, please don't hesitate to <a href="/contact">reach out to us</a>.</p>`,
  },
  {
    title: 'Gift Cards',
    slug: 'gift-cards',
    excerpt: 'Give the gift of luxury hair. Our digital gift cards make the perfect present.',
    isPublished: true,
    metaTitle: 'Gift Cards - Luxe Tress',
    metaDescription: 'Purchase digital gift cards from Luxe Tress. The perfect gift for wig lovers.',
    content: `<h2>Luxe Tress Gift Cards</h2>
<p>Not sure what to get someone? Let them choose with a Luxe Tress gift card. Our digital gift cards are delivered instantly via email and never expire.</p>

<h2>Available Denominations</h2>
<ul>
<li>$50 — A thoughtful gift for accessories and care products</li>
<li>$100 — Perfect for trying a new style</li>
<li>$150 — Great for a premium synthetic wig</li>
<li>$200 — Ideal for a quality human hair wig</li>
<li>$250 — For the wig enthusiast who deserves the best</li>
<li><strong>Custom amount</strong> — Choose any value from $25 to $500</li>
</ul>

<h2>How It Works</h2>
<ol>
<li>Choose your denomination</li>
<li>Enter the recipient's name and email address</li>
<li>Add a personal message</li>
<li>Complete your purchase</li>
<li>The recipient receives their gift card instantly via email</li>
</ol>

<h2>Redeeming a Gift Card</h2>
<p>Gift cards can be applied at checkout. Simply enter your gift card code in the "Coupon / Gift Card" field during checkout.</p>

<h2>Terms & Conditions</h2>
<ul>
<li>Gift cards never expire</li>
<li>Gift cards cannot be exchanged for cash</li>
<li>Remaining balance stays on the card for future purchases</li>
<li>Gift cards can be used on any product in our store</li>
</ul>

<h2>Questions?</h2>
<p>If you have any questions about gift cards, <a href="/contact">contact our support team</a>.</p>`,
  },
  {
    title: 'Wholesale Inquiries',
    slug: 'wholesale',
    excerpt: 'Interested in carrying Luxe Tress products? Learn about our wholesale program.',
    isPublished: true,
    metaTitle: 'Wholesale Program - Luxe Tress',
    metaDescription: 'Learn about the Luxe Tress wholesale program and partner with us.',
    content: `<h2>Luxe Tress Wholesale Program</h2>
<p>Partner with Luxe Tress and bring premium quality wigs and extensions to your customers. We offer competitive wholesale pricing, marketing support, and a wide selection of products.</p>

<h2>Why Partner with Us?</h2>
<ul>
<li><strong>Premium Quality</strong> — Our wigs are crafted from 100% human hair with meticulous attention to detail</li>
<li><strong>Competitive Pricing</strong> — Attractive wholesale margins for your business</li>
<li><strong>Wide Selection</strong> — Over 500 products across 12+ categories</li>
<li><strong>Marketing Support</strong> — Product photos, descriptions, and promotional materials</li>
<li><strong>Dedicated Account Manager</strong> — Personal support for all your business needs</li>
</ul>

<h2>Minimum Order Requirements</h2>
<p>Our wholesale program has the following minimum order requirements:</p>
<ul>
<li><strong>First order:</strong> $500 minimum</li>
<li><strong>Reorders:</strong> $300 minimum</li>
</ul>

<h2>How to Apply</h2>
<p>To apply for our wholesale program, please email <strong>wholesale@luxetress.com</strong> with the following information:</p>
<ul>
<li>Business name and type</li>
<li>Business license or registration</li>
<li>Store location(s) or website URL</li>
<li>Estimated order volume</li>
</ul>

<h2>Wholesale Benefits</h2>
<ul>
<li>Net 30 payment terms (after credit approval)</li>
<li>Free shipping on orders over $1,000</li>
<li>Exclusive access to new collections before public launch</li>
<li>Seasonal promotions and markdowns</li>
<li>Return and exchange support for defective products</li>
</ul>

<p>Ready to get started? <a href="mailto:wholesale@luxetress.com">Email us today</a>!</p>`,
  },
  {
    title: 'Wig Care Guide',
    slug: 'wig-care',
    excerpt: 'Learn how to wash, style, and maintain your wig for long-lasting beauty.',
    isPublished: true,
    metaTitle: 'Wig Care Guide - Luxe Tress',
    metaDescription: 'Expert tips on washing, styling, and maintaining your human hair or synthetic wig.',
    content: `<h2>Human Hair Wig Care</h2>

<h3>Washing</h3>
<ul>
<li>Wash your wig every 7-10 wears or when product buildup is visible</li>
<li>Use sulfate-free shampoo and lukewarm water</li>
<li>Gently lather from root to tip — never scrub or twist</li>
<li>Rinse thoroughly and apply a hydrating conditioner</li>
<li>Let the conditioner sit for 5 minutes, then rinse again</li>
</ul>

<h3>Drying</h3>
<ul>
<li>Gently squeeze out excess water with a microfiber towel</li>
<li>Place on a wig stand and air dry — this is the safest method</li>
<li>If using a blow dryer, use the lowest heat setting with a diffuser</li>
<li>Avoid brushing wet hair — wait until it's 80% dry</li>
</ul>

<h3>Styling</h3>
<ul>
<li>Use a wide-tooth comb or wig brush designed for human hair</li>
<li>Start detangling from the ends and work your way up</li>
<li>Heat tools can be used up to 350°F (175°C) — always use a heat protectant</li>
<li>For curls, use rollers or pin curls and let them set overnight</li>
</ul>

<h3>Storage</h3>
<ul>
<li>Store on a wig stand or mannequin head when not in use</li>
<li>Keep away from direct sunlight and heat sources</li>
<li>Cover with a silk or satin scarf for overnight storage</li>
</ul>

<h2>Synthetic Wig Care</h2>

<h3>Washing</h3>
<ul>
<li>Wash every 10-15 wears</li>
<li>Use wig-specific shampoo and cool water</li>
<li>Gently swish in the water — do not scrub</li>
<li>Condition lightly to maintain softness</li>
</ul>

<h3>Styling</h3>
<ul>
<li>Synthetic wigs hold their style after washing — simply air dry</li>
<li>Use only heat-free styling methods unless the wig is labeled "heat-friendly"</li>
<li>Use a wide-tooth comb or fingers to style — never a regular brush</li>
</ul>

<h2>General Tips</h2>
<ul>
<li><strong>Avoid sleeping in your wig</strong> — it causes friction and tangling</li>
<li><strong>Use a satin pillowcase</strong> if you must sleep with your wig on</li>
<li><strong>Swim with caution</strong> — chlorine and salt water can damage both human and synthetic wigs</li>
<li><strong>Regular maintenance</strong> — schedule a professional wig service every 3-4 months for lace front wigs</li>
</ul>

<p>Need help with your wig? <a href="/contact">Contact our team</a> for personalized care advice.</p>`,
  },
  {
    title: 'Blog',
    slug: 'blog',
    excerpt: 'Tips, trends, and inspiration for your wig journey.',
    isPublished: true,
    metaTitle: 'Blog - Luxe Tress',
    metaDescription: 'Read the latest wig trends, styling tips, and care guides on the Luxe Tress blog.',
    content: `<h2>Welcome to the Luxe Tress Blog</h2>
<p>Stay up to date with the latest wig trends, hair care tips, and styling inspiration. Our blog is your go-to resource for everything related to wigs and hair extensions.</p>

<h2>Coming Soon</h2>
<p>We're working on bringing you the latest content, including:</p>
<ul>
<li><strong>Style Guides</strong> — Find the perfect wig for your face shape and lifestyle</li>
<li><strong>Care Tutorials</strong> — Expert tips for keeping your wig looking its best</li>
<li><strong>Trend Reports</strong> — What's hot in the wig world right now</li>
<li><strong>Customer Stories</strong> — Real women sharing their wig journeys</li>
<li><strong>Behind the Scenes</strong> — How our wigs are crafted from start to finish</li>
</ul>

<p>Check back soon for new articles, or <a href="/contact">subscribe to our newsletter</a> to get updates delivered to your inbox.</p>`,
  },
];

async function main() {
  console.log('Logging in...');
  const login = await request('POST', '/api/v1/auth/login', { email: 'admin@luxetress.com', password: 'Admin123!' });
  const token = login.data.data.accessToken;
  if (!token) { console.error('Failed to login'); process.exit(1); }

  console.log('\nSeeding additional CMS pages...');
  for (const page of pages) {
    try {
      const existing = await request('GET', `/api/v1/cms/slug/${page.slug}`, null, token);
      if (existing.status === 200 && existing.data?.data?.id) {
        const res = await request('PUT', `/api/v1/cms/${existing.data.data.id}`, page, token);
        console.log(`  Updated: ${page.title} (${page.slug}) - ${res.status}`);
      } else {
        const res = await request('POST', '/api/v1/cms', page, token);
        console.log(`  Created: ${page.title} (${page.slug}) - ${res.status}`);
      }
    } catch (err) {
      console.error(`  Failed: ${page.title} - ${err.message}`);
    }
  }

  console.log('\nDone!');
}

main();
