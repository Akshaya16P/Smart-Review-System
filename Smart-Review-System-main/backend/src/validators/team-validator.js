import { body, param } from 'express-validator';

/**
 * Team Validation Schemas
 * Standardized to snake_case as per Phase 5.
 */
export const createTeamValidator = [
  body('project_title').trim().notEmpty().withMessage('Project title is required').escape(),
  body('project_description').optional().trim().escape(),
  body('problem_statement').optional().trim().escape(),
  body('proposed_solution').optional().trim().escape(),
  // allow either a MongoId or a string id in demo mode
  body('batch_id').custom((val) => {
    
    const isMongo = typeof val === 'string' && /^[0-9a-fA-F]{24}$/.test(val);
    if (!isMongo) throw new Error('Valid batch_id is required');
    return true;
  }),
  body('members').custom((val) => {
    if (!val) throw new Error('Members must be an array of IDs');
    if (!Array.isArray(val)) throw new Error('Members must be an array of IDs');
    
    const ok = val.every(v => typeof v === 'string' && /^[0-9a-fA-F]{24}$/.test(v));
    if (!ok) throw new Error('Each member must be a valid ID');
    return true;
  })
];

export const updateTeamValidator = [
  param('id').isMongoId().withMessage('Invalid team ID'),
  body('project_title').optional().trim().notEmpty().escape(),
  body('status').optional().isIn(['Pending', 'In Progress', 'Needs Revision', 'Completed', 'Archived']),
  body('stage').optional().isInt({ min: 1, max: 7 }),
  body('guide_id').optional().isMongoId().withMessage('Invalid guide_id')
];

export const teamIdValidator = [
  param('id').isMongoId().withMessage('Invalid team ID')
];

