const pool = require('../config/db');

class UsuarioModel {
  // Busca usuario por correo electrónico para autenticación
  static async buscarPorEmail(email) {
    const [rows] = await pool.query(
      'SELECT * FROM usuarios WHERE email = ? LIMIT 1',
      [email]
    );
    return rows[0];
  }

  // Registra usuario y su perfil asociado (Comercio o Comedor) en una transacción atómica
  static async registrarConPerfil(datosUsuario, datosPerfil) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [resUser] = await conn.query(
        `INSERT INTO usuarios (nombre_completo, email, password_hash, telefono, rol, estado)
         VALUES (?, ?, ?, ?, ?, 'ACTIVO')`,
        [
          datosUsuario.nombre_completo,
          datosUsuario.email,
          datosUsuario.password_hash,
          datosUsuario.telefono,
          datosUsuario.rol
        ]
      );
      const idUsuario = resUser.insertId;

      if (datosUsuario.rol === 'DONANTE') {
        await conn.query(
          `INSERT INTO comercios (id_usuario, razon_social, ruc, rubro, distrito, direccion, horario_atencion)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            idUsuario,
            datosPerfil.razon_social,
            datosPerfil.ruc,
            datosPerfil.rubro || 'PANADERIA',
            datosPerfil.distrito,
            datosPerfil.direccion,
            datosPerfil.horario_atencion || '08:00 - 20:00'
          ]
        );
      } else if (datosUsuario.rol === 'COMEDOR') {
        await conn.query(
          `INSERT INTO organizaciones (id_usuario, nombre_organizacion, tipo, distrito, direccion, beneficiarios_aprox, validado_por_admin)
           VALUES (?, ?, ?, ?, ?, ?, TRUE)`,
          [
            idUsuario,
            datosPerfil.nombre_organizacion,
            datosPerfil.tipo || 'COMEDOR_POPULAR',
            datosPerfil.distrito,
            datosPerfil.direccion,
            datosPerfil.beneficiarios_aprox || 40
          ]
        );
      }

      await conn.commit();
      return idUsuario;
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  // Obtiene el id_comercio o id_organizacion asociado al usuario autenticado
  static async obtenerPerfilPorUsuario(idUsuario, rol) {
    if (rol === 'DONANTE') {
      const [rows] = await pool.query('SELECT * FROM comercios WHERE id_usuario = ?', [idUsuario]);
      return rows[0];
    }
    if (rol === 'COMEDOR') {
      const [rows] = await pool.query('SELECT * FROM organizaciones WHERE id_usuario = ?', [idUsuario]);
      return rows[0];
    }
    return null;
  }
}

module.exports = UsuarioModel;