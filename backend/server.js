import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import { initDB } from './db.js';
import authRoutes from './routes/auth.js';
import menuRoutes from './routes/menu.js';
import orderRoutes from './routes/orders.js';
import tableRoutes from './routes/tables.js';
import inventoryRoutes from './routes/inventory.js';
import deliveryRoutes from './routes/delivery.js';
import aiRoutes from './routes/ai.js';

initDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());
app.set('io', io);

app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/ai', aiRoutes);

app.get('/', (req, res) => res.json({ name: 'AnnaSetu API', status: 'running' }));

// Broadcast helper
app.use((req, res, next) => {
  const original = res.json.bind(res);
  res.json = (data) => {
    if (req.path.startsWith('/api/orders') || req.path.startsWith('/api/tables')) {
      io.emit('update', { path: req.path, method: req.method });
    }
    return original(data);
  };
  next();
});

io.on('connection', socket => {
  console.log('Client connected:', socket.id);
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`✅ AnnaSetu API running on http://localhost:${PORT}`));