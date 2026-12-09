const VALID_CATEGORIES = ['electronics', 'clothing', 'food', 'books', 'other'];
const VALID_STATUSES = ['active', 'inactive', 'discontinued'];

function generateUuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

class ProductStore {
  constructor() {
    this.products = new Map();
  }

  validateProduct(data, isUpdate = false) {
    const errors = [];

    if (!isUpdate) {
      if (!data.name || typeof data.name !== 'string' || data.name.trim() === '') {
        errors.push('name is required and must be a non-empty string');
      }
      if (!data.sku || typeof data.sku !== 'string' || data.sku.trim() === '') {
        errors.push('sku is required and must be a non-empty string');
      }
    } else {
      if (data.name !== undefined && (typeof data.name !== 'string' || data.name.trim() === '')) {
        errors.push('name must be a non-empty string');
      }
      if (data.sku !== undefined && (typeof data.sku !== 'string' || data.sku.trim() === '')) {
        errors.push('sku must be a non-empty string');
      }
    }

    if (data.description !== undefined && data.description !== null && typeof data.description !== 'string') {
      errors.push('description must be a string');
    }

    if (data.category !== undefined) {
      if (!VALID_CATEGORIES.includes(data.category)) {
        errors.push(`category must be one of: ${VALID_CATEGORIES.join(', ')}`);
      }
    }

    if (data.price !== undefined) {
      if (typeof data.price !== 'number' || data.price <= 0 || !Number.isFinite(data.price)) {
        errors.push('price must be a positive number');
      } else if (!Number.isInteger(data.price * 100)) {
        errors.push('price must have at most 2 decimal places');
      }
    }

    if (data.stock !== undefined) {
      if (!Number.isInteger(data.stock) || data.stock < 0) {
        errors.push('stock must be a non-negative integer');
      }
    }

    if (data.status !== undefined) {
      if (!VALID_STATUSES.includes(data.status)) {
        errors.push(`status must be one of: ${VALID_STATUSES.join(', ')}`);
      }
    }

    return errors;
  }

  findAll(filters = {}) {
    let results = Array.from(this.products.values()).filter(p => !p.archivedAt);

    if (filters.category) {
      results = results.filter(p => p.category === filters.category);
    }
    if (filters.status) {
      results = results.filter(p => p.status === filters.status);
    }
    if (filters.minPrice !== undefined) {
      results = results.filter(p => p.price >= filters.minPrice);
    }
    if (filters.maxPrice !== undefined) {
      results = results.filter(p => p.price <= filters.maxPrice);
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      results = results.filter(p =>
        p.name.toLowerCase().includes(searchLower) ||
        p.sku.toLowerCase().includes(searchLower) ||
        (p.description && p.description.toLowerCase().includes(searchLower))
      );
    }
    if (filters.inStock === true) {
      results = results.filter(p => p.stock > 0);
    } else if (filters.inStock === false) {
      results = results.filter(p => p.stock === 0);
    }

    return results;
  }

  findById(id) {
    const product = this.products.get(id);
    if (!product || product.archivedAt) {
      return null;
    }
    return product;
  }

  findBySku(sku) {
    for (const product of this.products.values()) {
      if (product.sku === sku) {
        return product;
      }
    }
    return null;
  }

  create(data) {
    const errors = this.validateProduct(data);
    if (errors.length > 0) {
      throw new Error(errors.join('; '));
    }

    if (this.findBySku(data.sku)) {
      throw new Error('SKU already exists');
    }

    const product = {
      id: generateUuid(),
      name: data.name.trim(),
      sku: data.sku.trim(),
      description: data.description ? data.description.trim() : '',
      category: data.category || 'other',
      price: Number(data.price.toFixed(2)),
      stock: data.stock || 0,
      status: data.status || 'active',
      createdAt: new Date(),
      archivedAt: null
    };

    this.products.set(product.id, product);
    return product;
  }

  update(id, patch) {
    const product = this.products.get(id);
    if (!product || product.archivedAt) {
      return null;
    }

    const errors = this.validateProduct(patch, true);
    if (errors.length > 0) {
      throw new Error(errors.join('; '));
    }

    if (patch.sku && patch.sku !== product.sku) {
      const existing = this.findBySku(patch.sku);
      if (existing && existing.id !== id) {
        throw new Error('SKU already exists');
      }
    }

    const updated = { ...product };

    if (patch.name !== undefined) updated.name = patch.name.trim();
    if (patch.sku !== undefined) updated.sku = patch.sku.trim();
    if (patch.description !== undefined) updated.description = patch.description ? patch.description.trim() : '';
    if (patch.category !== undefined) updated.category = patch.category;
    if (patch.price !== undefined) updated.price = Number(patch.price.toFixed(2));
    if (patch.stock !== undefined) updated.stock = patch.stock;
    if (patch.status !== undefined) updated.status = patch.status;

    this.products.set(id, updated);
    return updated;
  }

  delete(id) {
    const product = this.products.get(id);
    if (!product || product.archivedAt) {
      return false;
    }
    product.archivedAt = new Date();
    this.products.set(id, product);
    return true;
  }

  restore(id) {
    const product = this.products.get(id);
    if (!product || !product.archivedAt) {
      return null;
    }
    product.archivedAt = null;
    this.products.set(id, product);
    return product;
  }
}

export const productStore = new ProductStore();