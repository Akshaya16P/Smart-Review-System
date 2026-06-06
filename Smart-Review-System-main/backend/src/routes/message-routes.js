import express from 'express';
import { MessageController } from '../controllers/message-controller.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();
const messageController = new MessageController();

router.get('/', auth, messageController.getByTeam);
router.post('/', auth, messageController.create);

export default router;
