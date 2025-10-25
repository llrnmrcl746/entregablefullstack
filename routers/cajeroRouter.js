const express = require('express');
const router = express.Router();
const { verifyToken, verifyRole } = require('../middlewares/authMiddleware');
const Venta = require('../models/ventaModel'); 
const Producto = require('../models/productoModel'); 

router.get('/dashboard', verifyToken, verifyRole('cajero'), async (req, res) => {
  try {
    const productos = await Producto.find();
    res.render('cajero/dashboard', {
      email: req.user.email,
      role: req.user.role,
      productos
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al cargar dashboard');
  }
});

router.post('/ventas', verifyToken, verifyRole('cajero'), async (req, res) => {
  try {
    const { productos, total, metodoPago = 'efectivo', cliente = '' } = req.body;

    if (!productos || !Array.isArray(productos) || productos.length === 0) {
      return res.status(400).json({ success: false, mensaje: 'No se enviaron productos para la venta' });
    }

    for (const p of productos) {
      const prodDB = await Producto.findById(p.producto);
      if (!prodDB) return res.status(400).json({ success: false, mensaje: `Producto ${p.producto} no encontrado` });
      if (prodDB.stock < p.cantidad) return res.status(400).json({ success: false, mensaje: `Stock insuficiente para ${prodDB.nombre}` });
    }

    const nuevaVenta = new Venta({
      productos: productos.map(p => ({
        producto: p.producto,
        cantidad: p.cantidad,
        precioUnitario: p.precioUnitario,
        subtotal: p.subtotal
      })),
      total,
      metodoPago,
      cliente,
      cajero: req.user.email
    });

    await nuevaVenta.save();

    for (const p of productos) {
      await Producto.findByIdAndUpdate(p.producto, { $inc: { stock: -p.cantidad } });
    }

    res.json({ success: true, mensaje: 'Venta registrada correctamente', ticketId: nuevaVenta._id });
  } catch (err) {
    console.error('Error al registrar venta:', err);
    res.status(500).json({ success: false, mensaje: 'Error interno al registrar venta' });
  }
});

module.exports = router;
