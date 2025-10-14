const AuthService = require('../services/AuthService');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const authService = new AuthService();

// ⚙️ Configuración de cifrado
const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16;

// 🔒 Funciones para encriptar / desencriptar token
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

// 🧩 Registro
exports.register = async (req, res) => {
  try {
    const newUser = await authService.register(req.body);
    res.status(201).json({ mensaje: "Usuario registrado ✅" });
  } catch (error) {
    console.error("Error en registro:", error);
    res.status(500).json({ error: error.message });
  }
};

// 🔑 Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await authService.filterByEmail(email);
    if (!user) return res.status(404).json({ success: false, mensaje: "Usuario no encontrado ❌" });

    const passwordMatch = bcrypt.compareSync(password, user.password);
    if (!passwordMatch) return res.status(401).json({ success: false, mensaje: "Contraseña incorrecta ❌" });

    // ⚠️ No incluyas datos sensibles dentro del token
    const tokenPayload = { id: user._id, email: user.email, role: user.role };
    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, { expiresIn: '30s' }); // expira en 30 segundos

    // 🔒 Encriptar el token antes de guardarlo en la cookie
    const encryptedToken = encryptToken(token);

    // 🍪 Guardar cookie segura (expira en 30 segundos)
    res.cookie('token', encryptedToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict',
      maxAge: 30 * 1000, // 30 segundos
    });

    // ✅ Devolver JSON para que el frontend haga el redirect
    res.json({
      success: true,
      mensaje: "Inicio de sesión exitoso ✅",
      redirect: "/auth/welcome"
    });

  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({ success: false, error: "Error interno del servidor ❌" });
  }
};

// 🚪 Logout
exports.logout = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Strict',
  });
  res.redirect('/login');
};

// 🏠 Página Welcome
exports.welcome = (req, res) => {
  const { email, role } = req.user;
  res.render('auth/welcome', { email, role });
};

// 🔓 Exportar también la desencriptación para middleware
exports.decryptToken = decryptToken;
