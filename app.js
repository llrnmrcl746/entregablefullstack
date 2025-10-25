require('dotenv').config();
const express = require('express');
const app = express();
const path = require('path');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const http = require('http');            
const mongoose = require('mongoose');
const adminRouter = require('./routers/adminRouter');
const cajeroRouter = require('./routers/cajeroRouter');
if (!process.env.MONGO_URI) throw new Error("MONGO_URI no está definido en .env");
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("MongoDB conectado"))
.catch(err => console.error("Error al conectar MongoDB:", err));
const authRouter = require('./routers/authRouter');
app.set('views', path.join(__dirname, 'views')); 
app.set('view engine', 'ejs');
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/admin', adminRouter);
app.use('/cajero', cajeroRouter);
app.get('/.well-known/appspecific/com.chrome.devtools.json', (req, res) => {
  res.json({
    version: 1,
    attachments: []
  });
});
app.use('/auth', authRouter);
app.use(express.static(__dirname+'/public'))
const server = http.createServer(app);
const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Servidor con Express y Socket.IO escuchando en puerto ${PORT}`);
});
