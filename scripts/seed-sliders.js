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

  const slides = [
    {
      id: "slide_1",
      title: "Elevate Your Style",
      subtitle: "Premium Collection",
      description: "Discover our curated collection of premium wigs crafted with the finest materials. Luxury quality, unmatched elegance.",
      buttonText: "Shop Now",
      buttonLink: "/products",
      image: "",
      mobileImage: "",
      isActive: true,
      sortOrder: 0,
    },
    {
      id: "slide_2",
      title: "New Season Arrivals",
      subtitle: "Fresh Looks",
      description: "Explore the latest trends in human hair wigs. From lace fronts to full lace styles, find your perfect match.",
      buttonText: "View New Arrivals",
      buttonLink: "/products?sort=newest",
      image: "",
      mobileImage: "",
      isActive: true,
      sortOrder: 1,
    },
    {
      id: "slide_3",
      title: "Up to 30% Off",
      subtitle: "Limited Time Sale",
      description: "Don't miss our exclusive sale on select premium wigs. Quality hair at unbeatable prices.",
      buttonText: "Shop the Sale",
      buttonLink: "/products?onSale=true",
      image: "",
      mobileImage: "",
      isActive: true,
      sortOrder: 2,
    },
  ];

  const res = await request('PUT', '/api/v1/settings/home_sliders', {
    value: slides,
    group: "home",
  }, token);
  console.log('Home sliders seeded:', res.status === 200 ? 'OK' : `Status ${res.status}`);
}

main();
