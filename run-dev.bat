@echo off
SET PATH=%USERPROFILE%\node20\node-v20.17.0-win-x64;%PATH%
echo ===================================================
echo 🚀 WP Tours & Travels - System Startup
echo Node.js version:
node -v
echo ===================================================
echo.
echo [1/3] Installing dependencies (this can take a few minutes)...
call npm install
echo.
echo [2/3] Preparing Prisma database schema...
call npx prisma db push
echo.
echo [3/3] Seeding database with real Sri Lanka destinations, tours, hotels, blogs, coupons...
call npx prisma db seed
echo.
echo ===================================================
echo 🌟 Startup completed! Starting development servers...
echo.
echo Access web app at: http://localhost:3000
echo Access API server at: http://localhost:4000
echo ===================================================
echo.
call npm run dev
pause
