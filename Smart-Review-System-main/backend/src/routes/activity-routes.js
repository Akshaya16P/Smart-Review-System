import express from 'express';
import { ActivityController } from '../controllers/activity-controller.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();
const activityController = new ActivityController();

router.get('/recent', auth, activityController.getRecent);

export default router;
