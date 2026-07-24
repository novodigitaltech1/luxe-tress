@echo off
echo ====================================
echo Luxe Tress - Project Setup
echo ====================================
echo.

echo [1/6] Installing root dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Failed to install root dependencies
    exit /b 1
)

echo [2/6] Installing backend dependencies...
call cd backend && npm install && cd ..
if %errorlevel% neq 0 (
    echo Failed to install backend dependencies
    exit /b 1
)

echo [3/6] Installing frontend dependencies...
call cd frontend && npm install && cd ..
if %errorlevel% neq 0 (
    echo Failed to install frontend dependencies
    exit /b 1
)

echo [4/6] Installing admin dependencies...
call cd admin && npm install && cd ..
if %errorlevel% neq 0 (
    echo Failed to install admin dependencies
    exit /b 1
)

echo [5/6] Installing shared dependencies...
call cd shared && npm install && cd ..
if %errorlevel% neq 0 (
    echo Failed to install shared dependencies
    exit /b 1
)

echo [6/6] Setting up database...
call cd backend && npx prisma generate && cd ..
if %errorlevel% neq 0 (
    echo Failed to generate Prisma client
    exit /b 1
)

echo.
echo ====================================
echo Setup complete!
echo ====================================
echo.
echo Next steps:
echo 1. Start Docker services: docker-compose -f docker/docker-compose.dev.yml up -d
echo 2. Run migrations: cd backend ^&^& npx prisma migrate dev
echo 3. Seed database: cd backend ^&^& npx prisma db seed
echo 4. Start development: npm run dev
echo.
