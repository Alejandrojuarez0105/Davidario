import React, { useEffect, useState } from 'react';
import { mensajeDeError } from '../../../core/errores';
import { AsignaturaSeleccionable, coincide, equivalenciasService } from '../../../services/equivalencias.service';

const MAX_RESULTADOS = 50;

export const botonFormulario: React.CSSProperties = { minWidth: '150px', padding: '10px 20px', borderRadius: '4px', fontSize: '15px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid #999', fontWeight: 'bold' };

const campo: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', fontFamily: 'inherit', fontSize: '16px', border: '1px solid #bdbdbd', background: 'white' };
const etiqueta: React.CSSProperties = { display: 'block', fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' };
const lista: React.CSSProperties = { border: '1px solid #bdbdbd', background: 'white', overflowY: 'auto', fontSize: '14px' };
const fila: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '8px 12px', borderBottom: '1px solid #cfcfcf' };
const botonFila: React.CSSProperties = { color: 'white', border: 'none', padding: '4px 10px', fontFamily: 'inherit', fontSize: '12px', cursor: 'pointer', borderRadius: '3px', whiteSpace: 'nowrap' };

interface Props {
  titulo: string;
  // Grupo que se edita; sin él, solo se pueden elegir asignaturas sin grupo.
  grupoId?: string;
  nombre: string;
  asignaturaIds: string[];
  onNombre: (nombre: string) => void;
  onAsignaturas: (ids: string[]) => void;
  children: React.ReactNode;
}

// Devuelve el error de los datos del formulario, o null si son válidos.
export const validarEquivalencia = (nombre: string, asignaturaIds: string[]): string | null => {
  if (!nombre.trim()) return 'El nombre del grupo es obligatorio.';
  if (asignaturaIds.length < 2) return 'Un grupo de equivalencia necesita al menos dos asignaturas.';
  return null;
};

// Formulario común de crearEquivalencia() y editarEquivalencia(). Los botones
// (children) los pone cada vista.
const FormularioEquivalencia: React.FC<Props> = ({ titulo, grupoId, nombre, asignaturaIds, onNombre, onAsignaturas, children }) => {
  const [asignaturas, setAsignaturas] = useState<AsignaturaSeleccionable[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [criterio, setCriterio] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setAsignaturas(await equivalenciasService.findAsignaturas());
      } catch (err) {
        setError(mensajeDeError(err, 'Error al cargar las asignaturas'));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const elegidas = asignaturas.filter((a) => asignaturaIds.includes(a.id));
  const resultados = criterio.trim()
    ? asignaturas.filter((a) => !asignaturaIds.includes(a.id) && coincide(a, criterio))
    : [];

  const describir = (a: AsignaturaSeleccionable) => (
    <span><strong>{a.codigo}</strong> · {a.nombre} ({a.titulaciones.join(', ')})</span>
  );

  return (
    <div style={{ background: '#e9e9e9', fontFamily: '"Courier New", monospace', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '20px' }}>
      <div style={{ width: '800px', background: '#ececec', padding: '25px', border: '1px solid #cfcfcf' }}>
        <h1 style={{ textAlign: 'center', fontSize: '24px', fontWeight: 'bold', textDecoration: 'underline', marginBottom: '30px', letterSpacing: '1px' }}>{titulo}</h1>

        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="nombre" style={etiqueta}>Nombre del grupo:</label>
          <input type="text" id="nombre" value={nombre} maxLength={150} onChange={(e) => onNombre(e.target.value)} placeholder="Ej: Análisis de la conducta en el deporte" style={campo} />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <div style={etiqueta}>Asignaturas del grupo ({asignaturaIds.length}):</div>
          <div style={lista}>
            {loading ? (
              <div style={{ padding: '12px' }}>Cargando asignaturas...</div>
            ) : error ? (
              <div style={{ padding: '12px', color: 'red' }}>{error}</div>
            ) : elegidas.length === 0 ? (
              <div style={{ padding: '12px', color: '#666' }}>Busque y añada al menos dos asignaturas.</div>
            ) : (
              elegidas.map((a) => (
                <div key={a.id} style={fila}>
                  {describir(a)}
                  <button type="button" aria-label={`Quitar ${a.codigo}`} onClick={() => onAsignaturas(asignaturaIds.filter((id) => id !== a.id))} style={{ ...botonFila, background: '#dc3545' }}>✖ Quitar</button>
                </div>
              ))
            )}
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="criterio" style={etiqueta}>🔍 Buscar asignaturas:</label>
          <input type="text" id="criterio" value={criterio} onChange={(e) => setCriterio(e.target.value)} placeholder="Código o nombre..." style={campo} />
          {criterio.trim() && !loading && !error && (
            <div style={{ ...lista, maxHeight: '260px', borderTop: 'none' }}>
              {resultados.length === 0 && <div style={{ padding: '12px', color: '#666' }}>No hay más asignaturas que coincidan.</div>}
              {resultados.slice(0, MAX_RESULTADOS).map((a) => (
                <div key={a.id} style={fila}>
                  {describir(a)}
                  {a.grupo && a.grupo.id !== grupoId ? (
                    <span style={{ fontSize: '12px', color: '#666' }}>Ya está en «{a.grupo.nombre}»</span>
                  ) : (
                    <button type="button" aria-label={`Añadir ${a.codigo}`} onClick={() => onAsignaturas([...asignaturaIds, a.id])} style={{ ...botonFila, background: '#28a745' }}>➕ Añadir</button>
                  )}
                </div>
              ))}
              {resultados.length > MAX_RESULTADOS && (
                <div style={{ padding: '12px', color: '#666' }}>Se muestran {MAX_RESULTADOS} de {resultados.length}. Concrete la búsqueda.</div>
              )}
            </div>
          )}
        </div>

        <hr style={{ border: 'none', borderTop: '2px solid #cfcfcf', margin: '25px 0 20px 0' }} />

        <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '20px', flexWrap: 'wrap' }}>
          {children}
        </div>

        <div style={{ marginTop: '25px', textAlign: 'center', fontSize: '11px', color: '#666' }}>
          Versión 1.0 · © 2026
        </div>
      </div>
    </div>
  );
};

export default FormularioEquivalencia;
