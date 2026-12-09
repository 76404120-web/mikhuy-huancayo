const ReservaModel = require('../models/reservaModel');

exports.reservarLote = async (req, res) => {
  try {
    const { id_lote } = req.body;
    const resultado = await ReservaModel.crearReserva(id_lote, req.usuario.perfil_id);
    res.status(201).json({
      mensaje: 'Lote reservado con éxito. Presenta el código al recoger.',
      ...resultado
    });
  } catch (error) {
    res.status(400).json({ mensaje: error.message });
  }
};

exports.confirmarEntrega = async (req, res) => {
  try {
    await ReservaModel.confirmarEntrega(req.params.id, req.usuario.perfil_id);
    res.json({ mensaje: 'Entrega confirmada. ¡Gracias por reducir el desperdicio en Huancayo!' });
  } catch (error) {
    res.status(400).json({ mensaje: error.message });
  }
};

exports.misReservas = async (req, res) => {
  try {
    const reservas = await ReservaModel.listarPorOrganizacion(req.usuario.perfil_id);
    res.json(reservas);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al listar reservas.', detalle: error.message });
  }
};

exports.metricasImpacto = async (req, res) => {
  try {
    const metricas = await ReservaModel.obtenerMetricasImpacto();
    res.json(metricas);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener métricas.' });
  }
};