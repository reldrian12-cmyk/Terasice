const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const admin = require('firebase-admin');
require('dotenv').config();

// Initialize Firebase
const serviceAccount = require('./firebase-key.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: process.env.FIREBASE_DB_URL
});

const db = admin.firestore();
const app = express();

// ============ MIDDLEWARE ============

// Security
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || 'http://localhost:3000',
  credentials: true
}));

// Body parser
app.use(express.json({ limit: '10kb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Terlalu banyak request, coba lagi nanti'
});
app.use('/api/', limiter);

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// ============ UTILITY FUNCTIONS ============

function validateOrder(data) {
  const errors = [];

  if (!data.buyerName || data.buyerName.trim().length === 0) {
    errors.push('Nama pemesan harus diisi');
  }

  if (!['Dine-in', 'Takeaway'].includes(data.orderType)) {
    errors.push('Tipe pesanan tidak valid');
  }

  if (!['Cash (Tunai) di kasir', 'QRIS'].includes(data.payment)) {
    errors.push('Metode pembayaran tidak valid');
  }

  if (!Array.isArray(data.items) || data.items.length === 0) {
    errors.push('Minimal harus ada 1 item');
  }

  if (typeof data.total !== 'number' || data.total <= 0) {
    errors.push('Total harus lebih dari 0');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

async function getNextQueueNumber(date) {
  const dateStr = date.toISOString().split('T')[0];
  const queueRef = db.collection('queue').doc(dateStr);
  
  const doc = await queueRef.get();
  let nextNumber = 1;

  if (doc.exists) {
    nextNumber = doc.data().count + 1;
  }

  await queueRef.set({
    count: nextNumber,
    date: date
  }, { merge: true });

  return nextNumber;
}

async function getInvoiceNumber() {
  const today = new Date().toISOString().split('T')[0];
  const counterRef = db.collection('invoices').doc(today);
  
  const doc = await counterRef.get();
  let nextNumber = 1;

  if (doc.exists) {
    nextNumber = doc.data().count + 1;
  }

  await counterRef.set({
    count: nextNumber
  }, { merge: true });

  return `INV-${today.replace(/-/g, '')}-${String(nextNumber).padStart(4, '0')}`;
}

// ============ API ROUTES ============

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/status', async (req, res) => {
  try {
    const statusDoc = await db.collection('system').doc('status').get();
    const status = statusDoc.exists ? statusDoc.data() : { status: 'online' };
    
    res.json(status);
  } catch (error) {
    console.error('Error fetching status:', error);
    res.status(500).json({ error: 'Failed to fetch status' });
  }
});

app.get('/api/menu', async (req, res) => {
  try {
    const snapshot = await db.collection('menu').orderBy('name').get();
    const menu = [];

    snapshot.forEach(doc => {
      menu.push({
        id: doc.id,
        ...doc.data()
      });
    });

    res.json(menu);
  } catch (error) {
    console.error('Error fetching menu:', error);
    res.status(500).json({ error: 'Failed to fetch menu' });
  }
});

app.get('/api/queue/today', async (req, res) => {
  try {
    const dateStr = new Date().toISOString().split('T')[0];
    const queueDoc = await db.collection('queue').doc(dateStr).get();
    
    const count = queueDoc.exists ? queueDoc.data().count : 0;
    
    res.json({ count, date: dateStr });
  } catch (error) {
    console.error('Error fetching queue:', error);
    res.status(500).json({ error: 'Failed to fetch queue' });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { buyerName, orderType, payment, items, total, timestamp } = req.body;

    const validation = validateOrder({
      buyerName,
      orderType,
      payment,
      items,
      total
    });

    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Validasi gagal',
        details: validation.errors
      });
    }

    const orderDate = new Date(timestamp);
    const queueNumber = await getNextQueueNumber(orderDate);
    const invoiceNumber = await getInvoiceNumber();

    const orderData = {
      buyerName,
      orderType,
      payment,
      items,
      total,
      queueNumber,
      invoiceNumber,
      status: 'pending',
      createdAt: admin.firestore.Timestamp.now(),
      updatedAt: admin.firestore.Timestamp.now(),
      notes: ''
    };

    const docRef = await db.collection('orders').add(orderData);

    for (const item of items) {
      const menuRef = db.collection('menu').doc(item.id);
      await menuRef.update({
        stock: admin.firestore.FieldValue.increment(-item.qty)
      });
    }

    res.status(201).json({
      id: docRef.id,
      queueNumber,
      invoiceNumber,
      ...orderData,
      createdAt: orderData.createdAt.toDate(),
      updatedAt: orderData.updatedAt.toDate()
    });

  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

app.get('/api/orders/:id', async (req, res) => {
  try {
    const doc = await db.collection('orders').doc(req.params.id).get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const data = doc.data();
    res.json({
      id: doc.id,
      ...data,
      createdAt: data.createdAt.toDate(),
      updatedAt: data.updatedAt.toDate()
    });

  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

app.get('/api/orders', async (req, res) => {
  try {
    const { date, status, limit = 50 } = req.query;
    let query = db.collection('orders');

    if (date) {
      const startDate = new Date(`${date}T00:00:00Z`);
      const endDate = new Date(`${date}T23:59:59Z`);
      query = query
        .where('createdAt', '>=', admin.firestore.Timestamp.fromDate(startDate))
        .where('createdAt', '<=', admin.firestore.Timestamp.fromDate(endDate));
    }

    if (status) {
      query = query.where('status', '==', status);
    }

    query = query.orderBy('createdAt', 'desc').limit(parseInt(limit));
    const snapshot = await query.get();
    const orders = [];

    snapshot.forEach(doc => {
      const data = doc.data();
      orders.push({
        id: doc.id,
        ...data,
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate()
      });
    });

    res.json(orders);

  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

app.patch('/api/orders/:id', async (req, res) => {
  try {
    const { status, notes } = req.body;
    const validStatuses = ['pending', 'processing', 'ready', 'completed', 'cancelled'];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const updateData = {
      updatedAt: admin.firestore.Timestamp.now()
    };

    if (status) updateData.status = status;
    if (notes !== undefined) updateData.notes = notes;

    await db.collection('orders').doc(req.params.id).update(updateData);

    const doc = await db.collection('orders').doc(req.params.id).get();
    const data = doc.data();

    res.json({
      id: doc.id,
      ...data,
      createdAt: data.createdAt.toDate(),
      updatedAt: data.updatedAt.toDate()
    });

  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({ error: 'Failed to update order' });
  }
});

app.get('/api/stats', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const startDate = new Date(`${today}T00:00:00Z`);
    const endDate = new Date(`${today}T23:59:59Z`);

    const ordersSnapshot = await db.collection('orders')
      .where('createdAt', '>=', admin.firestore.Timestamp.fromDate(startDate))
      .where('createdAt', '<=', admin.firestore.Timestamp.fromDate(endDate))
      .get();

    let totalRevenue = 0;
    let orderCount = 0;
    const statusCounts = {
      pending: 0,
      processing: 0,
      ready: 0,
      completed: 0,
      cancelled: 0
    };

    ordersSnapshot.forEach(doc => {
      const data = doc.data();
      totalRevenue += data.total || 0;
      orderCount += 1;
      statusCounts[data.status]++;
    });

    res.json({
      date: today,
      totalRevenue,
      orderCount,
      statusCounts
    });

  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ TerasIce API running on port ${PORT}`);
});