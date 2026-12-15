import { body } from 'express-validator';

export const updateEnquiryValidator = [
  body('status')
    .optional()
    .isIn(['NEW', 'IN_PROGRESS', 'RESOLVED', 'ARCHIVED'])
    .withMessage('Invalid enquiry status.'),
  body('internalNotes').optional({ values: 'null' }).isString(),
  body('assignToSelf').optional().isBoolean(),
];
