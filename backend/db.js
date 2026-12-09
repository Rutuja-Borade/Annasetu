import { v4 as uuid } from 'uuid';
import bcrypt from 'bcryptjs';

export const db = {
  users: [],
  menu: [],
  orders: [],
  tables: [],
  inventory: [],
  notifications: []
};

export function initDB() {
  const hash = (p) => bcrypt.hashSync(p, 10);

  db.users = [
    { id: uuid(), name: 'Admin', email: 'admin@annasetu.com', password: hash('admin123'), role: 'admin', wallet: 1000 },
    { id: uuid(), name: 'Ravi Student', email: 'student@annasetu.com', password: hash('student123'), role: 'student', wallet: 500 },
    { id: uuid(), name: 'Chef Kumar', email: 'staff@annasetu.com', password: hash('staff123'), role: 'staff', wallet: 0 },
    { id: uuid(), name: 'Runner Singh', email: 'runner@annasetu.com', password: hash('runner123'), role: 'runner', wallet: 0 }
  ];

  db.menu = [
    { id: uuid(), name: 'Masala Dosa', price: 60, category: 'South Indian', veg: true, available: true, prepTime: 8, image: '🥞' },
    { id: uuid(), name: 'Veg Biryani', price: 120, category: 'Main Course', veg: true, available: true, prepTime: 15, image: '🍛' },
    { id: uuid(), name: 'Chicken Biryani', price: 180, category: 'Main Course', veg: false, available: true, prepTime: 18, image: '🍗' },
    { id: uuid(), name: 'Paneer Butter Masala', price: 150, category: 'North Indian', veg: true, available: true, prepTime: 12, image: '🍲' },
    { id: uuid(), name: 'Idli Sambar', price: 40, category: 'South Indian', veg: true, available: true, prepTime: 5, image: '🍚' },
    { id: uuid(), name: 'Cold Coffee', price: 50, category: 'Beverages', veg: true, available: true, prepTime: 3, image: '🥤' },
    { id: uuid(), name: 'Samosa', price: 20, category: 'Snacks', veg: true, available: true, prepTime: 4, image: '🥟' },
    { id: uuid(), name: 'Veg Fried Rice', price: 90, category: 'Chinese', veg: true, available: true, prepTime: 10, image: '🍚' }
  ];

  db.tables = Array.from({ length: 12 }, (_, i) => ({
    id: uuid(),
    number: i + 1,
    capacity: i % 3 === 0 ? 6 : 4,
    status: 'available',
    reservedBy: null,
    reservedUntil: null,
    qrCode: `TABLE-${i + 1}-${uuid().slice(0, 8)}`
  }));

  db.inventory = [
    { id: uuid(), item: 'Rice', quantity: 50, unit: 'kg', threshold: 10 },
    { id: uuid(), item: 'Wheat Flour', quantity: 30, unit: 'kg', threshold: 8 },
    { id: uuid(), item: 'Paneer', quantity: 5, unit: 'kg', threshold: 3 },
    { id: uuid(), item: 'Chicken', quantity: 8, unit: 'kg', threshold: 5 },
    { id: uuid(), item: 'Tomatoes', quantity: 20, unit: 'kg', threshold: 5 },
    { id: uuid(), item: 'Onions', quantity: 25, unit: 'kg', threshold: 5 },
    { id: uuid(), item: 'Milk', quantity: 15, unit: 'L', threshold: 5 },
    { id: uuid(), item: 'Coffee Powder', quantity: 4, unit: 'kg', threshold: 2 }
  ];
}