const LoteModel = require('../models/loteModel');

exports.obtenerLotes = async (req, res) => {
  try {
    const { distrito, categoria } = req.query;
    const lotes = await LoteModel.listarDisponibles({ distrito, categoria });
    res.json(lotes);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener lotes.', detalle: error.message });
  }
};

exports.obtenerMisLotes = async (req, res) => {
  try {
    const lotes = await LoteModel.listarPorComercio(req.usuario.perfil_id);
    res.json(lotes);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener tus lotes.', detalle: error.message });
  }
};

exports.crearLote = async (req, res) => {
  try {
    const { titulo, descripcion, categoria, cantidad, unidad_medida, peso_estimado_kg, fecha_vencimiento, ventana_recojo } = req.body;

    // Validación ética y sanitaria: no permitir alimentos ya vencidos
    const hoy = new Date().toISOString().split('T')[0];
    if (fecha_vencimiento < hoy) {
      return res.status(400).json({ mensaje: 'Por seguridad alimentaria, no se pueden donar productos ya vencidos.' });
    }

    const idLote = await LoteModel.crear({
      id_comercio: req.usuario.perfil_id,
      titulo,
      descripcion,
      categoria,
      cantidad,
      unidad_medida,
      peso_estimado_kg,
      fecha_vencimiento,
      ventana_recojo
    });

    res.status(201).json({ mensaje: 'Lote publicado correctamente.', id_lote: idLote });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear el lote.', detalle: error.message });
  }
};

exports.actualizarLote = async (req, res) => {
  try {
    const filas = await LoteModel.actualizar(req.params.id, req.usuario.perfil_id, req.body);
    if (!filas) {
      return res.status(404).json({ mensaje: 'Lote no encontrado o ya fue reservado.' });
    }
    res.json({ mensaje: 'Lote actualizado correctamente.' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar lote.', detalle: error.message });
  }
};

exports.eliminarLote = async (req, res) => {
  try {
    const filas = await LoteModel.eliminar(req.params.id, req.usuario.perfil_id);
    if (!filas) {
      return res.status(404).json({ mensaje: 'No se pudo eliminar el lote (puede estar reservado).' });
    }
    res.json({ mensaje: 'Lote eliminado correctamente.' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar lote.', detalle: error.message });
  }
};