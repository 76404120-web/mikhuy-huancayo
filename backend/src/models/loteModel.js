const pool = require('../config/db');

class LoteModel {
  // Lista lotes disponibles con datos del comercio donante y filtros opcionales
  static async listarDisponibles({ distrito, categoria }) {
    let sql = `
      SELECT l.*, c.razon_social, c.distrito, c.direccion, c.rubro,
             DATEDIFF(l.fecha_vencimiento, CURDATE()) AS dias_restantes
      FROM lotes_alimentos l
      INNER JOIN comercios c ON l.id_comercio = c.id_comercio
      WHERE l.estado = 'DISPONIBLE' AND l.fecha_vencimiento >= CURDATE()
    `;
    const params = [];

    if (distrito) {
      sql += ' AND c.distrito = ?';
      params.push(distrito);
    }
    if (categoria) {
      sql += ' AND l.categoria = ?';
      params.push(categoria);
    }

    sql += ' ORDER BY l.fecha_vencimiento ASC, l.creado_en DESC';
    const [rows] = await pool.query(sql, params);
    return rows;
  }

  // Lista todos los lotes publicados por un comercio específico (incluyendo reservas activas)
  static async listarPorComercio(idComercio) {
    const [rows] = await pool.query(
      `SELECT l.*, r.id_reserva, r.codigo_recojo, r.estado_reserva, o.nombre_organizacion
       FROM lotes_alimentos l
       LEFT JOIN reservas_donaciones r ON l.id_lote = r.id_lote
       LEFT JOIN organizaciones o ON r.id_organizacion = o.id_organizacion
       WHERE l.id_comercio = ?
       ORDER BY l.creado_en DESC`,
      [idComercio]
    );
    return rows;
  }

  // Crea un nuevo lote de alimentos
  static async crear(datos) {
    const [result] = await pool.query(
      `INSERT INTO lotes_alimentos 
       (id_comercio, titulo, descripcion, categoria, cantidad, unidad_medida, peso_estimado_kg, fecha_vencimiento, ventana_recojo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        datos.id_comercio,
        datos.titulo,
        datos.descripcion,
        datos.categoria,
        datos.cantidad,
        datos.unidad_medida,
        datos.peso_estimado_kg,
        datos.fecha_vencimiento,
        datos.ventana_recojo
      ]
    );
    return result.insertId;
  }

  // Actualiza un lote perteneciente al comercio
  static async actualizar(idLote, idComercio, datos) {
    const [result] = await pool.query(
      `UPDATE lotes_alimentos
       SET titulo = ?, descripcion = ?, cantidad = ?, peso_estimado_kg = ?, fecha_vencimiento = ?, ventana_recojo = ?
       WHERE id_lote = ? AND id_comercio = ? AND estado = 'DISPONIBLE'`,
      [
        datos.titulo,
        datos.descripcion,
        datos.cantidad,
        datos.peso_estimado_kg,
        datos.fecha_vencimiento,
        datos.ventana_recojo,
        idLote,
        idComercio
      ]
    );
    return result.affectedRows;
  }

  // Elimina o cancela un lote disponible
  static async eliminar(idLote, idComercio) {
    const [result] = await pool.query(
      `DELETE FROM lotes_alimentos WHERE id_lote = ? AND id_comercio = ? AND estado = 'DISPONIBLE'`,
      [idLote, idComercio]
    );
    return result.affectedRows;
  }
}

module.exports = LoteModel;