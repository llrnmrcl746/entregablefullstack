const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');

const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16; 

function decryptToken(encryptedToken) {
  try {
    const key = crypto.createHash('sha256').update(process.env.COOKIE_SECRET).digest();
    const parts = encryptedToken.split(':');
    const iv = Buffer.from(parts.shift(), 'hex');
    const encryptedText = Buffer.from(parts.join(':'), 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);

    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
    console.error('Error al descifrar token:', err.message);
    return null;
  }
}

exports.verifyToken = async (req, res, next) => {
  try {
    const encryptedToken = req.cookies.token;
    if (!encryptedToken)
      return res.status(401).json({ mensaje: "No autenticado" });
    const decryptedToken = decryptToken(encryptedToken);
    if (!decryptedToken)
      return res.status(403).json({ mensaje: "Token inválido" });
    const decoded = jwt.verify(decryptedToken, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('email role');
    next();

  } catch (error) {
    console.error('Error en verifyToken:', error.message);

    if (error.name === 'TokenExpiredError') {
      res.clearCookie('token');
      return res.status(401).json({ mensaje: "Sesión expirada ⏰" });
    }

    return res.status(401).json({ mensaje: "Token inválido o expirado" });
  }
};
