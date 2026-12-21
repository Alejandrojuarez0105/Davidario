import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const panelPorRol: Record<string, string> = {
  Admin: '/admin',
  Profesor: '/profesor',
  Alumno: '/alumno',
};

const botonBase: React.CSSProperties = {
  minWidth: '150px',
  padding: '12px 20px',
  borderRadius: '4px',
  fontSize: '16px',
  fontFamily: 'inherit',
  cursor: 'pointer',
  fontWeight: 'bold',
};

// Página 404: se muestra para cualquier ruta que no exista, con o sin sesión.
// Ofrece volver al panel del rol del usuario o, si no hay sesión, al login.
const NotFoundView: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const destino = (user?.rol && panelPorRol[user.rol]) || '/login';
  const textoDestino = destino === '/login' ? '🔑 Ir al inicio de sesión' : '🏠 Ir a mi panel';

  return (
    <div style={{
      background: '#e9e9e9',
      fontFamily: '"Courier New", monospace',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      padding: '20px'
    }}>
      <div style={{
        width: '450px',
        background: '#ececec',
        padding: '30px',
        border: '1px solid #cfcfcf',
        textAlign: 'center'
      }}>

        <div style={{ marginBottom: '20px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', margin: 0, letterSpacing: '2px' }}>UE</h1>
          <div style={{ fontSize: '12px', color: '#555', marginTop: '5px' }}>Universidad Europea del Atlántico</div>
        </div>

        <div style={{ fontSize: '64px', fontWeight: 'bold', letterSpacing: '4px', marginBottom: '10px' }}>404</div>

        <div style={{
          fontSize: '24px',
          fontWeight: 'bold',
          textDecoration: 'underline',
          marginBottom: '25px',
          letterSpacing: '1px'
        }}>Página no encontrada</div>

        <div style={{ fontSize: '16px', marginBottom: '25px', lineHeight: '1.5', color: '#333' }}>
          <p>La dirección que ha introducido no existe o ya no está disponible.</p>
        </div>

        <div style={{
          background: '#e7f3ff',
          padding: '12px',
          marginBottom: '25px',
          borderLeft: '4px solid #2d89ef',
          fontSize: '13px',
          textAlign: 'left',
          wordBreak: 'break-all'
        }}>
          <strong style={{ display: 'block', marginBottom: '5px' }}>🔗 Dirección solicitada:</strong>
          <span>{pathname}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
          <button
            onClick={() => navigate(-1)}
            style={{ ...botonBase, border: '1px solid #999', background: '#f3f0ec', color: 'black' }}
          >
            ⬅️ Volver
          </button>
          <button
            onClick={() => navigate(destino, { replace: true })}
            style={{ ...botonBase, border: '1px solid #1b5fa8', background: '#2d89ef', color: 'white' }}
          >
            {textoDestino}
          </button>
        </div>

        <div style={{ marginTop: '25px', fontSize: '11px', color: '#666' }}>
          Versión 1.0 · © 2026
        </div>

      </div>
    </div>
  );
};

export default NotFoundView;
