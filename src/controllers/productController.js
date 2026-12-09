import { productStore } from '../models/product.js';
import { catchAsync } from '../middleware/catchAsync.js';

const createResponse = (success, data = null, error = null) => ({
  success,
  data,
  error
});

<<<<<<< HEAD
export const getAllProducts = (req, res, next) => {
  try {
    const filters = {
      category: req.query.category,
      status: req.query.status,
      minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
      maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
      search: req.query.search,
      inStock: req.query.inStock === 'true' ? true : req.query.inStock === 'false' ? false : undefined
    };
=======
export const getAllProducts = catchAsync(async (req, res) => {
  const filters = {
    category: req.query.category,
    status: req.query.status,
    minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
    maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
    search: req.query.search,
    inStock: req.query.inStock === 'true' ? true : req.query.inStock === 'false' ? false : undefined
  };
>>>>>>> feature/catalogue-search

  Object.keys(filters).forEach(key => filters[key] === undefined && delete filters[key]);

  const products = productStore.findAll(filters);
  res.json(createResponse(true, products));
});

export const getProductById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const product = productStore.findById(id);

  if (!product) {
    return res.status(404).json(createResponse(false, null, 'Product not found'));
  }

  res.json(createResponse(true, product));
});

export const restoreProduct = catchAsync(async (req, res) => {
  const { id } = req.params;
  const product = productStore.restore(id);

  if (!product) {
    return res.status(404).json(createResponse(false, null, 'Product not found'));
  }

  res.json(createResponse(true, product));
});

export const createProduct = catchAsync(async (req, res) => {
  const product = productStore.create(req.body);
  res.status(201).json(createResponse(true, product));
});

export const updateProduct = catchAsync(async (req, res) => {
  const { id } = req.params;
  const updated = productStore.update(id, req.body);

  if (!updated) {
    return res.status(404).json(createResponse(false, null, 'Product not found'));
  }

  res.json(createResponse(true, updated));
});

export const deleteProduct = catchAsync(async (req, res) => {
  const { id } = req.params;
  const deleted = productStore.delete(id);

  if (!deleted) {
    return res.status(404).json(createResponse(false, null, 'Product not found'));
  }

  res.json(createResponse(true, { message: 'Product deleted successfully' }));
});