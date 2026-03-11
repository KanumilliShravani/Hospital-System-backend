const jwt = require('jsonwebtoken');
const authMiddleware = (req, res, next) => {
  const auth = req.headers.authorization || '';
  const token = auth.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  req.user = payload;
  next();
};

module.exports = authMiddleware