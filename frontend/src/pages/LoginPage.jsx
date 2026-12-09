import { useState } from 'react';
import api from '../services/api';

export default function LoginPage({ onLoginSuccess, metricas }) {
  const [modoRegistro, setModoRegistro] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [rol, setRol] = useState('DONANTE');
  const [nombreEntidad, setNombreEntidad] = useState('');
  const [ruc, setRuc] = useState('');
  const [distrito, setDistrito] = useState('HUANCAYO');
  const [direccion, setDireccion] = useState('');
  const [error, setError] = useState('');
  const [mensajeOk, setMensajeOk] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMensajeOk('');
    try {
      if (modoRegistro) {
        const perfil = rol === 'DONANTE'
          ? { razon_social: nombreEntidad, ruc, rubro: 'PANADERIA', distrito, direccion }
          : { nombre_organizacion: nombreEntidad, tipo: 'COMEDOR_POPULAR', distrito, direccion, beneficiarios_aprox: 50 };

        await api.post('/auth/register', {
          nombre_completo: nombre,
          email,
          password,
          telefono,
          rol,
          perfil
        });
        setMensajeOk('Cuenta creada con éxito. Ahora inicia sesión.');
        setModoRegistro(false);
      } else {
        const { data } = await api.post('/auth/login', { email, password });
        localStorage.setItem('token', data.token);
        localStorage.setItem('usuario', JSON.stringify(data.usuario));
        onLoginSuccess(data.usuario);
      }
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Ocurrió un error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-800 to-teal-900 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded">
          Huancayo • Impacto Social
        </span>
        <h2 className="text-2xl font-bold text-slate-900 mt-3">Mikhuy Huancayo</h2>
        <p className="text-sm text-slate-600 mt-1">
          {modoRegistro ? 'Registra tu comercio donante o comedor popular' : 'Conectando comercios con comedores populares'}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          {error && <div className="bg-red-50 text-red-700 text-sm p-2.5 rounded border border-red-200">{error}</div>}
          {mensajeOk && <div className="bg-emerald-50 text-emerald-800 text-sm p-2.5 rounded border border-emerald-200">{mensajeOk}</div>}

          {modoRegistro && (
            <>
              <select value={rol} onChange={(e) => setRol(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm">
                <option value="DONANTE">Soy Comercio Donante (Panadería/Tienda)</option>
                <option value="COMEDOR">Soy Comedor Popular / Olla Común</option>
              </select>
              <input type="text" required placeholder="Tu nombre completo" value={nombre} onChange={(e) => setNombre(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm" />
              <input type="text" required placeholder={rol === 'DONANTE' ? 'Razón social del comercio' : 'Nombre del comedor popular'} value={nombreEntidad} onChange={(e) => setNombreEntidad(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm" />
              {rol === 'DONANTE' && (
                <input type="text" required maxLength={11} placeholder="RUC (11 dígitos)" value={ruc} onChange={(e) => setRuc(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm" />
              )}
              <div className="grid grid-cols-2 gap-2">
                <select value={distrito} onChange={(e) => setDistrito(e.target.value)} className="border rounded-lg px-2 py-2 text-sm">
                  <option value="HUANCAYO">Huancayo</option>
                  <option value="EL_TAMBO">El Tambo</option>
                  <option value="CHILCA">Chilca</option>
                </select>
                <input type="text" required placeholder="Teléfono" value={telefono} onChange={(e) => setTelefono(e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
              </div>
              <input type="text" required placeholder="Dirección en Huancayo" value={direccion} onChange={(e) => setDireccion(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </>
          )}

          <input type="email" required placeholder="Correo electrónico" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm" />
          <input type="password" required placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm" />

          <button type="submit" className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-lg transition">
            {modoRegistro ? 'Crear cuenta' : 'Ingresar a la plataforma'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => { setModoRegistro(!modoRegistro); setError(''); }}
          className="mt-4 w-full text-center text-sm text-emerald-700 font-medium hover:underline"
        >
          {modoRegistro ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate aquí'}
        </button>

        <div className="mt-4 pt-3 border-t text-center text-xs text-slate-500">
          Alimentos rescatados a la fecha: <strong>{metricas.kg_rescatados} kg</strong>
        </div>
      </div>
    </div>
  );
}