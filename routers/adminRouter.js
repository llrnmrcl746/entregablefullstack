const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');

router.use(verifyToken);
router.use(verifyRole('admin'));
router.get('/dashboard', (req, res) => res.render('admin/dashboard'));
router.get('/usuarios', adminController.getUsuarios);
router.post('/usuarios/:id/eliminar', adminController.eliminarUsuario);
router.get('/productos', adminController.getProductos);
router.post('/productos', adminController.crearProducto);  
router.post('/productos/:id/eliminar', adminController.eliminarProducto); 
router.get('/ventas', adminController.getVentas);
router.get('/alertas', adminController.verAlertas);
router.get('/entradas', adminController.verEntradas);
router.post('/entradas', adminController.registrarEntrada);
router.get('/ventas/reporte/excel', adminController.reporteVentasExcel);

module.exports = router;
