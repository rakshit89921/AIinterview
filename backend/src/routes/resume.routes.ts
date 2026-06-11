import { Router } from 'express';
import multer from 'multer';
import * as resumeController from '../controllers/resume.controller';
import { authenticate } from '../middleware/auth.middleware';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

const router = Router();

router.use(authenticate);

router.post('/upload', upload.single('resume'), resumeController.uploadResume);

export default router;
