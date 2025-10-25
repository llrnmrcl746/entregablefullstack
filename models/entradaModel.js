const mongoose = require('mongoose');

const entradaSchema = new mongoose.Schema({
  producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto', required: true },
  cantidad: { type: Number, required: true, min: 1 },
  fecha: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Entrada', entradaSchema);
