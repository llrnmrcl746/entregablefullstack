const jwt = require('jsonwebtoken');
const { decryptToken } = require('../controllers/AuthController');

exports.verifyToken = (req, res, next) => {
  const encryptedToken = req.cookies?.token;

  if (!encryptedToken) {
    if (req.xhr || req.headers['x-requested-with'] === 'XMLHttpRequest' || req.headers.accept?.includes('json')) {
      return res.status(401).json({ success: false, mensaje: 'No hay token' });
    }
    return res.redirect('/auth/login');
  }

  try {
    const decrypted = decryptToken(encryptedToken);
    const decoded = jwt.verify(decrypted, process.env.JWT_SECRET);

    req.user = decoded;
    next();
  } catch (error) {
    console.error("⚠️ Error en verifyToken:", error.message);
    res.clearCookie('token');

    const esPeticionAjax =
      req.xhr ||
      req.headers['x-requested-with'] === 'XMLHttpRequest' ||
      req.headers.accept?.includes('json') ||
      req.headers['sec-fetch-mode'] === 'cors'; 

    if (esPeticionAjax) {
      return res.status(401).json({ success: false, mensaje: 'Token expirado o inválido' });
    }
    return res.redirect('/auth/login');
  }
};

exports.verifyRole = (role) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ mensaje: 'No autenticado' });
  if (req.user.role !== role) return res.status(403).json({ mensaje: 'No tienes permiso' });
  next();
};
