import express from 'express';
import { login, refresh, register } from '../controllers/auth-controller.js';

const router = express.Router();

router.post('/login', login);
router.post('/refresh', refresh);
router.post('/register', register);

export default router;
