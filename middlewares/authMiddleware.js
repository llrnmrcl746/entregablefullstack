const jwt = require('jsonwebtoken');
const { decryptToken } = require('../controllers/AuthController');

// 🛡️ Middleware para verificar token
exports.verifyToken = (req, res, next) => {
  const encryptedToken = req.cookies?.token;
  if (!encryptedToken) {
    return res.status(403).redirect('/login');
  }

  try {
    // Desencriptar token antes de verificarlo
    const decrypted = decryptToken(encryptedToken);
    const decoded = jwt.verify(decrypted, process.env.JWT_SECRET);

    req.user = decoded;
    next();
  } catch (error) {
    console.error("Error en verifyToken:", error);
    res.clearCookie('token');
    return res.status(401).redirect('/login');
  }
};

// 🧩 Middleware para roles
exports.verifyRole = (role) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ mensaje: 'No autenticado ❌' });
  if (req.user.role !== role) return res.status(403).json({ mensaje: 'No tienes permiso 🚫' });
  next();
};
