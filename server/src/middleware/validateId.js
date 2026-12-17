import mongoose from 'mongoose';

export function validateId(param = 'id') {
  return (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params[param])) {
      return res.status(404).json({ message: 'Resource not found.' });
    }
    next();
  };
}
