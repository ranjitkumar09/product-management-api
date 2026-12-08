import { productStore } from '../models/product.js';

const createResponse = (success, data = null, error = null) => ({
  success,
  data,
  error
});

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

    Object.keys(filters).forEach(key => filters[key] === undefined && delete filters[key]);

    const products = productStore.findAll(filters);
    res.json(createResponse(true, products));
  } catch (err) {
    next(err);
  }
};

export const getProductById = (req, res, next) => {
  try {
    const { id } = req.params;
    const product = productStore.findById(id);

    if (!product) {
      return res.status(404).json(createResponse(false, null, 'Product not found'));
    }

    res.json(createResponse(true, product));
  } catch (err) {
    next(err);
  }
};

export const createProduct = (req, res, next) => {
  try {
    const product = productStore.create(req.body);
    res.status(201).json(createResponse(true, product));
  } catch (err) {
    if (err.message.includes('SKU already exists')) {
      return res.status(409).json(createResponse(false, null, err.message));
    }
    if (err.message.includes('required') || err.message.includes('must')) {
      return res.status(400).json(createResponse(false, null, err.message));
    }
    next(err);
  }
};

export const updateProduct = (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = productStore.update(id, req.body);

    if (!updated) {
      return res.status(404).json(createResponse(false, null, 'Product not found'));
    }

    res.json(createResponse(true, updated));
  } catch (err) {
    if (err.message.includes('SKU already exists')) {
      return res.status(409).json(createResponse(false, null, err.message));
    }
    if (err.message.includes('must')) {
      return res.status(400).json(createResponse(false, null, err.message));
    }
    next(err);
  }
};

export const deleteProduct = (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = productStore.delete(id);

    if (!deleted) {
      return res.status(404).json(createResponse(false, null, 'Product not found'));
    }

    res.json(createResponse(true, { message: 'Product deleted successfully' }));
  } catch (err) {
    next(err);
  }
};