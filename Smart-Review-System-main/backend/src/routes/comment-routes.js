import express from 'express';
import { CommentController } from '../controllers/comment-controller.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();
const commentController = new CommentController();

router.get('/', auth, commentController.getByTeam);
router.post('/', auth, commentController.create);

export default router;
