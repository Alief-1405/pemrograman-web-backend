const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      status: 401,
      message: 'Access token diperlukan'
    });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'sinema_jayakarta_secret_key', (err, user) => {
    if (err) {
      return res.status(403).json({
        status: 403,
        message: 'Token tidak valid'
      });
    }

    req.user = user;
    next();
  });
};

module.exports = { authenticateToken };