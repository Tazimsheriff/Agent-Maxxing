import { createClient } from '@libsql/client';
import path from 'path';
import fs from 'fs';

const rawDbPath = process.env.DATABASE_PATH || path.join('data', 'ecommerce.db');
const DB_PATH = path.isAbsolute(rawDbPath) ? rawDbPath : path.resolve(process.cwd(), rawDbPath);

// Ensure directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

console.log(`🌱 Seeding Expanded Multi-Year SQLite database via @libsql/client at: ${DB_PATH}`);

const formattedPath = DB_PATH.replace(/\\/g, '/');
const url = `file:${formattedPath}`;

const client = createClient({ url });

// Helper to pick random element
const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
// Helper for random number in range
const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomFloat = (min: number, max: number, decimals = 2) => Number((Math.random() * (max - min) + min).toFixed(decimals));

// Helper for generating random dates between 2024-01-01 and 2026-07-31
function randomDate(start = new Date(2024, 0, 1), end = new Date(2026, 6, 31)): string {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().split('T')[0];
}

async function seed() {
  // Drop existing tables safely
  await client.execute(`DROP TABLE IF EXISTS inventory;`);
  await client.execute(`DROP TABLE IF EXISTS order_items;`);
  await client.execute(`DROP TABLE IF EXISTS orders;`);
  await client.execute(`DROP TABLE IF EXISTS products;`);
  await client.execute(`DROP TABLE IF EXISTS customers;`);

  // 1. Customers Table (with City, Country, Segment, LTV)
  await client.execute(`
    CREATE TABLE customers (
      customer_id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      region TEXT NOT NULL,
      country TEXT NOT NULL,
      city TEXT NOT NULL,
      segment TEXT NOT NULL,
      created_at DATE NOT NULL
    );
  `);

  // 2. Products Table (with Margin %, Cost, Supplier Rating, Discount Rate)
  await client.execute(`
    CREATE TABLE products (
      product_id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      cost REAL NOT NULL,
      margin_pct REAL NOT NULL,
      supplier_rating REAL NOT NULL,
      discount_rate REAL NOT NULL DEFAULT 0.0
    );
  `);

  // 3. Orders Table (with Tax, Shipping, Discount, Delivery Days, Payment Method)
  await client.execute(`
    CREATE TABLE orders (
      order_id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      order_date DATE NOT NULL,
      subtotal REAL NOT NULL,
      tax_amount REAL NOT NULL,
      shipping_cost REAL NOT NULL,
      discount_amount REAL NOT NULL DEFAULT 0.0,
      total_amount REAL NOT NULL,
      status TEXT CHECK(status IN ('completed', 'processing', 'shipped', 'cancelled', 'returned')) NOT NULL,
      payment_method TEXT NOT NULL,
      delivery_days INTEGER NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
    );
  `);

  // 4. Order Items Table (with Discount Applied)
  await client.execute(`
    CREATE TABLE order_items (
      item_id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      discount_applied REAL NOT NULL DEFAULT 0.0,
      FOREIGN KEY (order_id) REFERENCES orders(order_id),
      FOREIGN KEY (product_id) REFERENCES products(product_id)
    );
  `);

  // 5. Inventory Table (with Supplier Name, Last Restocked, Holding Cost)
  await client.execute(`
    CREATE TABLE inventory (
      inventory_id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER UNIQUE NOT NULL,
      warehouse_location TEXT NOT NULL,
      stock_quantity INTEGER NOT NULL,
      reorder_level INTEGER NOT NULL,
      supplier_name TEXT NOT NULL,
      last_restocked_date DATE NOT NULL,
      unit_holding_cost REAL NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(product_id)
    );
  `);

  // --- SEED PRODUCTS (30 Expanded Products across 6 Categories) ---
  const productsCatalog = [
    // Electronics
    { name: 'Quantum Pro Laptop 15"', category: 'Electronics', price: 1499.99, cost: 950.0, rating: 4.8 },
    { name: 'UltraSound ANC Headphones', category: 'Electronics', price: 299.99, cost: 140.0, rating: 4.6 },
    { name: 'Curved Gaming Monitor 34"', category: 'Electronics', price: 699.99, cost: 420.0, rating: 4.7 },
    { name: '4K Ultra HD Webcam Pro', category: 'Electronics', price: 119.99, cost: 45.0, rating: 4.3 },
    { name: 'Studio Condenser Microphone', category: 'Electronics', price: 159.99, cost: 65.0, rating: 4.5 },
    { name: 'VR Headset Spatial X', category: 'Electronics', price: 899.99, cost: 550.0, rating: 4.4 },

    // Accessories
    { name: 'ErgoFit Mechanical Keyboard', category: 'Accessories', price: 129.99, cost: 55.0, rating: 4.7 },
    { name: 'Precision Wireless Laser Mouse', category: 'Accessories', price: 79.99, cost: 30.0, rating: 4.5 },
    { name: 'Thunderbolt 4 Docking Station', category: 'Accessories', price: 199.99, cost: 85.0, rating: 4.6 },
    { name: 'Portable SSD Drive 2TB', category: 'Accessories', price: 179.99, cost: 90.0, rating: 4.8 },
    { name: 'USB-C Fast Multi-Charger 100W', category: 'Accessories', price: 49.99, cost: 18.0, rating: 4.4 },

    // Wearables
    { name: 'Smart Fitness Watch Ultra', category: 'Wearables', price: 249.99, cost: 110.0, rating: 4.6 },
    { name: 'HealthRing Biometric Monitor', category: 'Wearables', price: 199.99, cost: 80.0, rating: 4.2 },
    { name: 'GPS Sport Smartwatch Pro', category: 'Wearables', price: 349.99, cost: 160.0, rating: 4.7 },
    { name: 'Smart Audio Glasses Lens', category: 'Wearables', price: 189.99, cost: 75.0, rating: 4.1 },

    // Furniture
    { name: 'Leather Executive Desk Chair', category: 'Furniture', price: 389.99, cost: 190.0, rating: 4.5 },
    { name: 'Motorized Standing Desk 60"', category: 'Furniture', price: 549.99, cost: 280.0, rating: 4.8 },
    { name: 'Ergonomic Footrest Cushion', category: 'Furniture', price: 39.99, cost: 12.0, rating: 4.3 },
    { name: 'LED Desk Lamp with Wireless Charging', category: 'Furniture', price: 59.99, cost: 22.0, rating: 4.6 },

    // Smart Home
    { name: 'Smart Home Ambient Light Strip', category: 'Smart Home', price: 79.99, cost: 30.0, rating: 4.4 },
    { name: 'Smart Video Doorbell Pro', category: 'Smart Home', price: 149.99, cost: 60.0, rating: 4.5 },
    { name: 'Smart Climate Thermostat', category: 'Smart Home', price: 179.99, cost: 75.0, rating: 4.7 },
    { name: 'Robotic Vacuum & Mop Cleaner', category: 'Smart Home', price: 499.99, cost: 230.0, rating: 4.6 },
    { name: 'Smart Security Camera 2K', category: 'Smart Home', price: 89.99, cost: 35.0, rating: 4.3 },

    // Software & Cloud
    { name: 'Cloud Backup Enterprise Annual', category: 'Software', price: 199.99, cost: 20.0, rating: 4.9 },
    { name: 'AI Business Analytics Suite', category: 'Software', price: 499.99, cost: 50.0, rating: 4.9 },
    { name: 'CyberSecurity Shield Suite', category: 'Software', price: 149.99, cost: 15.0, rating: 4.8 },
    { name: 'Design Pro Vector Editor', category: 'Software', price: 299.99, cost: 30.0, rating: 4.7 },
  ];

  for (const p of productsCatalog) {
    const margin = randomFloat(((p.price - p.cost) / p.price) * 100, ((p.price - p.cost) / p.price) * 100);
    const discount = randomFloat(0, 15);
    await client.execute({
      sql: `INSERT INTO products (name, category, price, cost, margin_pct, supplier_rating, discount_rate) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [p.name, p.category, p.price, p.cost, margin, p.rating, discount],
    });
  }

  // --- SEED CUSTOMERS (60 Realistic Customers across Regions & Segments) ---
  const firstNames = ['Alice', 'Bob', 'Charlie', 'Diana', 'Ethan', 'Fiona', 'George', 'Hannah', 'Ian', 'Julia', 'Kevin', 'Laura', 'Michael', 'Nina', 'Oliver', 'Paula', 'Quinn', 'Rachel', 'Samuel', 'Tina'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzales', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore'];
  const regions = [
    { region: 'North America', country: 'USA', cities: ['New York', 'Los Angeles', 'Chicago', 'Austin', 'Seattle', 'Toronto'] },
    { region: 'Europe', country: 'Germany', cities: ['Berlin', 'Munich', 'London', 'Paris', 'Amsterdam', 'Zurich'] },
    { region: 'Asia Pacific', country: 'Japan', cities: ['Tokyo', 'Singapore', 'Sydney', 'Seoul', 'Bengaluru'] },
    { region: 'Latin America', country: 'Brazil', cities: ['São Paulo', 'Mexico City', 'Buenos Aires', 'Bogotá'] },
  ];
  const segments = ['Consumer', 'Enterprise', 'Small Business'];

  for (let i = 1; i <= 60; i++) {
    const fn = pick(firstNames);
    const ln = pick(lastNames);
    const name = `${fn} ${ln}`;
    const email = `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@example.com`;
    const regObj = pick(regions);
    const city = pick(regObj.cities);
    const segment = pick(segments);
    const joinDate = randomDate(new Date(2024, 0, 1), new Date(2026, 5, 30));

    await client.execute({
      sql: `INSERT INTO customers (name, email, region, country, city, segment, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [name, email, regObj.region, regObj.country, city, segment, joinDate],
    });
  }

  // --- SEED INVENTORY (for all 30 products) ---
  const warehouses = ['Warehouse Alpha - NY', 'Warehouse Beta - TX', 'Warehouse Gamma - CA', 'Warehouse Delta - UK', 'Warehouse Epsilon - SG'];
  const suppliers = ['GlobalTech Supply', 'Nexus Logistics', 'Apex Components', 'Vanguard Electronics', 'Horizon Distribution'];

  for (let prodId = 1; prodId <= productsCatalog.length; prodId++) {
    const warehouse = pick(warehouses);
    const stock = randomInt(15, 600);
    const reorder = randomInt(20, 100);
    const supplier = pick(suppliers);
    const restocked = randomDate(new Date(2025, 6, 1), new Date(2026, 6, 30));
    const holdingCost = randomFloat(1.5, 12.0);

    await client.execute({
      sql: `INSERT INTO inventory (product_id, warehouse_location, stock_quantity, reorder_level, supplier_name, last_restocked_date, unit_holding_cost) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [prodId, warehouse, stock, reorder, supplier, restocked, holdingCost],
    });
  }

  // --- SEED ORDERS & ORDER ITEMS (200 Orders spanning 2024 - 2026) ---
  const paymentMethods = ['Credit Card', 'PayPal', 'Wire Transfer', 'Apple Pay', 'Crypto'];
  const statuses = ['completed', 'completed', 'completed', 'shipped', 'processing', 'cancelled', 'returned'];

  for (let oIdx = 1; oIdx <= 200; oIdx++) {
    const customerId = randomInt(1, 60);
    const orderDate = randomDate(new Date(2024, 0, 1), new Date(2026, 6, 30));
    const status = pick(statuses);
    const payment = pick(paymentMethods);
    const deliveryDays = status === 'completed' || status === 'shipped' ? randomInt(1, 7) : 0;

    // Pick 1 to 4 distinct items for this order
    const itemCount = randomInt(1, 4);
    const chosenProductIds = new Set<number>();
    while (chosenProductIds.size < itemCount) {
      chosenProductIds.add(randomInt(1, productsCatalog.length));
    }

    let subtotal = 0;
    const orderItemsToInsert = [];

    for (const prodId of Array.from(chosenProductIds)) {
      const prod = productsCatalog[prodId - 1];
      const qty = randomInt(1, 5);
      const unitPrice = prod.price;
      const discount = randomFloat(0, prod.price * 0.1);
      const lineTotal = qty * (unitPrice - discount);
      subtotal += lineTotal;

      orderItemsToInsert.push({ prodId, qty, unitPrice, discount });
    }

    const taxAmount = Number((subtotal * 0.08).toFixed(2));
    const shippingCost = subtotal > 300 ? 0 : 15.0;
    const discountAmount = randomFloat(0, 25.0);
    const totalAmount = Number((subtotal + taxAmount + shippingCost - discountAmount).toFixed(2));

    const res = await client.execute({
      sql: `INSERT INTO orders (customer_id, order_date, subtotal, tax_amount, shipping_cost, discount_amount, total_amount, status, payment_method, delivery_days) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [customerId, orderDate, subtotal, taxAmount, shippingCost, discountAmount, totalAmount, status, payment, deliveryDays],
    });

    const orderId = Number(res.lastInsertRowid);

    for (const item of orderItemsToInsert) {
      await client.execute({
        sql: `INSERT INTO order_items (order_id, product_id, quantity, unit_price, discount_applied) VALUES (?, ?, ?, ?, ?)`,
        args: [orderId, item.prodId, item.qty, item.unitPrice, item.discount],
      });
    }
  }

  console.log('✅ Expanded Multi-Year SQLite Database seeded successfully with 2024-2026 data!');
}

seed().catch((e) => {
  console.error('Seeding error:', e);
  process.exit(1);
});
