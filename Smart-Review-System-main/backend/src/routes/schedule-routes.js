import express from 'express';
import { ScheduleController } from '../controllers/schedule-controller.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();
const scheduleController = new ScheduleController();

router.get('/', auth, scheduleController.getSchedules);
router.post('/', auth, authorize('admin'), scheduleController.create);

export default router;
