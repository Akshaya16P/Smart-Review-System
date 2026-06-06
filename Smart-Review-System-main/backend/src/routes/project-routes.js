import express from 'express';
import { ProjectController } from '../controllers/project-controller.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();
const projectController = new ProjectController();

router.get('/', auth, projectController.getProject);
router.post('/', auth, projectController.createProject);
router.get('/reports/:id', auth, projectController.getReport);
router.put('/:id', auth, projectController.updateProject);
router.patch('/:id/status', auth, projectController.updateStatus);
router.patch('/:id/timeline', auth, projectController.updateTimeline);
router.put('/:id/timeline', auth, projectController.updateTimeline);
router.patch('/:id/review', auth, projectController.markForReview);

export default router;
