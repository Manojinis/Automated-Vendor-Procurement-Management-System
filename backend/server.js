import express from 'express';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

import supplierRoutes from './routes/supplierRoutes.js';
import materialRoutes from './routes/materialRoutes.js';
import purchaseRequestRoutes from './routes/purchaseRequestRoutes.js';
import quotationRoutes from './routes/quotationRoutes.js';
import purchaseOrderRoutes from './routes/purchaseOrderRoutes.js';
import deliveryRoutes from './routes/deliveryRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import dbViewerRoute from './routes/dbViewerRoute.js';
import authRoutes from './routes/authRoutes.js';

// Routes Placeholder
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API is running' });
});

app.use('/', dbViewerRoute);
app.use('/api/auth', authRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/purchase-requests', purchaseRequestRoutes);
app.use('/api/quotations', quotationRoutes);
app.use('/api/purchase-orders', purchaseOrderRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/analytics', analyticsRoutes);

const PORT = process.env.PORT || 5188;
const frontend = fileURLToPath(new URL('../frontend/dist/', import.meta.url));
app.use(express.static(frontend));
app.get('/{*page}', (req, res) => res.sendFile('index.html', { root: frontend }));
app.listen(PORT, '127.0.0.1', () => console.log('Project running at http://127.0.0.1:' + PORT));
