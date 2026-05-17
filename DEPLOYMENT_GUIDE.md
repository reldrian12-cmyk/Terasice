# 🚀 TerasIce - Deployment Guide

Panduan lengkap untuk mendeploy TerasIce ke production.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Backend Deployment](#backend-deployment)
4. [Frontend Deployment](#frontend-deployment)
5. [Database Setup](#database-setup)
6. [Domain & SSL](#domain--ssl)
7. [Monitoring](#monitoring)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

### Software Yang Diperlukan

```bash
# Node.js 18+
node --version

# npm atau yarn
npm --version

# Git
git --version

# Docker (optional)
docker --version
```

### Accounts Yang Diperlukan

1. **GitHub** - untuk version control
2. **Firebase** - untuk database (Firestore)
3. **Railway / Heroku** - untuk backend hosting
4. **Vercel / Netlify** - untuk frontend hosting
5. **Domain Registrar** - untuk custom domain

## Quick Start

### 1. Clone Repository

```bash
git clone https://github.com/reldrian12-cmyk/Terasice.git
cd Terasice
```

### 2. Setup Backend

```bash
cd backend
npm install
cp .env.example .env
```

Update `.env`:

```env
PORT=3000
NODE_ENV=development
FIREBASE_DB_URL=https://terasice.firebaseio.com
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

### 3. Setup Firebase

```bash
npm install -g firebase-tools
firebase login
firebase init firestore
```

### 4. Test Lokal

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm install
npm run dev
```

Akses: `http://localhost:5173`

## Backend Deployment

### Option A: Railway (RECOMMENDED)

**Keuntungan:** Mudah, cepat, free tier tersedia

```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login
railway login

# 3. Inisialisasi
cd backend
railway init

# 4. Deploy
railway up

# 5. Get URL
railway open
```

Di Railway dashboard, setel environment variables:

```
PORT=3000
NODE_ENV=production
FIREBASE_DB_URL=https://terasice.firebaseio.com
FIREBASE_PROJECT_ID=terasice-project
ALLOWED_ORIGINS=https://terasice.com
```

### Option B: Heroku

```bash
# 1. Install Heroku CLI
npm install -g heroku

# 2. Login
heroku login

# 3. Create app
heroku create terasice-api

# 4. Set environment variables
heroku config:set FIREBASE_DB_URL=https://terasice.firebaseio.com
heroku config:set NODE_ENV=production

# 5. Deploy
git push heroku main

# 6. View logs
heroku logs --tail
```

### Option C: Firebase Cloud Functions

```bash
# 1. Login Firebase
firebase login

# 2. Initialize functions
firebase init functions

# 3. Deploy
firebase deploy --only functions
```

## Frontend Deployment

### Option A: Vercel (RECOMMENDED)

```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Login
vercel login

# 3. Deploy
cd frontend
vercel --prod

# 4. Set environment variable
vercel env add VITE_API_URL
# Input: https://api.terasice.com/api
```

### Option B: Netlify

```bash
# 1. Install Netlify CLI
npm install -g netlify-cli

# 2. Build frontend
cd frontend
npm run build

# 3. Deploy
netlify deploy --prod --dir=dist
```

### Option C: Firebase Hosting

```bash
# 1. Build
cd frontend
npm run build

# 2. Deploy
firebase deploy --only hosting
```

## Database Setup

### Firebase Firestore Setup

1. **Buat Firebase Project**
   - Buka https://console.firebase.google.com
   - Click "Create Project"
   - Nama: "TerasIce"
   - Disable Google Analytics
   - Create Project

2. **Setup Firestore**
   - Di Firebase Console > Firestore Database
   - Click "Create Database"
   - Select region: `asia-southeast1` (Jakarta)
   - Start in production mode
   - Create

3. **Deploy Security Rules**
   - Copy isi `firestore.rules`
   - Di Firestore > Rules tab
   - Paste rules
   - Publish

4. **Download Service Account Key**
   - Project Settings > Service Accounts
   - Generate new private key
   - Rename ke `firebase-key.json`
   - Simpan di folder backend

5. **Seed Initial Data**
   ```bash
   cd backend
   npm run seed
   ```

## Domain & SSL

### Setup Custom Domain

**Scenario:** Menggunakan Vercel Frontend + Railway Backend

1. **Buy Domain**
   - Registrar: Niagahoster, Namecheap, atau GoDaddy
   - Domain: `terasice.com`

2. **Update DNS di Registrar**

   Untuk Frontend (Vercel):
   ```
   Name: www
   Type: CNAME
   Value: cname.vercel-dns.com
   ```

   Untuk Backend (Railway):
   ```
   Name: api
   Type: CNAME
   Value: railway.app (atau domain yang diberikan Railway)
   ```

   Domain Alias (tanpa www):
   ```
   Name: @
   Type: A
   Value: 76.76.19.21 (Vercel IP)
   ```

3. **Configure di Vercel**
   - Project Settings > Domains
   - Add Domain: `terasice.com`
   - Add Domain: `www.terasice.com`
   - Vercel akan auto-configure SSL

4. **Configure di Railway**
   - Project Settings > Custom Domain
   - Add Domain: `api.terasice.com`
   - Railway akan auto-configure SSL

5. **Update Frontend Config**
   ```env
   VITE_API_URL=https://api.terasice.com/api
   ```

6. **Redeploy Frontend**
   ```bash
   vercel --prod
   ```

## Monitoring

### Setup Error Tracking (Sentry)

```bash
# 1. Create Sentry account
# https://sentry.io

# 2. Create project untuk Node.js

# 3. Install Sentry
cd backend
npm install @sentry/node

# 4. Update server.js
# Tambahkan di awal file:
const Sentry = require('@sentry/node');
Sentry.init({ dsn: process.env.SENTRY_DSN });

# 5. Set environment variable
heroku config:set SENTRY_DSN=https://your-dsn@sentry.io/123456
```

### Health Check

```bash
# Jalankan health check
node scripts/health-check.js
```

### Backup Database

```bash
# Manual backup
bash scripts/backup.sh

# Setup automatic backup di Firebase
# Firestore > Schedules
# Setup daily backup
```

## Troubleshooting

### Backend tidak bisa connect ke Firestore

**Solution:**

1. Check `firebase-key.json` exists
2. Verify `FIREBASE_DB_URL` di `.env`
3. Check Firestore Rules memperbolehkan access
4. Restart backend

### API CORS error

**Solution:**

Update `ALLOWED_ORIGINS` di backend `.env`:

```env
ALLOWED_ORIGINS=https://terasice.com,https://www.terasice.com
```

Redeploy backend.

### Frontend tidak bisa call API

**Solution:**

1. Check `VITE_API_URL` di frontend `.env`
2. Verify backend URL accessible di browser
3. Check CORS headers di backend
4. Check browser console untuk error details

### Slow Performance

**Solution:**

1. Enable caching di nginx/CDN
2. Optimize database queries
3. Setup Redis caching (optional)
4. Monitor dengan Datadog/New Relic

## Cost Estimation

| Service | Cost/Month | Notes |
|---------|-----------|-------|
| Domain | $12-15 | Per tahun |
| Railway | $5-20 | Scaled usage |
| Vercel | Free | Free tier included |
| Netlify | Free | Free tier included |
| Firebase | Free | Free tier Firestore |
| SSL | Free | Auto-included |
| **Total** | **~$20-35** | Minimum setup |

## Next Steps

1. ✅ Setup Firebase
2. ✅ Deploy Backend
3. ✅ Deploy Frontend
4. ✅ Setup Domain
5. ✅ Test all features
6. ✅ Setup monitoring
7. ✅ Launch! 🎉

---

**Need Help?** Check specific guides:
- `SETUP_FIREBASE.md` - Detailed Firebase setup
- `API_DOCUMENTATION.md` - API endpoints reference
- `TROUBLESHOOTING.md` - Common issues & solutions