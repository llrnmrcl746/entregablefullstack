const mongoose = require('mongoose');

const ventaSchema = new mongoose.Schema({
  productos: [
    {
      producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto', required: true },
      cantidad: { type: Number, required: true, min: 1 },
      precioUnitario: { type: Number, required: true, min: 0 },
      subtotal: { type: Number, required: true, min: 0 }
    }
  ],
  total: { type: Number, required: true, min: 0 },
  metodoPago: {
    type: String,
    enum: ['efectivo', 'tarjeta', 'yape', 'plin', 'otros'],
    default: 'efectivo'
  },
  cliente: { type: String, trim: true },
  dni: {type: Number, trim: true},
  cajero: { type: String, trim: true },
  fechaVenta: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Venta', ventaSchema);
