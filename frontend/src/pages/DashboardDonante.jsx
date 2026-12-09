import { useState, useEffect } from 'react';
import api from '../services/api';

export default function DashboardDonante() {
  const [lotes, setLotes] = useState([]);
  const [form, setForm] = useState({
    titulo: '',
    descripcion: '',
    categoria: 'PANIFICACION',
    cantidad: 10,
    unidad_medida: 'UNIDADES',
    peso_estimado_kg: 2.5,
    fecha_vencimiento: '',
    ventana_recojo: 'Hoy 19:00 - 20:30'
  });

  const cargarMisLotes = async () => {
    const { data } = await api.get('/lotes/mis-lotes');
    setLotes(data);
  };

  useEffect(() => {
    cargarMisLotes();
  }, []);

  const handleCrear = async (e) => {
    e.preventDefault();
    try {
      await api.post('/lotes', form);
      setForm({ ...form, titulo: '', descripcion: '' });
      cargarMisLotes();
    } catch (err) {
      alert(err.response?.data?.mensaje || 'Error al publicar lote');
    }
  };

  const handleEliminar = async (idLote) => {
    if (!confirm('¿Eliminar este lote disponible?')) return;
    await api.delete(`/lotes/${idLote}`);
    cargarMisLotes();
  };

  const handleConfirmarEntrega = async (idReserva) => {
    await api.patch(`/reservas/${idReserva}/entregar`);
    cargarMisLotes();
  };

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <form onSubmit={handleCrear} className="bg-white p-5 rounded-xl shadow-sm border space-y-3 h-fit">
        <h2 className="font-bold text-lg text-emerald-800">Publicar Lote a Donar</h2>
        <input type="text" placeholder="Ej: Pan francés del día" required value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} className="w-full border rounded px-3 py-2 text-sm" />
        <textarea placeholder="Descripción y estado del producto" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} className="w-full border rounded px-3 py-2 text-sm" />
        <div className="grid grid-cols-2 gap-2">
          <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} className="border rounded px-2 py-2 text-sm">
            <option value="PANIFICACION">Panificación</option>
            <option value="LACTEOS">Lácteos</option>
            <option value="ABARROTES">Abarrotes</option>
            <option value="FRUTAS_VERDURAS">Frutas/Verduras</option>
          </select>
          <input type="date" required value={form.fecha_vencimiento} onChange={(e) => setForm({ ...form, fecha_vencimiento: e.target.value })} className="border rounded px-2 py-2 text-sm" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <input type="number" min="1" required placeholder="Cant." value={form.cantidad} onChange={(e) => setForm({ ...form, cantidad: e.target.value })} className="border rounded px-2 py-2 text-sm" />
          <select value={form.unidad_medida} onChange={(e) => setForm({ ...form, unidad_medida: e.target.value })} className="border rounded px-2 py-2 text-sm">
            <option value="UNIDADES">Unidades</option>
            <option value="KG">Kg</option>
            <option value="LITROS">Litros</option>
            <option value="CAJAS">Cajas</option>
          </select>
          <input type="number" step="0.1" required placeholder="Peso (kg)" value={form.peso_estimado_kg} onChange={(e) => setForm({ ...form, peso_estimado_kg: e.target.value })} className="border rounded px-2 py-2 text-sm" />
        </div>
        <input type="text" required placeholder="Horario recojo (Ej: Hoy 19:00 - 20:30)" value={form.ventana_recojo} onChange={(e) => setForm({ ...form, ventana_recojo: e.target.value })} className="w-full border rounded px-3 py-2 text-sm" />
        <button className="w-full bg-emerald-700 text-white py-2 rounded-lg font-semibold text-sm hover:bg-emerald-800">
          + Publicar Donación
        </button>
      </form>

      <div className="md:col-span-2 space-y-3">
        <h2 className="font-bold text-lg">Mis Lotes Publicados</h2>
        {lotes.map((lote) => (
          <div key={lote.id_lote} className="bg-white p-4 rounded-xl shadow-sm border flex flex-wrap justify-between items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold">{lote.titulo}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                  lote.estado === 'DISPONIBLE' ? 'bg-green-100 text-green-800' :
                  lote.estado === 'RESERVADO' ? 'bg-amber-100 text-amber-800' :
                  'bg-slate-200 text-slate-700'
                }`}>
                  {lote.estado}
                </span>
              </div>
              <p className="text-sm text-slate-600">
                {lote.cantidad} {lote.unidad_medida} ({lote.peso_estimado_kg} kg) • Vence: {lote.fecha_vencimiento.split('T')[0]}
              </p>
              {lote.estado === 'RESERVADO' && (
                <p className="text-xs text-amber-800 mt-1 font-medium">
                  Reservado por: <strong>{lote.nombre_organizacion}</strong> • Código: <strong>{lote.codigo_recojo}</strong>
                </p>
              )}
            </div>

            <div className="flex gap-2">
              {lote.estado === 'DISPONIBLE' && (
                <button onClick={() => handleEliminar(lote.id_lote)} className="text-xs bg-red-50 text-red-700 border border-red-200 px-3 py-1.5 rounded hover:bg-red-100">
                  Eliminar
                </button>
              )}
              {lote.estado === 'RESERVADO' && (
                <button onClick={() => handleConfirmarEntrega(lote.id_reserva)} className="text-xs bg-emerald-700 text-white px-3 py-1.5 rounded font-semibold hover:bg-emerald-800">
                  Confirmar Entrega
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}