const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UsuarioModel = require('../models/usuarioModel');

exports.register = async (req, res) => {
  try {
    const { nombre_completo, email, password, telefono, rol, perfil } = req.body;

    if (!nombre_completo || !email || !password || !rol) {
      return res.status(400).json({ mensaje: 'Faltan campos obligatorios.' });
    }

    const existente = await UsuarioModel.buscarPorEmail(email);
    if (existente) {
      return res.status(409).json({ mensaje: 'El correo ya está registrado.' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const idUsuario = await UsuarioModel.registrarConPerfil(
      { nombre_completo, email, password_hash, telefono, rol },
      perfil || {}
    );

    res.status(201).json({ mensaje: 'Registro exitoso en Mikhuy Huancayo.', id_usuario: idUsuario });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al registrar usuario.', detalle: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const usuario = await UsuarioModel.buscarPorEmail(email);

    if (!usuario || !(await bcrypt.compare(password, usuario.password_hash))) {
      return res.status(401).json({ mensaje: 'Credenciales incorrectas.' });
    }

    const perfil = await UsuarioModel.obtenerPerfilPorUsuario(usuario.id_usuario, usuario.rol);
    const perfilId = perfil ? (perfil.id_comercio || perfil.id_organizacion) : null;

    const token = jwt.sign(
      { id_usuario: usuario.id_usuario, rol: usuario.rol, perfil_id: perfilId },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre_completo: usuario.nombre_completo,
        rol: usuario.rol,
        perfil
      }
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error en el servidor.', detalle: error.message });
  }
};