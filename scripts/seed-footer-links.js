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

async function main() {
  const login = await request('POST', '/api/v1/auth/login', { email: 'admin@luxetress.com', password: 'Admin123!' });
  const token = login.data.data.accessToken;
  if (!token) { console.error('Failed to login'); process.exit(1); }

  const footerLinks = [
    {
      id: "col1",
      sectionTitle: "Shop",
      sortOrder: 0,
      links: [
        { id: "link1", label: "All Products", href: "/products", sortOrder: 0 },
        { id: "link2", label: "New Arrivals", href: "/products?sort=newest", sortOrder: 1 },
        { id: "link3", label: "Best Sellers", href: "/products?sort=bestselling", sortOrder: 2 },
        { id: "link4", label: "Gift Cards", href: "/gift-cards", sortOrder: 3 },
      ],
    },
    {
      id: "col2",
      sectionTitle: "Help",
      sortOrder: 1,
      links: [
        { id: "link5", label: "Contact Us", href: "/contact", sortOrder: 0 },
        { id: "link6", label: "FAQ", href: "/faq", sortOrder: 1 },
        { id: "link7", label: "Track Order", href: "/track-order", sortOrder: 2 },
        { id: "link8", label: "Size Guide", href: "/size-guide", sortOrder: 3 },
        { id: "link9", label: "Wig Care", href: "/wig-care", sortOrder: 4 },
      ],
    },
    {
      id: "col3",
      sectionTitle: "Policies",
      sortOrder: 2,
      links: [
        { id: "link10", label: "Shipping & Returns", href: "/shipping-returns", sortOrder: 0 },
        { id: "link11", label: "Privacy Policy", href: "/privacy-policy", sortOrder: 1 },
        { id: "link12", label: "Terms & Conditions", href: "/terms", sortOrder: 2 },
      ],
    },
    {
      id: "col4",
      sectionTitle: "Company",
      sortOrder: 3,
      links: [
        { id: "link14", label: "About Us", href: "/about", sortOrder: 0 },
        { id: "link15", label: "Blog", href: "/blog", sortOrder: 1 },
        { id: "link16", label: "Wholesale", href: "/wholesale", sortOrder: 2 },
      ],
    },
  ];

  const res = await request('PUT', '/api/v1/settings/menu_footer_links', {
    value: footerLinks,
    group: "menu",
  }, token);
  console.log('Footer links updated:', res.status === 200 ? 'OK' : `Status ${res.status}`);
}

main();
