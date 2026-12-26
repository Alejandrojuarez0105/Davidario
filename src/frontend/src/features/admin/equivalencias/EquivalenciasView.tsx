import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEquivalencias } from '../../../hooks/useEquivalencias';
import { coincide } from '../../../services/equivalencias.service';

const celda: React.CSSProperties = { border: '1px solid #bdbdbd', padding: '12px 10px', textAlign: 'left', verticalAlign: 'top' };
const boton: React.CSSProperties = { minWidth: '160px', padding: '12px 20px', borderRadius: '4px', fontSize: '15px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid #999', fontWeight: 'bold' };

const EquivalenciasView: React.FC = () => {
  const { grupos, loading, error } = useEquivalencias();
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');
  const [seleccionados, setSeleccionados] = useState<string[]>([]);

  const gruposFiltrados = grupos.filter((grupo) => 
    !busqueda.trim() || grupo.asignaturas.some((asignatura) => coincide(asignatura, busqueda))
  );
  // Solo cuentan los visibles: así no se elimina un grupo oculto por la búsqueda.
  const visiblesSeleccionados = gruposFiltrados.filter((grupo) => seleccionados.includes(grupo.id));
  const todosSeleccionados = gruposFiltrados.length > 0 && visiblesSeleccionados.length === gruposFiltrados.length;

  const toggleSeleccion = (id: string) => {
    setSeleccionados((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const toggleSeleccionarTodos = () => {
    setSeleccionados(todosSeleccionados ? [] : gruposFiltrados.map((grupo) => grupo.id));
  };

  const handleEliminar = () => {
    if (visiblesSeleccionados.length === 0) {
      alert('⚠️ No hay ningún grupo seleccionado para eliminar.');
      return;
    }
    navigate('/admin/equivalencias/eliminar', { state: { grupos: visiblesSeleccionados } });
  };

  return (
    <div style={{ background: '#e9e9e9', fontFamily: '"Courier New", monospace', display: 'flex', justifyContent: 'center', padding: '20px', minHeight: '100vh' }}>
      <div style={{ width: '1100px', background: '#ececec', padding: '20px', border: '1px solid #cfcfcf' }}>
        <h1 style={{ textAlign: 'center', fontSize: '28px', fontWeight: 'bold', textDecoration: 'underline', marginBottom: '15px', letterSpacing: '1px' }}>
          ADMINISTRACIÓN DE EQUIVALENCIAS
        </h1>
        <p style={{ textAlign: 'center', fontSize: '14px', color: '#555', marginBottom: '25px' }}>
          Las asignaturas de un mismo grupo se examinan juntas en un único examen.
        </p>

        {error && <div style={{ color: 'red', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}

        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '25px', background: 'white' }}>
          <thead>
            <tr style={{ background: '#dfe7ef' }}>
              <th style={{ ...celda, width: '40px', textAlign: 'center' }}>
                <input type="checkbox" aria-label="Seleccionar todos" checked={todosSeleccionados} onChange={toggleSeleccionarTodos} />
              </th>
              <th style={{ ...celda, width: '280px' }}>GRUPO</th>
              <th style={celda}>ASIGNATURAS</th>
              <th style={{ ...celda, width: '100px' }}>ACCIÓN</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: '20px' }}>Cargando equivalencias...</td></tr>
            ) : gruposFiltrados.length === 0 ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: '20px' }}>No hay grupos de equivalencia disponibles</td></tr>
            ) : (
              gruposFiltrados.map((grupo) => (
                <tr key={grupo.id} style={{ background: seleccionados.includes(grupo.id) ? '#b8d4f0' : 'transparent' }}>
                  <td style={{ ...celda, textAlign: 'center' }}>
                    <input type="checkbox" aria-label={`Seleccionar ${grupo.nombre}`} checked={seleccionados.includes(grupo.id)} onChange={() => toggleSeleccion(grupo.id)} />
                  </td>
                  <td style={celda}>
                    <strong>{grupo.nombre}</strong>
                    {grupo.asignaturas.length < 2 && (
                      <div style={{ color: '#dc3545', fontSize: '12px', marginTop: '6px' }}>⚠️ Quedan menos de dos asignaturas</div>
                    )}
                  </td>
                  <td style={celda}>
                    {grupo.asignaturas.length === 0 ? '-' : grupo.asignaturas.map((asignatura) => (
                      <div key={asignatura.id} style={{ marginBottom: '4px' }}>
                        <strong>{asignatura.codigo}</strong> · {asignatura.nombre} ({asignatura.titulaciones.join(', ')})
                      </div>
                    ))}
                  </td>
                  <td style={celda}>
                    <button
                      onClick={() => navigate(`/admin/equivalencias/editar/${grupo.id}`)}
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
          <label htmlFor="busqueda" style={{ fontSize: '16px', fontWeight: 'bold' }}>🔍 BUSCAR:</label>
          <input
            type="text"
            id="busqueda"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Código o nombre de asignatura..."
            style={{ padding: '8px 12px', fontFamily: 'inherit', fontSize: '14px', border: '1px solid #bdbdbd', background: 'white', width: '320px' }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '25px', flexWrap: 'wrap' }}>
          <button onClick={() => navigate('/admin/equivalencias/crear')} style={{ ...boton, background: '#28a745', color: 'white' }}>
            ➕ Crear nuevo
          </button>
          <button onClick={() => navigate('/admin/equivalencias/importar')} style={{ ...boton, background: '#2d89ef', color: 'white' }}>
            📎 Importar equivalencias
          </button>
          <button onClick={handleEliminar} style={{ ...boton, background: '#dc3545', color: 'white' }}>
            🗑️ Eliminar seleccionado
          </button>
          <button onClick={() => navigate('/admin')} style={{ ...boton, background: '#f3f0ec', color: 'black' }}>
            🚪 Salir
          </button>
        </div>
      </div>
    </div>
  );
};

export default EquivalenciasView;
