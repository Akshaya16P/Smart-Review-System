import express from 'express';
import { getStudents } from '../controllers/user-controller.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', auth, getStudents);

export default router;
