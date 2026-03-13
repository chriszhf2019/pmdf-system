import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

import { securityMiddleware } from './middleware/security';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { httpLogger } from './middleware/httpLogger';
import authRoutes from './routes/supabaseAuthRoutes';
import dashboardRoutes from './routes/supabaseDashboardRoutes';
import activityRoutes from './routes/activityRoutes';
import executionRoutes from './routes/executionRoutes';
import leadRoutes from './routes/leadRoutes';

const app: Application = express();
const PORT = process.env.PORT || 5002;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(httpLogger);

securityMiddleware.forEach(middleware => app.use(middleware));

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/execution', executionRoutes);
app.use('/api/leads', leadRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.get('/', (req, res) => {
  res.json({ message: 'PMDF Management System API (Supabase)' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});