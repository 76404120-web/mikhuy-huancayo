import { useState, useEffect } from 'react';
import api from './services/api';
import LoginPage from './pages/LoginPage';
import DashboardDonante from './pages/DashboardDonante';
import CatalogoComedor from './pages/CatalogoComedor';

export default function App() {
  const [usuario, setUsuario] = useState(() => {
    const saved = localStorage.getItem('usuario');
    return saved ? JSON.parse(saved) : null;
  });
  const [metricas, setMetricas] = useState({ kg_rescatados: 0, lotes_entregados: 0, total_comedores: 0 });

  useEffect(() => {
    api.get('/impacto').then((res) => setMetricas(res.data)).catch(() => {});
  }, [usuario]);

  const cerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  };

  if (!usuario) {
    return <LoginPage onLoginSuccess={setUsuario} metricas={metricas} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-emerald-700 text-white shadow">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap justify-between items-center gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Mikhuy Huancayo</h1>
            <p className="text-xs text-emerald-100">Rescate solidario de alimentos • Junín</p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="bg-emerald-800 px-3 py-1 rounded-full">
              {usuario.nombre_completo} ({usuario.rol})
            </span>
            <button onClick={cerrarSesion} className="bg-white text-emerald-800 font-semibold px-3 py-1 rounded hover:bg-emerald-50">
              Salir
            </button>
          </div>
        </div>
      </header>

      <div className="bg-emerald-50 border-b border-emerald-200 py-2 px-4 text-center text-sm text-emerald-900">
        Impacto comunitario en Huancayo: <strong>{metricas.kg_rescatados} kg</strong> rescatados •{' '}
        <strong>{metricas.lotes_entregados}</strong> donaciones entregadas •{' '}
        <strong>{metricas.total_comedores}</strong> comedores registrados
      </div>

      <main className="max-w-6xl mx-auto p-4">
        {usuario.rol === 'DONANTE' ? <DashboardDonante /> : <CatalogoComedor />}
      </main>
    </div>
  );
}