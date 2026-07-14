require('dotenv').config();

const PORT = process.env.PORT || 3000;
const express = require('express');
const app = express();
const cors = require('cors');
const path = require('path');
const multer = require('multer');

app.use(cors());


let storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './subidas'); 
  },
  filename: (req, file, cb) => {
    cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

const bodyParser = require('body-parser');
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));


app.use('/subidas', express.static(path.join(__dirname, 'subidas')));


app.get('/', (req, res) => {
  return res.send('Página principal');
});


app.post('/subir', upload.single('file'), (req, res) => {

  const nombreArchivo = req.file.filename;


  const urlArchivo = `${req.protocol}://${req.hostname}:${PORT}/subidas/${nombreArchivo}`;

  console.log(`Archivo guardado en: ${urlArchivo}`);


  return res.json({
    nombreOriginal: req.file.originalname,
    nombreGuardado: nombreArchivo,
    url: urlArchivo,
  });
});


const fs = require('fs');

app.delete('/borrar', (req, res) => {
  const { filename } = req.body;
  if (!filename) {
    return res.status(400).json({ ok: false, message: 'Falta nombre de archivo' });
  }

  const rutaArchivo = path.join(__dirname, 'subidas', filename);

  fs.unlink(rutaArchivo, (error) => {
    if (error) {
      console.error(error);
      return res
        .status(404)
        .json({ ok: false, message: 'Archivo no encontrado o error al borrar' });
    }
    return res.json({ ok: true, message: 'Archivo borrado correctamente' });
  });
});

const { Twilio } = require('twilio');
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioClient = new Twilio(accountSid, authToken);



app.post('/enviarWhatsApp', async (req, res) => {
  try {
    const { to, body } = req.body;
    const message = await twilioClient.messages.create({
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_FROM || '+14155238886'}`,
      to: `whatsapp:+${to}`,
      body: body,
    });
    console.log('Mensaje de WhatsApp enviado:', message.sid);
    res.json({ ok: true, sid: message.sid });
  } catch (error) {
    console.error('Error al enviar WhatsApp:', error);
    res.status(500).json({ ok: false, error: error.message });
  }
});


app.post('/enviarSMS', async (req, res) => {
  try {
    const { to, body } = req.body;
    const message = await twilioClient.messages.create({
      from: process.env.TWILIO_SMS_FROM,
      to: to,
      body: body,
    });
    res.json({ ok: true, sid: message.sid });
  } catch (error) {
    console.error('Error al enviar SMS:', error);
    res.status(500).json({ ok: false, error: error.message });
  }
});


app.listen(PORT, () =>
  console.log(`El servidor está funcionando en el puerto: ${PORT}`)
);
