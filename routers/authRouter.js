const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

router.get('/register', (req, res) => res.render('auth/register'));
router.get('/login', (req, res) => res.render('auth/login'));

router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.get('/logout', AuthController.logout);
router.post('/refresh', AuthController.refresh);

router.get('/welcome', verifyToken, AuthController.welcome);

router.get('/profile', verifyToken, (req, res) => {
  res.json({ mensaje: `Hola ${req.user.email}, tu rol es ${req.user.role}` });
});

router.get('/admin', verifyToken, verifyRole('admin'), (req, res) => {
  res.json({ mensaje: `Bienvenido administrador ${req.user.email} 👑` });
});

router.post('/check', verifyToken, AuthController.checkToken);

module.exports = router;
