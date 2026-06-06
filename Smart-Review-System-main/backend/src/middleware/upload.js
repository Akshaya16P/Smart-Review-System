import multer from 'multer';
import { randomUUID } from 'crypto';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';

const uploadRoot = join(process.cwd(), 'uploads', 'documents');

if (!existsSync(uploadRoot)) {
    mkdirSync(uploadRoot, { recursive: true });
}

const allowedMimeTypes = new Set([
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'image/png',
    'image/jpeg',
    'application/zip'
]);

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadRoot),
    filename: (_req, file, cb) => {
        const safeExt = extname(file.originalname).toLowerCase();
        cb(null, `${Date.now()}-${randomUUID()}${safeExt}`);
    }
});

export const documentUpload = multer({
    storage,
    limits: {
        fileSize: 10 * 1024 * 1024
    },
    fileFilter: (_req, file, cb) => {
        if (!allowedMimeTypes.has(file.mimetype)) {
            return cb(new Error('Unsupported file type'));
        }

        cb(null, true);
    }
});
