import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import session from 'express-session';

dotenv.config();

import { connectDB } from './config/database';
import { securityMiddleware } from './middleware/security';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { httpLogger } from './middleware/httpLogger';
import { csrfProtection, attachCsrfToken, generateSessionSecret } from './middleware/csrf';
import { specs } from './config/swagger';
import swaggerUi from 'swagger-ui-express';
import authRoutes from './routes/authRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import activityRoutes from './routes/activityRoutes';
import executionRoutes from './routes/executionRoutes';
import leadRoutes from './routes/leadRoutes';

const app: Application = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || generateSessionSecret(),
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 3600000,
  },
}));
app.use(httpLogger);
app.use(csrfProtection);
app.use(...securityMiddleware);

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/execution', executionRoutes);
app.use('/api/leads', leadRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.get('/', (req, res) => {
  res.json({ message: 'PMDF Management System API' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});