import { useState, useEffect } from 'react';
import api from '../services/api';

export default function CatalogoComedor() {
  const [lotes, setLotes] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [distrito, setDistrito] = useState('');

  const cargarDatos = async () => {
    const [resLotes, resReservas] = await Promise.all([
      api.get('/lotes', { params: { distrito: distrito || undefined } }),
      api.get('/reservas/mis-reservas')
    ]);
    setLotes(resLotes.data);
    setReservas(resReservas.data);
  };

  useEffect(() => {
    cargarDatos();
  }, [distrito]);

  const handleReservar = async (idLote) => {
    try {
      const { data } = await api.post('/reservas', { id_lote: idLote });
      alert(`${data.mensaje}\nCódigo de recojo: ${data.codigo_recojo}`);
      cargarDatos();
    } catch (err) {
      alert(err.response?.data?.mensaje || 'No se pudo reservar el lote');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3 bg-white p-4 rounded-xl border">
        <h2 className="font-bold text-lg">Alimentos Disponibles en Huancayo</h2>
        <select value={distrito} onChange={(e) => setDistrito(e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
          <option value="">Todos los distritos</option>
          <option value="HUANCAYO">Huancayo Cercado</option>
          <option value="EL_TAMBO">El Tambo</option>
          <option value="CHILCA">Chilca</option>
        </select>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {lotes.map((lote) => {
          const urgente = lote.dias_restantes <= 1;
          return (
            <div key={lote.id_lote} className="bg-white rounded-xl shadow-sm border p-4 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start gap-2">
                  <span className="text-xs font-semibold bg-slate-100 px-2 py-0.5 rounded">{lote.categoria}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                    urgente ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {urgente ? 'Vence hoy/mañana' : `Vence en ${lote.dias_restantes} días`}
                  </span>
                </div>
                <h3 className="font-bold text-base mt-2">{lote.titulo}</h3>
                <p className="text-xs text-slate-500 mt-1">{lote.razon_social} • {lote.distrito}</p>
                <p className="text-sm text-slate-700 mt-2">
                  Cantidad: <strong>{lote.cantidad} {lote.unidad_medida}</strong> ({lote.peso_estimado_kg} kg)
                </p>
                <p className="text-xs text-emerald-700 font-medium mt-1">Recojo: {lote.ventana_recojo}</p>
              </div>

              <button onClick={() => handleReservar(lote.id_lote)} className="mt-4 w-full bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold py-2 rounded-lg">
                Reservar Donación
              </button>
            </div>
          );
        })}
      </div>

      <div className="bg-white p-5 rounded-xl border">
        <h3 className="font-bold text-base mb-3">Mis Reservas Activas e Historial</h3>
        <div className="space-y-2">
          {reservas.map((r) => (
            <div key={r.id_reserva} className="flex flex-wrap justify-between items-center border-b pb-2 text-sm">
              <div>
                <strong>{r.titulo}</strong> — {r.razon_social} ({r.direccion})
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-bold">
                  {r.codigo_recojo}
                </span>
                <span className="text-xs font-semibold">{r.estado_reserva}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}