const UserAuth = require('../models/authModel');
const Producto = require('../models/productoModel');
const Venta = require('../models/ventaModel');
const Entrada = require('../models/entradaModel');
const ExcelJS = require('exceljs');

exports.getUsuarios = async (req, res) => {
  try {
    const usuarios = await UserAuth.find().lean();
    res.render('admin/usuarios', { usuarios });
  } catch (err) {
    console.error('Error al obtener usuarios:', err);
    res.status(500).send('Error al cargar usuarios');
  }
};

exports.eliminarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const eliminado = await UserAuth.findByIdAndDelete(id);

    if (!eliminado) return res.status(404).send('Usuario no encontrado');
    console.log(`Usuario eliminado: ${eliminado.email}`);
    res.redirect('/admin/usuarios');
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).send('Error al eliminar usuario.');
  }
};

exports.getProductos = async (req, res) => {
  try {
    const productos = await Producto.find().lean();
    res.render('admin/productos', { productos });
  } catch (err) {
    console.error('Error al obtener productos:', err);
    res.status(500).send('Error al cargar productos');
  }
};

exports.crearProducto = async (req, res) => {
  try {
    const nuevoProducto = new Producto(req.body);
    await nuevoProducto.save();
    res.status(201).json({ mensaje: 'Producto agregado correctamente' });
  } catch (err) {
    console.error('Error al crear producto:', err);
    res.status(500).json({ error: 'Error al crear producto.' });
  }
};

exports.eliminarProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const eliminado = await Producto.findByIdAndDelete(id);
    if (!eliminado) return res.status(404).send('Producto no encontrado');
    console.log(`🗑 Producto eliminado: ${eliminado.nombre}`);
    res.redirect('/admin/productos');
  } catch (err) {
    console.error('Error al eliminar producto:', err);
    res.status(500).send('Error al eliminar producto.');
  }
};

exports.getVentas = async (req, res) => {
  try {
    const { inicio, fin } = req.query;
    const filtro = {};

    if (inicio && fin) {
      const fechaInicio = new Date(`${inicio}T00:00:00-05:00`);
      const fechaFin = new Date(`${fin}T23:59:59.999-05:00`);
      filtro.fechaVenta = { $gte: fechaInicio, $lte: fechaFin };
    }

    const ventas = await Venta.find(filtro)
      .populate('productos.producto', 'nombre codigo precioVenta')
      .lean();

    ventas.forEach(v => {
      v.productos.forEach(p => {
        if (!p.producto || !p.producto.nombre) {
          p.producto = { nombre: 'Producto eliminado', codigo: '-', precioVenta: 0 };
        }
      });
    });

    res.render('admin/ventas', { ventas });
  } catch (err) {
    console.error('Error al obtener ventas:', err);
    res.status(500).send('Error al cargar ventas');
  }
};

exports.verAlertas = async (req, res) => {
  try {
    const alertas = await Producto.aggregate([
      {
        $match: {
          activo: true 
        }
      },
      {
        $addFields: {
          bajoStock: { $lte: ["$stock", "$stockMinimo"] }
        }
      },
      {
        $match: { bajoStock: true }
      },
      {
        $project: {
          _id: 1,
          nombre: 1,
          stock: 1,
          stockMinimo: 1
        }
      }
    ]);

    const alertasMensajes = alertas.map(p => ({
      mensaje: `${p.nombre} (Stock: ${p.stock}, Mínimo: ${p.stockMinimo})`
    }));

    res.render('admin/alertas', { alertas: alertasMensajes });
  } catch (error) {
    console.error(error);
    res.render('admin/alertas', { alertas: [] });
  }
};

exports.verEntradas = async (req, res) => {
  try {
    console.log('Entrando a verEntradas...');

    const productos = await Producto.find({ activo: true }).sort({ nombre: 1 });
    console.log('Productos encontrados:', productos.length);

    const entradas = await Entrada.find()
      .populate('producto')
      .sort({ fecha: -1 })
      .limit(10);
    console.log('Entradas encontradas:', entradas.length);

    res.render('admin/entradas', {
      productos,
      entradas,
      user: req.user || null,
      menuActivo: 'entradas',  
      title: 'Entradas de Productos - Nova Salud'
    });
  } catch (err) {
    console.error('Error en verEntradas:', err);
    res.status(500).send('Error al cargar entradas');
  }
};



exports.registrarEntrada = async (req, res) => {
  try {
    const { productoId, cantidad } = req.body;
    const producto = await Producto.findById(productoId);

    if (!producto) return res.status(404).send('Producto no encontrado');

    producto.stock += Number(cantidad);
    await producto.save();

    await Entrada.create({
      producto: producto._id,
      cantidad: Number(cantidad)
    });

    res.redirect('/admin/entradas');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al registrar entrada');
  }
};

exports.reporteVentasExcel = async (req, res) => {
  try {
    const { inicio, fin } = req.query;
    const filtro = {};

    if (inicio && fin) {
      const fechaInicio = new Date(`${inicio}T00:00:00-05:00`);
      const fechaFin = new Date(`${fin}T23:59:59.999-05:00`);
      filtro.fechaVenta = { $gte: fechaInicio, $lte: fechaFin };
    }

    const ventas = await Venta.find(filtro)
      .populate('productos.producto', 'nombre precioVenta')
      .lean();

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Ventas');

    sheet.columns = [
      { header: '#', key: 'i', width: 5 },
      { header: 'Cliente', key: 'cliente', width: 20 },
      { header: 'Cajero', key: 'cajero', width: 20 },
      { header: 'Método de Pago', key: 'metodoPago', width: 15 },
      { header: 'Total (S/)', key: 'total', width: 12 },
      { header: 'Fecha', key: 'fecha', width: 20 },
      { header: 'Productos', key: 'productos', width: 40 },
    ];

    ventas.forEach((v, i) => {
      const productos = v.productos.map(p => {
        const nombre = p.producto?.nombre || 'Producto eliminado';
        return `${p.cantidad} x ${nombre} (S/ ${p.subtotal.toFixed(2)})`;
      }).join('\n');

      sheet.addRow({
        i: i + 1,
        cliente: v.cliente || '-',
        cajero: v.cajero || '-',
        metodoPago: v.metodoPago,
        total: v.total.toFixed(2),
        fecha: new Date(v.fechaVenta).toLocaleString(),
        productos
      });
    });

    res.setHeader(
      'Content-Disposition',
      'attachment; filename="reporte_ventas.xlsx"'
    );
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Error generando Excel:', err);
    res.status(500).send('Error generando Excel');
  }
};