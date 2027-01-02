import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import authRoutes from './routes/auth';
import servicesRoutes from './routes/services';
import availabilityRoutes from './routes/availability';
import profileRoutes from './routes/profile';
import catalogRoutes from './routes/catalog';
import reservationsRoutes from './routes/reservations';
import favoritesRoutes from './routes/favorites';
import ratingsRoutes from './routes/ratings';
import notificationsRoutes from './routes/notifications';
import directoryRoutes from './routes/directory';
import subscriptionsRoutes from './routes/subscriptions';
import paymentsRoutes from './routes/payments';
import auditRoutes from './routes/audit';
import testersRoutes from './routes/testers';
import pushRoutes from './routes/push';
import professionalRequestRoutes from './routes/professionalRequests';
import professionalClientsRoutes from './routes/professionalClients';
import adminRoutes from './routes/admin';
import featureRoutes from './routes/featureRoutes';
import mediaRoutes from './routes/media';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

// Render runs the app behind a trusted reverse proxy. This lets express-rate-limit
// identify clients correctly from the forwarded address header.
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map(v=>v.trim()).filter(Boolean);
// SameSite=None is required by Render's cross-site deployment. Validate browser
// origins on every mutation so credentialed cookies cannot be abused by CSRF.
app.use((req, res, next) => {
  if (['POST','PUT','PATCH','DELETE'].includes(req.method)) {
    const origin = req.get('origin');
    if (origin && !allowedOrigins.includes(origin)) {
      return res.status(403).json({ success: false, message: 'Origen no autorizado' });
    }
  }
  next();
});
app.use(cors({ origin: (origin, callback) => { if (!origin || allowedOrigins.includes(origin)) return callback(null, true); return callback(new Error('CORS origin not allowed')); }, credentials: true }));
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use('/api/v1', authRoutes);
app.use('/api/v1', profileRoutes);
app.use('/api/v1/services', servicesRoutes);
app.use('/api/v1/availability', availabilityRoutes);
app.use('/api/v1/catalog', catalogRoutes);
app.use('/api/v1/reservations', reservationsRoutes);
app.use('/api/v1/favorites', favoritesRoutes);
app.use('/api/v1/ratings', ratingsRoutes);
app.use('/api/v1/notifications', notificationsRoutes);
app.use('/api/v1/directory', directoryRoutes);
app.use('/api/v1/subscriptions', subscriptionsRoutes);
app.use('/api/v1/payments', paymentsRoutes);
app.use('/api/v1/audit', auditRoutes);
app.use('/api/v1/testers', testersRoutes);
app.use('/api/v1/push', pushRoutes);
app.use('/api/v1/professional-requests', professionalRequestRoutes);
app.use('/api/v1/professional-clients', professionalClientsRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/features', featureRoutes);
app.use('/api/v1/media', mediaRoutes);

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (res.headersSent) return;
  if(err?.code==='LIMIT_FILE_SIZE')return res.status(413).json({success:false,message:'La imagen supera el límite de 3 MB.'});
  if(err?.code==='LIMIT_UNEXPECTED_FILE')return res.status(400).json({success:false,message:'Campo de archivo no válido.'});
  console.error('Unhandled request error:', err);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

export default app;
