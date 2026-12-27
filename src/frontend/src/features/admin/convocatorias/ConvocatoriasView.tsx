import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConvocatorias } from '../../../hooks/useConvocatorias';
import { ESTADOS, formatearFecha, nombreConvocatoria } from '../../../services/convocatorias.service';

const celda: React.CSSProperties = { border: '1px solid #bdbdbd', padding: '12px 10px', textAlign: 'left' };
const deMaster: React.CSSProperties = { fontSize: '13px', color: '#666', marginTop: '4px' };
const filtro: React.CSSProperties = { padding: '8px 12px', fontFamily: 'inherit', fontSize: '14px', border: '1px solid #bdbdbd', background: 'white' };
const boton: React.CSSProperties = { minWidth: '160px', padding: '12px 20px', borderRadius: '4px', fontSize: '15px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid #999', fontWeight: 'bold' };

const ConvocatoriasView: React.FC = () => {
  const { convocatorias, loading, error } = useConvocatorias();
  const navigate = useNavigate();
  const [curso, setCurso] = useState('');
  const [semestre, setSemestre] = useState('');
  const [seleccionadas, setSeleccionadas] = useState<string[]>([]);

  const cursos = [...new Set(convocatorias.map((c) => c.cursoAcademico))].sort().reverse();
  const filtradas = convocatorias.filter(
    (c) => (!curso || c.cursoAcademico === curso) && (!semestre || c.semestre === Number(semestre))
  );
  // Solo cuentan las visibles: así no se elimina una convocatoria oculta por el filtro.
  const visiblesSeleccionadas = filtradas.filter((c) => seleccionadas.includes(c.id));
  const todasSeleccionadas = filtradas.length > 0 && visiblesSeleccionadas.length === filtradas.length;

  const toggleSeleccion = (id: string) => {
    setSeleccionadas((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleEliminar = () => {
    if (visiblesSeleccionadas.length === 0) {
      alert('⚠️ No hay ninguna convocatoria seleccionada para eliminar.');
      return;
    }
    navigate('/admin/convocatorias/eliminar', { state: { convocatorias: visiblesSeleccionadas } });
  };

  return (
    <div style={{ background: '#e9e9e9', fontFamily: '"Courier New", monospace', display: 'flex', justifyContent: 'center', padding: '20px', minHeight: '100vh' }}>
      <div style={{ width: '1100px', background: '#ececec', padding: '20px', border: '1px solid #cfcfcf' }}>
        <h1 style={{ textAlign: 'center', fontSize: '28px', fontWeight: 'bold', textDecoration: 'underline', marginBottom: '25px', letterSpacing: '1px' }}>
          ADMINISTRACIÓN DE CONVOCATORIAS
        </h1>

        {error && <div style={{ color: 'red', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}

        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '25px', background: 'white' }}>
          <thead>
            <tr style={{ background: '#dfe7ef' }}>
              <th style={{ ...celda, width: '40px', textAlign: 'center' }}>
                <input type="checkbox" aria-label="Seleccionar todas" checked={todasSeleccionadas} onChange={() => setSeleccionadas(todasSeleccionadas ? [] : filtradas.map((c) => c.id))} />
              </th>
              <th style={celda}>CONVOCATORIA</th>
              <th style={celda}>INICIO</th>
              <th style={celda}>FIN</th>
              <th style={celda}>FRANJAS</th>
              <th style={celda}>EXÁMENES</th>
              <th style={celda}>ESTADO</th>
              <th style={{ ...celda, width: '100px' }}>ACCIÓN</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: '20px' }}>Cargando convocatorias...</td></tr>
            ) : filtradas.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: '20px' }}>No hay convocatorias disponibles</td></tr>
            ) : (
              filtradas.map((c) => (
                <tr key={c.id} style={{ background: seleccionadas.includes(c.id) ? '#b8d4f0' : 'transparent' }}>
                  <td style={{ ...celda, textAlign: 'center' }}>
                    <input type="checkbox" aria-label={`Seleccionar ${nombreConvocatoria(c)}`} checked={seleccionadas.includes(c.id)} onChange={() => toggleSeleccion(c.id)} />
                  </td>
                  <td style={celda}><strong>{nombreConvocatoria(c)}</strong></td>
                  <td style={celda}>{formatearFecha(c.fechaInicio)}{c.master && <div style={deMaster}>Máster: {formatearFecha(c.master.fechaInicio)}</div>}</td>
                  <td style={celda}>{formatearFecha(c.fechaFin)}{c.master && <div style={deMaster}>Máster: {formatearFecha(c.master.fechaFin)}</div>}</td>
                  <td style={celda}>{c.franjas.join(', ')}</td>
                  <td style={celda}>{c.numExamenes}</td>
                  <td style={celda}><strong style={{ color: ESTADOS[c.estado].color }}>{ESTADOS[c.estado].texto}</strong></td>
                  <td style={celda}>
                    <button
                      onClick={() => navigate(`/admin/convocatorias/editar/${c.id}`)}
                      style={{ background: '#2d89ef', color: 'white', border: 'none', padding: '5px 15px', fontFamily: 'inherit', fontSize: '13px', cursor: 'pointer', borderRadius: '3px' }}
                    >
                      Editar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '15px', marginBottom: '25px' }}>
          <span style={{ fontSize: '16px', fontWeight: 'bold' }}>🔍 FILTRAR:</span>
          <select id="filtroCurso" aria-label="Curso académico" value={curso} onChange={(e) => setCurso(e.target.value)} style={filtro}>
            <option value="">Todos los cursos</option>
            {cursos.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select id="filtroSemestre" aria-label="Semestre" value={semestre} onChange={(e) => setSemestre(e.target.value)} style={filtro}>
            <option value="">Los dos semestres</option>
            <option value="1">1.º semestre</option>
            <option value="2">2.º semestre</option>
          </select>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '25px', flexWrap: 'wrap' }}>
          <button onClick={() => navigate('/admin/convocatorias/crear')} style={{ ...boton, background: '#28a745', color: 'white' }}>
            ➕ Crear nueva
          </button>
          <button onClick={handleEliminar} style={{ ...boton, background: '#dc3545', color: 'white' }}>
            🗑️ Eliminar seleccionada
          </button>
          <button onClick={() => navigate('/admin')} style={{ ...boton, background: '#f3f0ec', color: 'black' }}>
            🚪 Salir
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConvocatoriasView;
