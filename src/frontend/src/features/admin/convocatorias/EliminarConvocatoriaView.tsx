import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { mensajeDeError } from '../../../core/errores';
import { Convocatoria, convocatoriasService, ESTADOS, formatearFecha, nombreConvocatoria } from '../../../services/convocatorias.service';
import { botonFormulario } from './FormularioConvocatoria';

const EliminarConvocatoriaView: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const convocatorias: Convocatoria[] = location.state?.convocatorias || [];
  const [eliminando, setEliminando] = useState(false);

  if (convocatorias.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <p>No hay convocatorias seleccionadas para eliminar.</p>
        <button onClick={() => navigate('/admin/convocatorias')}>Volver</button>
      </div>
    );
  }

  const numExamenes = convocatorias.reduce((total, c) => total + c.numExamenes, 0);
  const hayConfirmadas = convocatorias.some((c) => c.estado === 'CONFIRMADA');

  const handleConfirmar = async () => {
    if (numExamenes > 0 && !window.confirm(`⚠️ También se eliminarán ${numExamenes} examen(es).\n\nEsta acción es irreversible. ¿Desea continuar?`)) {
      return;
    }

    setEliminando(true);
    const errores: string[] = [];
    for (const convocatoria of convocatorias) {
      try {
        await convocatoriasService.remove(convocatoria.id);
      } catch (err) {
        errores.push(`${nombreConvocatoria(convocatoria)}: ${mensajeDeError(err, 'Error desconocido')}`);
      }
    }
    if (errores.length > 0) {
      alert(`❌ No se eliminaron ${errores.length} de ${convocatorias.length} convocatorias:\n\n${errores.join('\n')}`);
    } else {
      alert(`✅ ${convocatorias.length} convocatoria(s) eliminada(s) correctamente.`);
    }
    navigate('/admin/convocatorias');
  };

  return (
    <div style={{ background: '#e9e9e9', fontFamily: '"Courier New", monospace', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '20px' }}>
      <div style={{ width: '700px', background: '#ececec', padding: '30px', border: '1px solid #cfcfcf' }}>
        <h1 style={{ textAlign: 'center', fontSize: '24px', fontWeight: 'bold', textDecoration: 'underline', marginBottom: '30px', letterSpacing: '1px' }}>ELIMINAR CONVOCATORIA</h1>

        <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px', textAlign: 'center' }}>
          ¿Está seguro de eliminar {convocatorias.length === 1 ? 'esta convocatoria' : `estas ${convocatorias.length} convocatorias`}?
        </div>

        <div style={{ background: '#f5f5f5', border: '1px solid #bdbdbd', padding: '15px', marginBottom: '20px' }}>
          {convocatorias.map((c) => (
            <div key={c.id} style={{ marginBottom: '12px', fontSize: '15px' }}>
              <strong>{nombreConvocatoria(c)}</strong> ({ESTADOS[c.estado].texto})
              <div style={{ fontSize: '14px', marginTop: '4px' }}>
                Del {formatearFecha(c.fechaInicio)} al {formatearFecha(c.fechaFin)} · {c.numExamenes} examen(es)
              </div>
            </div>
          ))}
        </div>

        <div style={{ background: '#f8d7da', border: '2px solid #dc3545', color: '#721c24', padding: '15px', marginBottom: '25px', textAlign: 'center', fontSize: '14px' }}>
          {hayConfirmadas
            ? '⛔ Una convocatoria confirmada no se puede eliminar. Vuelva al listado y quítela de la selección.'
            : `⚠️ Esta acción es irreversible. ${numExamenes > 0 ? `También se eliminarán ${numExamenes} examen(es).` : 'No hay exámenes asociados.'}`}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
          {!hayConfirmadas && (
            <button onClick={handleConfirmar} disabled={eliminando} style={{ ...botonFormulario, border: '1px solid #a71d2a', background: '#dc3545', color: 'white' }}>
              🗑️ Confirmar eliminación
            </button>
          )}
          <button onClick={() => navigate('/admin/convocatorias')} disabled={eliminando} style={{ ...botonFormulario, background: '#f3f0ec', color: 'black' }}>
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

export default EliminarConvocatoriaView;
