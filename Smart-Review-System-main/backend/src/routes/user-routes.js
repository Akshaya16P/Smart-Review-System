import express from 'express';
import { getUsers, getStudents, createUser, deleteUser } from '../controllers/user-controller.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', auth, getUsers);
router.post('/', auth, authorize(['ADMIN', 'SUPER_ADMIN']), createUser);
router.delete('/:id', auth, authorize(['ADMIN', 'SUPER_ADMIN']), deleteUser);

export default router;
