import { body } from 'express-validator';

export const updateContentValidator = [
  body('title').trim().notEmpty().withMessage('Title is required.'),
  body('subtitle').optional({ values: 'null' }).isString(),
  body('body').optional({ values: 'null' }).isString(),
  body('isPublished').optional().isBoolean(),
];

export const serviceValidator = [
  body('title').trim().isLength({ min: 2, max: 180 }).withMessage('Service title is required.'),
  body('shortDescription')
    .trim()
    .isLength({ min: 5 })
    .withMessage('Short description is required.'),
  body('technologies').isArray().withMessage('Technologies must be an array.'),
];

export const projectValidator = [
  body('title').trim().isLength({ min: 2, max: 200 }).withMessage('Project title is required.'),
  body('category').trim().notEmpty().withMessage('Category is required.'),
  body('description').trim().isLength({ min: 5 }).withMessage('Description is required.'),
  body('pipelineStatus')
    .optional()
    .isIn(['PLANNING', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD'])
    .withMessage('Invalid pipeline status.'),
];

export const projectStatusValidator = [
  body('pipelineStatus')
    .isIn(['PLANNING', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD'])
    .withMessage('Valid pipeline status is required.'),
];

export const galleryValidator = [
  body('title').trim().notEmpty().withMessage('Gallery title is required.'),
  body('category').trim().notEmpty().withMessage('Gallery category is required.'),
];

export const pressReleaseValidator = [
  body('title').trim().isLength({ min: 3, max: 255 }).withMessage('Headline is required.'),
  body('summary').trim().isLength({ min: 5 }).withMessage('Summary is required.'),
  body('content').trim().isLength({ min: 10 }).withMessage('Article content is required.'),
];

export const clientPartnerValidator = [
  body('name').trim().isLength({ min: 2, max: 200 }).withMessage('Organization name is required.'),
  body('type').isIn(['CLIENT', 'PARTNER']).withMessage('Type must be CLIENT or PARTNER.'),
  body('category').trim().notEmpty().withMessage('Category is required.'),
  body('description').trim().isLength({ min: 5 }).withMessage('Description is required.'),
];
