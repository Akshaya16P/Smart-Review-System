import express from 'express';
import { BatchController } from '../controllers/batch-controller.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();
const batchController = new BatchController();

/**
 * Batch Routes
 */
router.get('/', auth, batchController.getBatches);
router.get('/active', auth, batchController.getActive);
router.post('/', auth, authorize('admin'), batchController.create);

export default router;
