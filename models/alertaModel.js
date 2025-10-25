const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  tipo: {
    type: String,
    enum: ['stock_bajo', 'producto_vencido', 'otro'],
    required: true
  },
  producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto', required: true },
  mensaje: { type: String, required: true },
  fecha: { type: Date, default: Date.now },
  atendido: { type: Boolean, default: false }
});

module.exports = mongoose.model('Alerta', alertSchema);
