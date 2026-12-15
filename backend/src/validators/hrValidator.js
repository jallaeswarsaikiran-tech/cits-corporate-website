import { body } from 'express-validator';

export const candidateApplicationValidator = [
  body('fullName')
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Full name must be between 2 and 150 characters.'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Valid email address is required.')
    .normalizeEmail(),
  body('phone')
    .trim()
    .matches(/^[+\d\s()-]{7,25}$/)
    .withMessage('Valid phone number is required.'),
  body('address')
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Address is required.'),
  body('education')
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage('Educational qualification is required.'),
  body('skills')
    .notEmpty()
    .withMessage('Technical skills are required.'),
  body('experienceStatus')
    .isIn(['FRESHER', 'EXPERIENCED'])
    .withMessage('Experience status must be FRESHER or EXPERIENCED.'),
  body('yearsOfExperience')
    .optional({ values: 'falsy' })
    .isFloat({ min: 0, max: 50 })
    .withMessage('Years of experience must be a valid number between 0 and 50.'),
  body('jobOpeningId')
    .isInt({ min: 1 })
    .withMessage('A valid job opening must be selected.'),
];

export const jobValidator = [
  body('title').trim().isLength({ min: 2, max: 200 }).withMessage('Job title is required.'),
  body('department').trim().notEmpty().withMessage('Department is required.'),
  body('location').trim().notEmpty().withMessage('Location is required.'),
  body('employmentType')
    .optional()
    .isIn(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP'])
    .withMessage('Invalid employment type.'),
  body('description').trim().isLength({ min: 10 }).withMessage('Job description is required.'),
  body('requirements').isArray().withMessage('Requirements must be an array.'),
  body('responsibilities').isArray().withMessage('Responsibilities must be an array.'),
];

export const applicationStatusValidator = [
  body('status')
    .isIn(['PENDING', 'REVIEWING', 'SHORTLISTED', 'REJECTED', 'SELECTED'])
    .withMessage('Invalid application status.'),
  body('reviewerNotes').optional({ values: 'null' }).isString(),
];
