const AuthService = require('../services/AuthService');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const authService = new AuthService();

const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16;

function encryptToken(token) {
  const key = crypto.createHash('sha256').update(process.env.COOKIE_SECRET).digest();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(token, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

function decryptToken(encryptedToken) {
  const [ivHex, encrypted] = encryptedToken.split(':');
  const key = crypto.createHash('sha256').update(process.env.COOKIE_SECRET).digest();
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

exports.register = async (req, res) => {
  try {
    const newUser = await authService.register(req.body);
    res.status(201).json({ mensaje: "Usuario registrado correctamente" });
  } catch (error) {
    console.error("Error en registro:", error);

    if (error.code === 11000) {
      return res.status(400).json({ error: "El correo ya está registrado" });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({ error: "Datos inválidos o incompletos" });
    }

    res.status(500).json({ error: "Error al registrar usuario" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await authService.filterByEmail(email);

    if (!user) 
      return res.status(404).json({ success: false, mensaje: "Usuario no encontrado" });

    const passwordMatch = bcrypt.compareSync(password, user.password);
    if (!passwordMatch) 
      return res.status(401).json({ success: false, mensaje: "Contraseña incorrecta" });

    const payload = { id: user._id, email: user.email, role: user.role };
    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign(payload, process.env.JWT_SECRET_REFRESH, { expiresIn: '1h' });
    const encryptedAccess = encryptToken(accessToken);

    res.cookie('token', encryptedAccess, {
      httpOnly: true,
      sameSite: 'Strict',
      maxAge: 15 * 60 * 1000,
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'Strict',
      maxAge: 60 * 60 * 1000, 
    });

    let redirectUrl = '/auth/welcome';
    if(user.role === 'cajero') redirectUrl = '/cajero/dashboard';

    res.json({
      success: true,
      mensaje: "Inicio de sesión exitoso",
      redirect: redirectUrl
    });

  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({ success: false, error: "Error interno del servidor" });
  }
};

exports.logout = (req, res) => {
  res.clearCookie('token');
  res.clearCookie('refreshToken');
  res.redirect('/auth/login');
};

exports.welcome = (req, res) => {
  const { email, role } = req.user;
  res.render('admin/dashboard', { email, role });
};

exports.refresh = async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken)
    return res.status(401).json({ success: false, mensaje: "No hay refresh token" });

  try {
    const userData = jwt.verify(refreshToken, process.env.JWT_SECRET_REFRESH);
    const newAccess = jwt.sign(
      { id: userData.id, email: userData.email, role: userData.role },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );

    const encrypted = encryptToken(newAccess);
    res.cookie('token', encrypted, {
      httpOnly: true,
      sameSite: 'Strict',
      maxAge: 15 * 60 * 1000,
    });

    res.json({ success: true, mensaje: "Token renovado" });
  } catch (err) {
    console.error("Error al refrescar token:", err);
    res.status(403).json({ success: false, mensaje: "Refresh token inválido o expirado" });
  }
};

exports.checkToken = (req, res) => {
  res.json({ success: true, message: "Token válido" });
};

exports.decryptToken = decryptToken;
