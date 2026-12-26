import React from 'react';
import { Grado } from '../../../services/grados.service';
import { DatosAsignatura, Plan, TipoAsignatura } from '../../../services/asignaturas.service';

export const botonFormulario: React.CSSProperties = { minWidth: '150px', padding: '10px 20px', borderRadius: '4px', fontSize: '15px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid #999', fontWeight: 'bold' };

const campo: React.CSSProperties = { boxSizing: 'border-box', padding: '8px 10px', fontFamily: 'inherit', fontSize: '15px', border: '1px solid #bdbdbd', background: 'white' };
const etiqueta: React.CSSProperties = { display: 'block', fontSize: '15px', fontWeight: 'bold', marginBottom: '6px' };
const seccion: React.CSSProperties = { background: '#f5f5f5', border: '1px solid #cfcfcf', padding: '15px', marginBottom: '20px' };
const celda: React.CSSProperties = { padding: '4px', textAlign: 'left', fontSize: '14px' };

export const planVacio = (): Plan => ({ gradoId: '', curso: 1, semestre: 1, tipo: 'OBLIGATORIA', nombre: null });

// Datos que faltan por rellenar, o null. El resto de reglas las comprueba el servidor.
export const datosPendientes = (datos: DatosAsignatura): string | null => {
  if (!datos.codigo.trim()) return 'Indique el código.';
  if (!datos.nombre.trim()) return 'Indique el nombre.';
  if (datos.planes.length === 0) return 'Añada al menos un grado.';
  if (datos.planes.some((p) => !p.gradoId)) return 'Hay una fila sin grado seleccionado.';
  return null;
};

interface Props {
  titulo: string;
  datos: DatosAsignatura;
  onDatos: (datos: DatosAsignatura) => void;
  grados: Grado[];
  codigoFijo?: boolean;
  children: React.ReactNode;
}

// Formulario común de crearAsignatura() y editarAsignatura(). Los botones (children)
// los pone cada vista.
const FormularioAsignatura: React.FC<Props> = ({ titulo, datos, onDatos, grados, codigoFijo, children }) => {
  const cambiar = (cambios: Partial<DatosAsignatura>) => onDatos({ ...datos, ...cambios });
  const cambiarPlan = (i: number, cambios: Partial<Plan>) =>
    cambiar({ planes: datos.planes.map((p, j) => (j === i ? { ...p, ...cambios } : p)) });

  return (
    <div style={{ background: '#e9e9e9', fontFamily: '"Courier New", monospace', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '20px' }}>
      <div style={{ width: '960px', background: '#ececec', padding: '25px', border: '1px solid #cfcfcf' }}>
        <h1 style={{ textAlign: 'center', fontSize: '24px', fontWeight: 'bold', textDecoration: 'underline', marginBottom: '25px', letterSpacing: '1px' }}>{titulo}</h1>

        <div style={{ ...seccion, display: 'grid', gridTemplateColumns: '180px 1fr 120px', gap: '15px' }}>
          <div>
            <label htmlFor="codigo" style={etiqueta}>Código:</label>
            <input type="text" id="codigo" value={datos.codigo} disabled={codigoFijo} maxLength={20} placeholder="IYA003" onChange={(e) => cambiar({ codigo: e.target.value })} style={{ ...campo, width: '100%', ...(codigoFijo && { background: '#e9ecef', color: '#666' }) }} />
          </div>
          <div>
            <label htmlFor="nombre" style={etiqueta}>Nombre:</label>
            <input type="text" id="nombre" value={datos.nombre} maxLength={150} onChange={(e) => cambiar({ nombre: e.target.value })} style={{ ...campo, width: '100%' }} />
          </div>
          <div>
            <label htmlFor="creditos" style={etiqueta}>Créditos:</label>
            <input type="number" id="creditos" value={datos.creditos || ''} min={1} max={30} onChange={(e) => cambiar({ creditos: Number(e.target.value) })} style={{ ...campo, width: '100%' }} />
          </div>
        </div>

        <div style={seccion}>
          <div style={etiqueta}>🎓 Grados en los que se imparte</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '10px' }}>
            <thead>
              <tr>
                <th style={{ ...celda, width: '26%' }}>Grado</th>
                <th style={celda}>Curso</th>
                <th style={celda}>Semestre</th>
                <th style={celda}>Tipo</th>
                <th style={{ ...celda, width: '30%' }}>Nombre en el grado</th>
                <th style={celda}></th>
              </tr>
            </thead>
            <tbody>
              {datos.planes.map((plan, i) => (
                <tr key={i}>
                  <td style={celda}>
                    <select aria-label={`Grado ${i + 1}`} value={plan.gradoId} onChange={(e) => cambiarPlan(i, { gradoId: e.target.value })} style={{ ...campo, width: '100%' }}>
                      <option value="">-- Seleccionar --</option>
                      {grados.map((g) => <option key={g.id} value={g.id}>{g.codigo} - {g.nombre}</option>)}
                    </select>
                  </td>
                  <td style={celda}>
                    <select aria-label={`Curso ${i + 1}`} value={plan.curso} onChange={(e) => cambiarPlan(i, { curso: Number(e.target.value) })} style={campo}>
                      {[1, 2, 3, 4].map((c) => <option key={c} value={c}>{c}.º</option>)}
                    </select>
                  </td>
                  <td style={celda}>
                    <select aria-label={`Semestre ${i + 1}`} value={plan.semestre} onChange={(e) => cambiarPlan(i, { semestre: Number(e.target.value) })} style={campo}>
                      {[1, 2].map((s) => <option key={s} value={s}>{s}.º</option>)}
                    </select>
                  </td>
                  <td style={celda}>
                    <select aria-label={`Tipo ${i + 1}`} value={plan.tipo} onChange={(e) => cambiarPlan(i, { tipo: e.target.value as TipoAsignatura })} style={campo}>
                      <option value="OBLIGATORIA">Obligatoria</option>
                      <option value="OPTATIVA">Optativa</option>
                    </select>
                  </td>
                  <td style={celda}>
                    <input type="text" aria-label={`Nombre en el grado ${i + 1}`} value={plan.nombre ?? ''} maxLength={150} placeholder="El mismo" onChange={(e) => cambiarPlan(i, { nombre: e.target.value || null })} style={{ ...campo, width: '100%' }} />
                  </td>
                  <td style={celda}>
                    <button type="button" aria-label={`Quitar grado ${i + 1}`} onClick={() => cambiar({ planes: datos.planes.filter((_, j) => j !== i) })} style={{ background: '#dc3545', color: 'white', border: 'none', padding: '4px 9px', fontFamily: 'inherit', cursor: 'pointer', borderRadius: '3px' }}>✖</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button type="button" onClick={() => cambiar({ planes: [...datos.planes, planVacio()] })} style={{ background: '#28a745', color: 'white', border: 'none', padding: '8px 12px', fontFamily: 'inherit', fontSize: '13px', cursor: 'pointer', borderRadius: '3px' }}>➕ Añadir grado</button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '20px', flexWrap: 'wrap' }}>{children}</div>

        <div style={{ marginTop: '25px', textAlign: 'center', fontSize: '11px', color: '#666' }}>Versión 1.0 · © 2026</div>
      </div>
    </div>
  );
};

export default FormularioAsignatura;
