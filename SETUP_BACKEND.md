# Setup Backend - TerasIce

## Prerequisites

```bash
# Node.js 18+
node --version

# npm
npm --version

# Git
git --version
```

## 1. Clone & Setup Repository

```bash
# Clone repository
git clone https://github.com/reldrian12-cmyk/Terasice.git
cd Terasice/backend

# Install dependencies
npm install
```

## 2. Setup Firebase

### A. Create Firebase Project

1. Buka https://console.firebase.google.com
2. Click "Create Project"
3. Nama: `TerasIce`
4. Disable Google Analytics
5. Click "Create Project" dan tunggu selesai

### B. Enable Firestore

1. Di sidebar, click "Firestore Database"
2. Click "Create Database"
3. Select region: `asia-southeast1` (Jakarta)
4. Start in production mode
5. Click "Create"

### C. Deploy Security Rules

1. Di Firestore, buka tab "Rules"
2. Copy seluruh isi dari `backend/firestore.rules`
3. Paste di Firebase Console Rules editor
4. Click "Publish"

### D. Download Service Account Key

1. Buka Project Settings (gear icon di sidebar)
2. Click "Service Accounts" tab
3. Click "Generate new private key"
4. File JSON akan didownload
5. Rename ke `firebase-key.json`
6. Simpan di folder `backend/`

**⚠️ PENTING:** Jangan commit `firebase-key.json` ke GitHub!

Tambahkan ke `.gitignore`:
```
firebase-key.json
.env
```

## 3. Setup Environment Variables

```bash
# Copy template
cp .env.example .env
```

Edit `.env` dan sesuaikan:

```env
# Server
PORT=3000
NODE_ENV=development

# Firebase - dapat dari Firebase Console
FIREBASE_DB_URL=https://terasice.firebaseio.com
FIREBASE_PROJECT_ID=terasice-project

# CORS - untuk local development
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001,http://localhost:5173

# Business Hours
BUSINESS_HOURS_START=09:00
BUSINESS_HOURS_END=22:00
```

## 4. Seed Initial Menu Data

```bash
# Run seed script
npm run seed
```

Output:
```
🌱 Starting menu seeding...
✅ 7 menu items berhasil ditambahkan
```

## 5. Run Locally

```bash
# Development mode dengan auto-reload
npm run dev

# Output:
# ✅ TerasIce API running on port 3000
```

Test API:
```bash
# Terminal baru
curl http://localhost:3000/api/health
# Response: {"status":"ok","timestamp":"2026-05-17T..."}

curl http://localhost:3000/api/menu
# Response: [{"id":"...", "name":"Vanilla Classic", ...}]
```

## 6. Deploy to Production

### Option A: Railway (Recommended)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize
railway init

# Set environment variables
railway variables set FIREBASE_DB_URL=https://terasice.firebaseio.com
railway variables set NODE_ENV=production
railway variables set ALLOWED_ORIGINS=https://terasice.com

# Deploy
railway up

# Get domain
railway open
# Will show: https://api-terasice.railway.app
```

### Option B: Heroku

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create terasice-api

# Set variables
heroku config:set FIREBASE_DB_URL=https://terasice.firebaseio.com
heroku config:set NODE_ENV=production
heroku config:set ALLOWED_ORIGINS=https://terasice.com

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

### Option C: Firebase Cloud Functions

```bash
# Initialize
firebase init functions

# Move server.js ke functions folder
# Update package.json di functions

# Deploy
firebase deploy --only functions
```

## 7. API Endpoints Reference

### Health Check
```bash
GET /api/health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2026-05-17T22:00:00Z"
}
```

### Get Menu
```bash
GET /api/menu
```

Response:
```json
[
  {
    "id": "doc-id",
    "name": "Vanilla Classic",
    "category": "icecream",
    "price": 15000,
    "stock": 50,
    "image": "url",
    "description": "..."
  }
]
```

### Create Order
```bash
POST /api/orders
Content-Type: application/json

{
  "buyerName": "Andi",
  "orderType": "Dine-in",
  "payment": "Cash (Tunai) di kasir",
  "items": [
    {
      "id": "doc-id",
      "name": "Vanilla Classic",
      "price": 15000,
      "qty": 2
    }
  ],
  "total": 30000,
  "timestamp": "2026-05-17T22:00:00Z"
}
```

Response:
```json
{
  "id": "order-doc-id",
  "queueNumber": 5,
  "invoiceNumber": "INV-20260517-0001",
  "status": "pending",
  "createdAt": "2026-05-17T22:00:00Z"
}
```

### Get System Status
```bash
GET /api/status
```

Response:
```json
{
  "status": "online"
}
```

### Get Today's Queue
```bash
GET /api/queue/today
```

Response:
```json
{
  "count": 5,
  "date": "2026-05-17"
}
```

## Troubleshooting

### Error: Cannot find firebase-key.json

**Solution:**
1. Download dari Firebase Console
2. Simpan di folder `backend/`
3. Verify dengan: `ls -la firebase-key.json`

### Error: ALLOWED_ORIGINS not set

**Solution:**
```bash
# Update .env
echo "ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173" >> .env

# Restart server
npm run dev
```

### Error: Firestore rules error

**Solution:**
1. Buka Firebase Console
2. Firestore > Rules
3. Verify rules sudah published
4. Check error message di Firebase Console

### Port 3000 already in use

**Solution:**
```bash
# Use different port
PORT=3001 npm run dev

# Or kill existing process
lsof -ti:3000 | xargs kill -9
```

## Next Steps

1. ✅ Backend running di http://localhost:3000
2. Setup Frontend (lihat SETUP_FRONTEND.md)
3. Deploy Backend to production
4. Deploy Frontend
5. Setup domain

---

Need help? Check logs:
```bash
npm run dev
```