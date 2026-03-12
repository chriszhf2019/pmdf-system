import { Router } from 'express';
import {
  createExecution,
  getExecutionByActivityId,
  updateExecution,
  uploadDocument,
  getDocumentsByActivityId,
  deleteDocument,
} from '../controllers/executionController';
import { auth } from '../middleware/auth';
import { uploadSingle } from '../middleware/upload';

const router = Router();

router.post('/executions', auth, createExecution);
router.get('/executions/:activityId', auth, getExecutionByActivityId);
router.put('/executions/:activityId', auth, updateExecution);
router.post('/documents', auth, uploadSingle, uploadDocument);
router.get('/documents/:activityId', auth, getDocumentsByActivityId);
router.delete('/documents/:id', auth, deleteDocument);

export default router;