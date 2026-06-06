import express from 'express';
import { TeamController } from '../controllers/team-controller.js';
import { createTeamValidator, updateTeamValidator, teamIdValidator } from '../validators/team-validator.js';
import { validate } from '../middleware/validate.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();
const teamController = new TeamController();

/**
 * Team Routes
 */
router.get('/', auth, teamController.getTeams);
router.get('/:id', auth, teamIdValidator, validate, teamController.getTeamById);
router.post('/', auth, authorize('admin'), createTeamValidator, validate, teamController.createTeam);
router.put('/:id', auth, authorize('admin', 'guide'), updateTeamValidator, validate, teamController.updateTeam);

export default router;
