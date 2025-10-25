const mongoose = require('mongoose');

const productoSchema = new mongoose.Schema({
  codigo: { type: String, unique: true, required: true, trim: true },
  nombre: { type: String, required: true, trim: true },
  descripcion: { type: String, trim: true },
  categoria: { type: String, trim: true },
  unidad: { type: String, trim: true },
  laboratorio: { type: String, trim: true },
  precioCompra: { type: Number, required: true, min: 0 },
  precioVenta: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0 },
  stockMinimo: { type: Number, default: 5, min: 0 },
  fechaVencimiento: { type: Date, required: true },
  lote: { type: String, trim: true },
  activo: { type: Boolean, default: true },
  creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  creadoEn: { type: Date, default: Date.now },
  actualizadoEn: { type: Date, default: Date.now }
});

productoSchema.pre('save', function (next) {
  this.actualizadoEn = new Date();
  next();
});

module.exports = mongoose.model('Producto', productoSchema);
