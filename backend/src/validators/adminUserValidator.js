import { body } from 'express-validator';

const VALID_ROLES = ['SUPER_ADMIN', 'CONTENT_MANAGER', 'HR_MANAGER', 'ENQUIRY_MANAGER'];

export const createAdminValidator = [
  body('fullName')
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Full name must be between 2 and 150 characters.'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Valid email is required.')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8, max: 100 })
    .withMessage('Password must be at least 8 characters long.'),
  body('roles')
    .isArray({ min: 1 })
    .withMessage('At least one role is required.')
    .custom((roles) => roles.every((r) => VALID_ROLES.includes(r)))
    .withMessage('Invalid role provided.'),
];

export const updateAdminValidator = [
  body('fullName').optional().trim().isLength({ min: 2, max: 150 }),
  body('password').optional({ values: 'falsy' }).isLength({ min: 8, max: 100 }),
  body('isDisabled').optional().isBoolean(),
  body('roles')
    .optional()
    .isArray({ min: 1 })
    .custom((roles) => roles.every((r) => VALID_ROLES.includes(r)))
    .withMessage('Invalid role provided.'),
];

export const updateRolePermissionsValidator = [
  body('permissions')
    .isArray()
    .withMessage('Permissions must be an array of permission codes.'),
];
