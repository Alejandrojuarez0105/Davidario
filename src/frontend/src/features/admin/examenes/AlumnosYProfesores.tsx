import React from 'react';
import { Profesor } from '../../../services/profesores.service';

const etiqueta: React.CSSProperties = { display: 'block', fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' };
const campo: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', fontFamily: 'inherit', fontSize: '16px', border: '1px solid #bdbdbd', background: 'white' };
const ayuda: React.CSSProperties = { fontSize: '13px', color: '#666', margin: '6px 0 0 0' };

export const ALUMNOS_VALIDO = /^\d{1,5}$/;

interface Props {
  profesores: Profesor[];
  numAlumnos: string;
  ordenadores: boolean;
  turnos: number;
  profesorIds: string[];
  onAlumnos: (valor: string) => void;
  onOrdenadores: (valor: boolean) => void;
  onTurnos: (valor: number) => void;
  onProfesores: (ids: string[]) => void;
}

// Parte común de crearExamen() y editarExamen(): alumnos, turnos,
// ordenadores y profesores del examen.
const AlumnosYProfesores: React.FC<Props> = ({
  profesores, numAlumnos, ordenadores, turnos, profesorIds, onAlumnos, onOrdenadores, onTurnos, onProfesores,
}) => {
  const nombre = (id: string) => {
    const p = profesores.find((x) => x.id === id);
    return p ? `${p.usuario.nombre} ${p.usuario.apellido}` : 'Profesor eliminado';
  };

  return (
    <>
      <div style={{ marginBottom: '20px' }}>
        <label htmlFor="numAlumnos" style={etiqueta}>Número de alumnos:</label>
        <input type="number" id="numAlumnos" min={0} max={99999} value={numAlumnos} onChange={(e) => onAlumnos(e.target.value)} style={campo} />
      </div>
      <div style={{ marginBottom: '20px' }}>
        <label htmlFor="turnos" style={etiqueta}>Turnos:</label>
        <select id="turnos" value={turnos} onChange={(e) => onTurnos(Number(e.target.value))} style={campo}>
          <option value={1}>Todos a la vez</option>
          <option value={2}>En 2 turnos</option>
          <option value={3}>En 3 turnos</option>
        </select>
        <p style={ayuda}>Por turnos, los alumnos pasan en grupos por las mismas aulas, uno detrás de otro.</p>
      </div>
      <div style={{ marginBottom: '20px' }}>
        <label style={{ ...etiqueta, display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
          <input type="checkbox" id="ordenadores" checked={ordenadores} onChange={(e) => onOrdenadores(e.target.checked)} style={{ width: '18px', height: '18px' }} />
          Necesita ordenadores
        </label>
      </div>
      <div style={{ marginBottom: '20px' }}>
        <label htmlFor="profesor" style={etiqueta}>Profesores:</label>
        {profesorIds.map((id, i) => (
          <div key={id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '6px 0', borderBottom: '1px solid #cfcfcf' }}>
            <span>{nombre(id)}{i === 0 && ' (responsable)'}</span>
            <button
              type="button"
              aria-label={`Quitar a ${nombre(id)}`}
              onClick={() => onProfesores(profesorIds.filter((x) => x !== id))}
              style={{ background: '#dc3545', color: 'white', border: 'none', padding: '4px 12px', fontFamily: 'inherit', fontSize: '13px', cursor: 'pointer', borderRadius: '3px' }}
            >
              Quitar
            </button>
          </div>
        ))}
        <select id="profesor" value="" onChange={(e) => e.target.value && onProfesores([...profesorIds, e.target.value])} style={{ ...campo, marginTop: '8px' }}>
          <option value="">-- Añadir profesor --</option>
          {profesores.filter((p) => !profesorIds.includes(p.id)).map((p) => (
            <option key={p.id} value={p.id}>{p.usuario.nombre} {p.usuario.apellido}</option>
          ))}
        </select>
        <p style={ayuda}>El generador solo usará a estos profesores. Las aulas que falten por cubrir quedarán como «Cuidador».</p>
      </div>
    </>
  );
};

export default AlumnosYProfesores;
