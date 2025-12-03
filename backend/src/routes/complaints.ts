import { Router, Response } from 'express';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { 
  validateCreateComplaint, 
  validateUpdateComplaint,
  validateComplaintId,
  validateActivity,
  validateStatusUpdate,
  validateInternalNote,
  validateAssign,
  validatePriorityUpdate,
  validatePagination
} from '../middleware/validation';
import { complaintCreationLimiter } from '../middleware/rateLimiter';
import { ComplaintRepository } from '../repositories/complaintRepository';
import { ActivityRepository } from '../repositories/activityRepository';
import { ComplaintService } from '../services/complaintService';
import { ComplaintController } from '../controllers/complaintController';
import { registerSSEConnection } from '../lib/sse';

const router = Router();
router.use(requireAuth);

// Initialize dependencies
const complaintRepo = new ComplaintRepository();
const activityRepo = new ActivityRepository();
const complaintService = new ComplaintService(complaintRepo, activityRepo);
const complaintController = new ComplaintController(complaintService);

// Routes
router.get('/', validatePagination, (req, res) => complaintController.list(req, res));
// SSE endpoint for real-time complaint updates (must be before /:id route)
router.get('/:id/stream', (req: AuthRequest, res: Response) => {
  const userId = req.user!.id;
  const complaintId = req.params.id;
  
  // เก็บ connection โดยใช้ key เป็น userId-complaintId
  const connectionKey = `${userId}-${complaintId}`;
  registerSSEConnection(connectionKey, res);
  
  // Handle client disconnect
  req.on('close', () => {
    res.end();
  });
});
router.get('/:id', validateComplaintId, (req, res) => complaintController.getById(req, res));
router.post('/', complaintCreationLimiter, validateCreateComplaint, (req, res) => complaintController.create(req, res));
router.put('/:id', validateUpdateComplaint, (req, res) => complaintController.update(req, res));
router.patch('/:id/status', validateStatusUpdate, (req, res) => complaintController.updateStatus(req, res));
router.patch('/:id/priority', validatePriorityUpdate, (req, res) => complaintController.updatePriority(req, res));
router.put('/:id/assign', validateAssign, (req, res) => complaintController.assign(req, res));
router.post('/:id/activity', (req, res) => complaintController.createActivity(req, res));
router.patch('/:id/activity/:activityId', validateActivity, (req, res) => complaintController.updateActivity(req, res));
router.delete('/:id/activity/:activityId', validateActivity, (req, res) => complaintController.deleteActivity(req, res));
router.post('/:id/internal-note', validateInternalNote, (req, res) => complaintController.createInternalNote(req, res));

export { router as complaintRouter };
