const pool = require('../config/db');
const crypto = require('crypto');

class ReservaModel {
  // Reserva atómica: bloquea el lote, cambia estado a RESERVADO y genera código único
  static async crearReserva(idLote, idOrganizacion) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [lotes] = await conn.query(
        'SELECT estado FROM lotes_alimentos WHERE id_lote = ? FOR UPDATE',
        [idLote]
      );

      if (!lotes.length || lotes[0].estado !== 'DISPONIBLE') {
        throw new Error('El lote ya no se encuentra disponible.');
      }

      const codigoRecojo = 'MK-' + crypto.randomBytes(3).toString('hex').toUpperCase();

      await conn.query(
        `UPDATE lotes_alimentos SET estado = 'RESERVADO' WHERE id_lote = ?`,
        [idLote]
      );

      const [res] = await conn.query(
        `INSERT INTO reservas_donaciones (id_lote, id_organizacion, codigo_recojo)
         VALUES (?, ?, ?)`,
        [idLote, idOrganizacion, codigoRecojo]
      );

      await conn.commit();
      return { id_reserva: res.insertId, codigo_recojo: codigoRecojo };
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  // Confirma la entrega física del alimento al comedor
  static async confirmarEntrega(idReserva, idComercio) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [rows] = await conn.query(
        `SELECT r.id_lote FROM reservas_donaciones r
         INNER JOIN lotes_alimentos l ON r.id_lote = l.id_lote
         WHERE r.id_reserva = ? AND l.id_comercio = ? AND r.estado_reserva = 'PENDIENTE_RECOJO'`,
        [idReserva, idComercio]
      );

      if (!rows.length) {
        throw new Error('Reserva no válida o no pertenece a este comercio.');
      }

      await conn.query(
        `UPDATE reservas_donaciones SET estado_reserva = 'COMPLETADA', fecha_entrega = NOW() WHERE id_reserva = ?`,
        [idReserva]
      );

      await conn.query(
        `UPDATE lotes_alimentos SET estado = 'ENTREGADO' WHERE id_lote = ?`,
        [rows[0].id_lote]
      );

      await conn.commit();
      return true;
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  // Lista reservas de una organización receptora
  static async listarPorOrganizacion(idOrganizacion) {
    const [rows] = await pool.query(
      `SELECT r.*, l.titulo, l.cantidad, l.unidad_medida, l.ventana_recojo,
              c.razon_social, c.direccion, c.distrito
       FROM reservas_donaciones r
       INNER JOIN lotes_alimentos l ON r.id_lote = l.id_lote
       INNER JOIN comercios c ON l.id_comercio = c.id_comercio
       WHERE r.id_organizacion = ?
       ORDER BY r.fecha_reserva DESC`,
      [idOrganizacion]
    );
    return rows;
  }

  // Métricas globales de impacto social para Huancayo
  static async obtenerMetricasImpacto() {
    const [[resumen]] = await pool.query(`
      SELECT 
        COALESCE(SUM(CASE WHEN estado = 'ENTREGADO' THEN peso_estimado_kg ELSE 0 END), 0) AS kg_rescatados,
        COUNT(CASE WHEN estado = 'ENTREGADO' THEN 1 END) AS lotes_entregados,
        COUNT(CASE WHEN estado = 'DISPONIBLE' THEN 1 END) AS lotes_activos
      FROM lotes_alimentos
    `);
    const [[comedores]] = await pool.query('SELECT COUNT(*) AS total FROM organizaciones');
    const [[comercios]] = await pool.query('SELECT COUNT(*) AS total FROM comercios');

    return {
      ...resumen,
      total_comedores: comedores.total,
      total_comercios: comercios.total
    };
  }
}

module.exports = ReservaModel;