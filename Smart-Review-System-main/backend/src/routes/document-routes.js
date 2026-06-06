import express from 'express';
import { DocumentController } from '../controllers/document-controller.js';
import { auth, authorize } from '../middleware/auth.js';
import { documentUpload } from '../middleware/upload.js';

const router = express.Router();
const docController = new DocumentController();

/**
 * Document Routes
 */
router.get('/', auth, docController.getDocuments);
router.post('/', auth, authorize('leader', 'admin'), documentUpload.single('file'), docController.upload);
router.get('/:id', auth, docController.getById);
router.delete('/:id', auth, authorize('leader', 'admin'), docController.deleteDocument);

export default router;
