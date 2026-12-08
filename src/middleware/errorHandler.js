const createResponse = (success, data = null, error = null) => ({
  success,
  data,
  error
});

export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json(createResponse(false, null, 'Invalid JSON payload'));
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json(createResponse(false, null, err.message));
  }

  return res.status(500).json(createResponse(false, null, 'Internal server error'));
};

export const notFoundHandler = (req, res) => {
  res.status(404).json(createResponse(false, null, 'Route not found'));
};