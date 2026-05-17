const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

const serviceAccount = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'backend/firebase-key.json'), 'utf8')
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

const menuItems = [
  {
    name: 'Vanilla Classic',
    category: 'icecream',
    price: 15000,
    stock: 50,
    image: 'https://via.placeholder.com/300x300?text=Vanilla',
    description: 'Es krim vanilla asli dengan topping cokelat'
  },
  {
    name: 'Strawberry Delight',
    category: 'icecream',
    price: 15000,
    stock: 40,
    image: 'https://via.placeholder.com/300x300?text=Strawberry',
    description: 'Es krim strawberry segar'
  },
  {
    name: 'Chocolate Premium',
    category: 'icecream',
    price: 18000,
    stock: 45,
    image: 'https://via.placeholder.com/300x300?text=Chocolate',
    description: 'Es krim cokelat premium'
  },
  {
    name: 'Matcha Green Tea',
    category: 'icecream',
    price: 20000,
    stock: 30,
    image: 'https://via.placeholder.com/300x300?text=Matcha',
    description: 'Es krim matcha hijau pilihan'
  },
  {
    name: 'Rootbeer Float',
    category: 'float',
    price: 22000,
    stock: 35,
    image: 'https://via.placeholder.com/300x300?text=Rootbeer',
    description: 'Minuman float root beer klasik'
  },
  {
    name: 'Strawberry Soda',
    category: 'float',
    price: 20000,
    stock: 40,
    image: 'https://via.placeholder.com/300x300?text=Strawberry+Soda',
    description: 'Float soda strawberry segar'
  },
  {
    name: 'Chocolate Malt',
    category: 'float',
    price: 25000,
    stock: 25,
    image: 'https://via.placeholder.com/300x300?text=Malt',
    description: 'Float malt cokelat lezat'
  }
];

async function seedMenu() {
  try {
    console.log('🌱 Starting menu seeding...');

    const batch = db.batch();
    
    menuItems.forEach((item) => {
      const ref = db.collection('menu').doc();
      batch.set(ref, item);
    });

    await batch.commit();
    console.log(`✅ ${menuItems.length} menu items berhasil ditambahkan`);
    
  } catch (error) {
    console.error('❌ Error seeding menu:', error);
  } finally {
    process.exit(0);
  }
}

seedMenu();