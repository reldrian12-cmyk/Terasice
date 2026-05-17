# Setup Frontend - TerasIce

## Prerequisites

```bash
# Node.js 18+
node --version

# npm
npm --version
```

## 1. Setup Repository

```bash
# Go to frontend folder
cd frontend

# Install dependencies
npm install
```

## 2. Configure Environment

### Local Development

```bash
# Create .env.local
echo 'VITE_API_URL=http://localhost:3000/api' > .env.local
```

### Production

```bash
# Create .env.production
echo 'VITE_API_URL=https://api.terasice.com/api' > .env.production
```

## 3. Run Development Server

```bash
# Start dev server
npm run dev

# Output:
# ➜  Local:   http://localhost:5173/
# ➜  press h to show help
```

Buka browser: http://localhost:5173

## 4. File Structure

```
frontend/
├── index.html          # Main HTML
├── app.js             # Application logic
├── styles.css         # All styles
├── manifest.json      # PWA config
├── sw.js              # Service Worker
├── assets/            # Images & static
│   ├── logo.png
│   ├── icon-192.png
│   ├── icon-512.png
│   └── og-image.png
└── .env.local         # Local config (gitignored)
```

## 5. Build for Production

```bash
# Build optimized version
npm run build

# Output will be in dist/ folder
# ✓ 25 modules transformed
# ✓ built in 2.34s
```

## 6. Deploy to Production

### Option A: Vercel (Recommended)

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel --prod

# Will prompt for:
# - Project name: terasice
# - Production: Yes
```

After deploy, update environment variable:

```bash
# Set production API URL
vercel env add VITE_API_URL
# Input: https://api.terasice.com/api

# Redeploy
vercel --prod
```

Domain dari Vercel: https://terasice.vercel.app

### Option B: Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

### Option C: Firebase Hosting

```bash
# Build
npm run build

# Deploy
firebase deploy --only hosting
```

## 7. Configure Custom Domain

### After Frontend Deployed

1. **Buy domain** (e.g., terasice.com)
   - Registrar: Niagahoster, Namecheap, etc.

2. **Update DNS at registrar:**

   For Vercel:
   ```
   Name: www
   Type: CNAME
   Value: cname.vercel-dns.com
   ```

   Root domain (@):
   ```
   Name: @
   Type: A
   Value: 76.76.19.21
   ```

3. **Configure in Vercel:**
   - Project Settings > Domains
   - Add: terasice.com
   - Add: www.terasice.com
   - SSL auto-configured

## 8. Environment Variables

### Development (.env.local)
```
VITE_API_URL=http://localhost:3000/api
VITE_MAX_ITEMS=5
VITE_BUSINESS_HOURS_START=09:00
VITE_BUSINESS_HOURS_END=22:00
```

### Production (.env.production)
```
VITE_API_URL=https://api.terasice.com/api
VITE_MAX_ITEMS=5
VITE_BUSINESS_HOURS_START=09:00
VITE_BUSINESS_HOURS_END=22:00
```

## 9. Testing

### Local Testing

```bash
# Start backend (Terminal 1)
cd backend
npm run dev

# Start frontend (Terminal 2)
cd frontend
npm run dev

# Test:
# 1. Open http://localhost:5173
# 2. Fill in name
# 3. Select order type & payment
# 4. Add items
# 5. Submit order
```

### Production Testing

```bash
# After deploy to Vercel
# 1. Open https://terasice.vercel.app
# 2. Or https://terasice.com (if domain configured)
# 3. Test all features
```

## 10. Performance Optimization

Already included:
- ✅ Code splitting
- ✅ Image lazy loading
- ✅ CSS optimization
- ✅ Minification
- ✅ PWA support
- ✅ Service Worker caching

## 11. PWA Features

### Install App (Desktop)
1. Open website
2. Click install button (Chrome address bar)
3. App added to desktop

### Install App (Mobile)
1. Open website
2. Tap menu > "Add to Home Screen"
3. App added to home screen

### Offline Support
- Static assets cached
- Service Worker active
- Works without internet

## Troubleshooting

### Port 5173 already in use

```bash
# Use different port
npm run dev -- --port 5174
```

### Cannot connect to backend

```bash
# Check VITE_API_URL in .env.local
echo $VITE_API_URL

# Should be: http://localhost:3000/api

# If wrong, update and restart
npm run dev
```

### Build fails

```bash
# Clear cache
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Vercel deploy fails

```bash
# Check logs
vercel logs

# Rebuild
npm run build
vercel --prod --force
```

## Next Steps

1. ✅ Frontend running at http://localhost:5173
2. ✅ Backend running at http://localhost:3000
3. Deploy Backend to Railway
4. Deploy Frontend to Vercel
5. Setup domain & DNS
6. Launch! 🎉

---

Need help? Check:
- SETUP_BACKEND.md - Backend setup
- DEPLOYMENT_GUIDE.md - Full deployment guide
- API_DOCUMENTATION.md - API reference