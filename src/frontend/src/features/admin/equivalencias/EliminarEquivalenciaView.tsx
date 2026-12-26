import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { mensajeDeError } from '../../../core/errores';
import { equivalenciasService, GrupoEquivalencia } from '../../../services/equivalencias.service';
import { botonFormulario } from './FormularioEquivalencia';

const EliminarEquivalenciaView: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const grupos: GrupoEquivalencia[] = location.state?.grupos || [];
  const [eliminando, setEliminando] = useState(false);

  if (grupos.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <p>No hay grupos de equivalencia seleccionados para eliminar.</p>
        <button onClick={() => navigate('/admin/equivalencias')}>Volver</button>
      </div>
    );
  }

  const handleConfirmar = async () => {
    setEliminando(true);
    const errores: string[] = [];
    for (const grupo of grupos) {
      try {
        await equivalenciasService.remove(grupo.id);
      } catch (err) {
        errores.push(`${grupo.nombre}: ${mensajeDeError(err, 'Error desconocido')}`);
      }
    }
    if (errores.length > 0) {
      alert(`❌ No se eliminaron ${errores.length} de ${grupos.length} grupos:\n\n${errores.join('\n')}`);
    } else {
      alert(`✅ ${grupos.length} grupo(s) eliminado(s) correctamente.`);
    }
    navigate('/admin/equivalencias');
  };

  return (
    <div style={{ background: '#e9e9e9', fontFamily: '"Courier New", monospace', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '20px' }}>
      <div style={{ width: '700px', background: '#ececec', padding: '30px', border: '1px solid #cfcfcf' }}>
        <h1 style={{ textAlign: 'center', fontSize: '24px', fontWeight: 'bold', textDecoration: 'underline', marginBottom: '30px', letterSpacing: '1px' }}>ELIMINAR GRUPO DE EQUIVALENCIA</h1>

        <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px', textAlign: 'center' }}>
          ¿Está seguro de eliminar {grupos.length === 1 ? 'este grupo' : `estos ${grupos.length} grupos`}?
        </div>

        <div style={{ background: '#f5f5f5', border: '1px solid #bdbdbd', padding: '15px', marginBottom: '20px' }}>
          {grupos.map((grupo) => (
            <div key={grupo.id} style={{ marginBottom: '12px', fontSize: '15px' }}>
              <strong>{grupo.nombre}</strong>
              <ul style={{ margin: '6px 0 0 0', fontSize: '14px' }}>
                {grupo.asignaturas.map((a) => (
                  <li key={a.id}>{a.codigo} · {a.nombre} ({a.titulaciones.join(', ')})</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div style={{ background: '#fff3cd', borderLeft: '4px solid #ffc107', padding: '12px 15px', marginBottom: '25px', fontSize: '14px' }}>
          <strong style={{ display: 'block', marginBottom: '5px' }}>⚠️ Efecto en los exámenes:</strong>
          Las asignaturas no se eliminan, pero se examinarán por separado la próxima vez que se genere el calendario.
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
          <button onClick={handleConfirmar} disabled={eliminando} style={{ ...botonFormulario, border: '1px solid #a71d2a', background: '#dc3545', color: 'white' }}>
            🗑️ Confirmar eliminación
          </button>
          <button onClick={() => navigate('/admin/equivalencias')} disabled={eliminando} style={{ ...botonFormulario, background: '#f3f0ec', color: 'black' }}>
            ❌ Cancelar
          </button>
        </div>

        <div style={{ marginTop: '25px', textAlign: 'center', fontSize: '11px', color: '#666' }}>
          Versión 1.0 · © 2026
        </div>
      </div>
    </div>
  );
};

export default EliminarEquivalenciaView;
