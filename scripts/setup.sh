#!/bin/bash
set -e

echo "===================================="
echo "Luxe Tress - Project Setup"
echo "===================================="
echo ""

echo "[1/6] Installing root dependencies..."
npm install

echo "[2/6] Installing backend dependencies..."
cd backend && npm install && cd ..

echo "[3/6] Installing frontend dependencies..."
cd frontend && npm install && cd ..

echo "[4/6] Installing admin dependencies..."
cd admin && npm install && cd ..

echo "[5/6] Installing shared dependencies..."
cd shared && npm install && cd ..

echo "[6/6] Setting up database..."
cd backend && npx prisma generate && cd ..

echo ""
echo "===================================="
echo "Setup complete!"
echo "===================================="
echo ""
echo "Next steps:"
echo "1. Start Docker services: docker-compose -f docker/docker-compose.dev.yml up -d"
echo "2. Run migrations: cd backend && npx prisma migrate dev"
echo "3. Seed database: cd backend && npx prisma db seed"
echo "4. Start development: npm run dev"
echo ""
