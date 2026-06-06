import express from 'express';
import { DashboardController } from '../controllers/dashboard-controller.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();
const dashboardController = new DashboardController();

router.get('/', auth, dashboardController.getDashboardData.bind(dashboardController));

export default router;
