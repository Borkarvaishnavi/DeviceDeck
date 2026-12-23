export function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

// Express 5 forwards errors thrown in async handlers to this function
export function errorHandler(err, req, res, _next) {
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {}).pop() || 'value';
    return res.status(409).json({ message: `That ${field} is already in use` });
  }
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid data' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body is not valid JSON' });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
}
