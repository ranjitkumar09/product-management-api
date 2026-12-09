import { body, query, param, validationResult } from 'express-validator';

const VALID_CATEGORIES = ['electronics', 'clothing', 'food', 'books', 'other'];
const VALID_STATUSES = ['active', 'inactive', 'discontinued'];

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(err => err.msg).join('; ');
    return res.status(400).json({ success: false, data: null, error: errorMessages });
  }
  next();
};

export const validateCreate = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('name is required and must be a non-empty string')
    .isString()
    .withMessage('name must be a string'),
  body('sku')
    .trim()
    .notEmpty()
    .withMessage('sku is required and must be a non-empty string')
    .isString()
    .withMessage('sku must be a string'),
  body('description')
    .optional()
    .isString()
    .withMessage('description must be a string'),
  body('category')
    .optional()
    .isIn(VALID_CATEGORIES)
    .withMessage(`category must be one of: ${VALID_CATEGORIES.join(', ')}`),
  body('price')
    .isFloat({ gt: 0 })
    .withMessage('price must be a positive number')
    .custom(value => {
      if (!Number.isInteger(Number(value) * 100)) {
        throw new Error('price must have at most 2 decimal places');
      }
      return true;
    }),
  body('stock')
    .optional({ nullable: true })
    .isInt({ min: 0 })
    .withMessage('stock must be a non-negative integer'),
  body('status')
    .optional()
    .isIn(VALID_STATUSES)
    .withMessage(`status must be one of: ${VALID_STATUSES.join(', ')}`),
  handleValidationErrors
];

export const validateUpdate = [
  param('id')
    .isUUID()
    .withMessage('Invalid product ID format'),
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('name must be a non-empty string')
    .isString()
    .withMessage('name must be a string'),
  body('sku')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('sku must be a non-empty string')
    .isString()
    .withMessage('sku must be a string'),
  body('description')
    .optional()
    .isString()
    .withMessage('description must be a string'),
  body('category')
    .optional()
    .isIn(VALID_CATEGORIES)
    .withMessage(`category must be one of: ${VALID_CATEGORIES.join(', ')}`),
  body('price')
    .optional({ nullable: true })
    .isFloat({ gt: 0 })
    .withMessage('price must be a positive number')
    .custom(value => {
      if (value !== undefined && value !== null && !Number.isInteger(Number(value) * 100)) {
        throw new Error('price must have at most 2 decimal places');
      }
      return true;
    }),
  body('stock')
    .optional({ nullable: true })
    .isInt({ min: 0 })
    .withMessage('stock must be a non-negative integer'),
  body('status')
    .optional()
    .isIn(VALID_STATUSES)
    .withMessage(`status must be one of: ${VALID_STATUSES.join(', ')}`),
  handleValidationErrors
];

export const validateFilters = [
  query('category')
    .optional()
    .isIn(VALID_CATEGORIES)
    .withMessage(`category must be one of: ${VALID_CATEGORIES.join(', ')}`),
  query('status')
    .optional()
    .isIn(VALID_STATUSES)
    .withMessage(`status must be one of: ${VALID_STATUSES.join(', ')}`),
  query('minPrice')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage('minPrice must be a positive number'),
  query('maxPrice')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage('maxPrice must be a positive number'),
  query('search')
    .optional()
    .isString()
    .withMessage('search must be a string'),
  query('inStock')
    .optional()
    .isBoolean()
    .withMessage('inStock must be a boolean'),
  handleValidationErrors
];