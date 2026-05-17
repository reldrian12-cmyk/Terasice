# Firebase Setup - TerasIce

## Complete Firebase Configuration

## 1. Create Firebase Project

### Step 1: Go to Firebase Console
- Open: https://console.firebase.google.com
- Click "Add project"

### Step 2: Project Information
- **Project name:** TerasIce
- **Enable Google Analytics:** NO (uncheck)
- Click "Create project"

### Step 3: Wait for Creation
Wait hingga project siap (±1 minute)

## 2. Setup Firestore Database

### Step 1: Create Database
1. Di sidebar, click "Build" > "Firestore Database"
2. Click "Create database"

### Step 2: Database Configuration
- **Location:** asia-southeast1 (Jakarta)
- **Mode:** Production mode (select security rules mode)
- Click "Create"

### Step 3: Wait for Database
Wait hingga Firestore siap

## 3. Deploy Security Rules

### Step 1: Open Rules Editor
1. Di Firestore, click "Rules" tab
2. You'll see default rules

### Step 2: Copy New Rules
1. Copy entire content dari `backend/firestore.rules`
2. Paste di Firebase Rules editor (replace all)
3. Click "Publish"

### Firestore Rules Explanation

```javascript
// Public: Anyone can read menu
match /menu/{document=**} {
  allow read: if true;
  allow write: if admin;  // Only admin can edit
}

// Public: Anyone can submit orders
match /orders/{document=**} {
  allow read: if true;
  allow create: if request.size['buyerName'] > 0;
  allow update: if admin;  // Only admin can update status
}

// Admin only: Statistics
match /stats/{document=**} {
  allow read, write: if admin;
}
```

## 4. Download Service Account Key

### Step 1: Project Settings
1. Click gear icon ⚙️ (top-right)
2. Click "Project settings"

### Step 2: Service Accounts
1. Click "Service Accounts" tab
2. Select "Node.js"
3. Click "Generate new private key"
4. File `terasice-xxxx.json` akan didownload

### Step 3: Move Key File
```bash
# Rename file
mv terasice-xxxx.json firebase-key.json

# Move to backend folder
mv firebase-key.json /path/to/backend/
```

### ⚠️ SECURITY WARNING
- **NEVER** commit this file to GitHub
- **NEVER** share this file
- Add to `.gitignore`:

```bash
echo "firebase-key.json" >> backend/.gitignore
```

## 5. Get Database URL

### Find Database URL
1. Firestore Database page
2. Lihat di atas collection list
3. Format: `https://terasice-xxxxx.firebaseio.com`

### Update Backend .env
```bash
cd backend
echo "FIREBASE_DB_URL=https://terasice-xxxxx.firebaseio.com" >> .env
```

## 6. Create Initial Collections

### Create Collections via Firebase Console

1. **menu** collection
   ```
   Click "+" > Add collection
   Collection ID: menu
   Click "Auto ID" untuk doc pertama
   Add fields:
   - name (string)
   - category (string)
   - price (number)
   - stock (number)
   - image (string)
   - description (string)
   ```

2. **orders** collection
   ```
   Collection ID: orders
   (Will auto-create when orders submitted)
   ```

3. **queue** collection
   ```
   Collection ID: queue
   (Will auto-create when first order submitted)
   ```

### OR: Seed via Script

```bash
# Run seed script (recommended)
cd backend
npm run seed

# This will create menu items automatically
```

## 7. Enable Indexes (if needed)

Firestore will auto-suggest if needed. Accept suggestions in Firebase Console.

## 8. Backup & Recovery

### Enable Automated Backups
1. Firestore > Schedules
2. Click "Create Schedule"
3. Select daily backup
4. Choose region
5. Enable

## 9. Monitor Usage

### Check Usage
1. Firestore > Usage tab
2. Monitor:
   - Reads per day
   - Writes per day
   - Deletes per day
   - Storage size

### Free Tier Limits
- 50,000 reads/day
- 20,000 writes/day
- 20,000 deletes/day
- 1 GB storage

## 10. Verification

### Test Firebase Connection

```bash
# Go to backend
cd backend

# Run seed (tests Firebase connection)
npm run seed

# Expected output:
# 🌱 Starting menu seeding...
# ✅ 7 menu items berhasil ditambahkan
```

### Test via Firebase Console

1. Firestore > Data tab
2. Check `menu` collection exists
3. Check 7 documents created
4. Verify fields correct

## 11. Firestore Database Structure

```
Firestore
├── menu/
│   ├── doc1 (Vanilla Classic)
│   ├── doc2 (Strawberry Delight)
│   ├── doc3 (Chocolate Premium)
│   ├── doc4 (Matcha Green Tea)
│   ├── doc5 (Rootbeer Float)
│   ├── doc6 (Strawberry Soda)
│   └── doc7 (Chocolate Malt)
│
├── orders/
│   ├── order1
│   │   ├── buyerName: "Andi"
│   │   ├── orderType: "Dine-in"
│   │   ├── payment: "Cash"
│   │   ├── items: [{...}]
│   │   ├── queueNumber: 1
│   │   ├── status: "pending"
│   │   └── createdAt: timestamp
│   └── ...
│
├── queue/
│   └── 2026-05-17: {count: 5}
│
├── invoices/
│   └── 2026-05-17: {count: 1}
│
└── system/
    └── status: {status: "online"}
```

## 12. Troubleshooting

### Error: Project doesn't exist

**Solution:**
1. Verify project ID correct
2. Create new project
3. Check `.env` FIREBASE_DB_URL

### Error: Permission denied

**Solution:**
1. Check firestore.rules published
2. Verify service account key correct
3. Check CORS in backend

### Error: Cannot write to database

**Solution:**
1. Check Firestore Rules allow `create`
2. Verify collection `orders` exists
3. Check service account has permissions

### Error: Too many requests

**Solution:**
1. Check request rate
2. Upgrade Firebase plan if needed
3. Implement caching

## Next Steps

1. ✅ Firebase project created
2. ✅ Firestore database setup
3. ✅ Security rules deployed
4. ✅ Service account key downloaded
5. ✅ Menu data seeded
6. Setup Backend (SETUP_BACKEND.md)
7. Setup Frontend (SETUP_FRONTEND.md)
8. Deploy to production

---

**Firebase Console:** https://console.firebase.google.com

**Firestore Documentation:** https://firebase.google.com/docs/firestore