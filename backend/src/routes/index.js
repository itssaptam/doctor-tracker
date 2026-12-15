import { Router } from 'express';
import mongoose from 'mongoose';
import { requireAuth, requireRole } from '../middleware/auth.js';
import authRoutes from './auth.routes.js';
import doctorRoutes from './doctor.routes.js';
import patientRoutes from './patient.routes.js';
import statsRoutes from './stats.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'up' : 'down' });
});

router.use('/auth', authRoutes);

// Everything below requires a signed-in admin.
router.use(requireAuth, requireRole('admin'));
router.use('/doctors', doctorRoutes);
router.use('/patients', patientRoutes);
router.use('/stats', statsRoutes);

export default router;
