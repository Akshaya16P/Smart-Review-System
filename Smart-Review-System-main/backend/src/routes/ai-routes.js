import express from 'express';
import { AiController } from '../controllers/ai-controller.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();
const aiController = new AiController();

router.post('/similarity', auth, authorize(['ADMIN', 'GUIDE', 'LEADER', 'TEAM_MEMBER']), aiController.runSimilarityCheck);
router.post('/chat', auth, aiController.chat);
router.get('/risk-analysis', auth, authorize(['ADMIN', 'SUPER_ADMIN']), aiController.getRiskAnalysis);

export default router;
