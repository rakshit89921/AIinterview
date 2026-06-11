import { Router } from 'express';
import * as interviewController from '../controllers/interview.controller';
import * as evaluationController from '../controllers/evaluation.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Interview sessions
router.post('/', interviewController.createSession);
router.post('/custom', interviewController.createCustomSession);
router.get('/', interviewController.getUserSessions);
router.get('/analytics', interviewController.getAnalytics);
router.get('/:id', interviewController.getSession);

// Answers
router.post('/:id/answers', interviewController.saveAnswer);

// Evaluation
router.post('/:id/evaluate', evaluationController.evaluateSession);

export default router;
