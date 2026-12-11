const { validationResult } = require('express-validator');

/**
 * Express middleware to check express-validator results and return 400 if invalid.
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    return next(
      new Error(
        errors
          .array()
          .map((err) => err.msg)
          .join('. ')
      )
    );
  }
  next();
};

module.exports = { validateRequest };
