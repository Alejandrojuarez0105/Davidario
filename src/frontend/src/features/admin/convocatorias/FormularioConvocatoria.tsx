import React, { useState } from 'react';
import { DatosConvocatoria, formatearFecha, VentanaCurso } from '../../../services/convocatorias.service';

export const botonFormulario: React.CSSProperties = { minWidth: '150px', padding: '10px 20px', borderRadius: '4px', fontSize: '15px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid #999', fontWeight: 'bold' };

const campo: React.CSSProperties = { boxSizing: 'border-box', padding: '8px 10px', fontFamily: 'inherit', fontSize: '15px', border: '1px solid #bdbdbd', background: 'white' };
const etiqueta: React.CSSProperties = { display: 'block', fontSize: '15px', fontWeight: 'bold', marginBottom: '6px' };
const seccion: React.CSSProperties = { background: '#f5f5f5', border: '1px solid #cfcfcf', padding: '15px', marginBottom: '20px' };
const ayuda: React.CSSProperties = { fontSize: '13px', color: '#666', margin: '0 0 12px 0' };
const linea: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' };
const ficha: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#dfe7ef', border: '1px solid #7ea0c0', padding: '5px 10px', fontSize: '14px' };
const botonQuitar: React.CSSProperties = { background: '#dc3545', color: 'white', border: 'none', padding: '3px 8px', fontFamily: 'inherit', fontSize: '12px', cursor: 'pointer', borderRadius: '3px' };
const botonAnadir: React.CSSProperties = { ...botonQuitar, background: '#28a745', padding: '8px 12px', fontSize: '13px' };

const CURSOS = [1, 2, 3, 4];

interface ListaProps {
  tipo: 'time' | 'date';
  nombre: string;
  valores: string[];
  onCambio: (valores: string[]) => void;
}

// Lista ordenada y sin repetidos de horas o fechas.
const ListaDeValores: React.FC<ListaProps> = ({ tipo, nombre, valores, onCambio }) => {
  const [nuevo, setNuevo] = useState('');

  const anadir = () => {
    if (!nuevo) return;
    onCambio([...new Set([...valores, nuevo])].sort());
    setNuevo('');
  };

  return (
    <div style={linea}>
      {valores.map((valor) => {
        const texto = tipo === 'date' ? formatearFecha(valor) : valor;
        return (
          <span key={valor} style={ficha}>
            {texto}
            <button type="button" aria-label={`Quitar ${nombre} ${texto}`} onClick={() => onCambio(valores.filter((v) => v !== valor))} style={botonQuitar}>✖</button>
          </span>
        );
      })}
      <input type={tipo} aria-label={`Nuevo ${nombre}`} value={nuevo} onChange={(e) => setNuevo(e.target.value)} style={campo} />
      <button type="button" aria-label={`Añadir ${nombre}`} onClick={anadir} style={botonAnadir}>➕ Añadir</button>
    </div>
  );
};

// Datos que faltan por rellenar, o null. El resto de reglas las comprueba el servidor.
export const datosPendientes = (datos: DatosConvocatoria): string | null => {
  if (!datos.cursoAcademico.trim()) return 'Indique el curso académico.';
  if (!datos.fechaInicio || !datos.fechaFin) return 'Indique las fechas de inicio y fin.';
  if (datos.ventanas.some((v) => !v.fechaInicio || !v.fechaFin)) return 'Hay ventanas de curso sin fechas.';
  if (datos.master && (!datos.master.fechaInicio || !datos.master.fechaFin)) return 'Indique las dos fechas del máster.';
  return null;
};

interface Props {
  titulo: string;
  datos: DatosConvocatoria;
  onDatos: (datos: DatosConvocatoria) => void;
  aviso?: React.ReactNode;
  children: React.ReactNode;
}

// Formulario común de crearConvocatoria() y editarConvocatoria(). Los botones
// (children) los pone cada vista.
const FormularioConvocatoria: React.FC<Props> = ({ titulo, datos, onDatos, aviso, children }) => {
  const cambiar = (cambios: Partial<DatosConvocatoria>) => onDatos({ ...datos, ...cambios });

  const cambiarVentana = (curso: number, cambios: Partial<VentanaCurso>) =>
    cambiar({ ventanas: datos.ventanas.map((v) => (v.curso === curso ? { ...v, ...cambios } : v)) });

  const cursosLibres = CURSOS.filter((curso) => !datos.ventanas.some((v) => v.curso === curso));

  const anadirVentana = (curso: number) =>
    cambiar({
      ventanas: [
        ...datos.ventanas,
        { curso, fechaInicio: datos.fechaInicio, fechaFin: datos.fechaFin, exigeDiaLibre: true },
      ].sort((a, b) => a.curso - b.curso),
    });

  return (
    <div style={{ background: '#e9e9e9', fontFamily: '"Courier New", monospace', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '20px' }}>
      <div style={{ width: '860px', background: '#ececec', padding: '25px', border: '1px solid #cfcfcf' }}>
        <h1 style={{ textAlign: 'center', fontSize: '24px', fontWeight: 'bold', textDecoration: 'underline', marginBottom: '25px', letterSpacing: '1px' }}>{titulo}</h1>

        {aviso}

        <div style={{ ...seccion, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px' }}>
          <div>
            <label htmlFor="cursoAcademico" style={etiqueta}>Curso académico:</label>
            <input type="text" id="cursoAcademico" value={datos.cursoAcademico} maxLength={9} placeholder="2026-2027" onChange={(e) => cambiar({ cursoAcademico: e.target.value })} style={{ ...campo, width: '100%' }} />
          </div>
          <div>
            <label htmlFor="semestre" style={etiqueta}>Semestre:</label>
            <select id="semestre" value={datos.semestre} onChange={(e) => cambiar({ semestre: Number(e.target.value) })} style={{ ...campo, width: '100%' }}>
              <option value={1}>1.º semestre</option>
              <option value={2}>2.º semestre</option>
            </select>
          </div>
          <div>
            <label htmlFor="fechaInicio" style={etiqueta}>Inicio:</label>
            <input type="date" id="fechaInicio" value={datos.fechaInicio} onChange={(e) => cambiar({ fechaInicio: e.target.value })} style={{ ...campo, width: '100%' }} />
          </div>
          <div>
            <label htmlFor="fechaFin" style={etiqueta}>Fin:</label>
            <input type="date" id="fechaFin" value={datos.fechaFin} onChange={(e) => cambiar({ fechaFin: e.target.value })} style={{ ...campo, width: '100%' }} />
          </div>
        </div>

        <div style={seccion}>
          <div style={etiqueta}>🕐 Franjas horarias</div>
          <p style={ayuda}>Horas de entrada a los exámenes.</p>
          <ListaDeValores tipo="time" nombre="franja" valores={datos.franjas} onCambio={(franjas) => cambiar({ franjas })} />
        </div>

        <div style={seccion}>
          <div style={etiqueta}>🎉 Festivos</div>
          <p style={ayuda}>Días sin exámenes. Los sábados y domingos ya se excluyen.</p>
          <ListaDeValores tipo="date" nombre="festivo" valores={datos.festivos} onCambio={(festivos) => cambiar({ festivos })} />
        </div>

        <div style={seccion}>
          <div style={etiqueta}>📅 Fechas propias de un curso</div>
          <p style={ayuda}>Solo para los cursos de grado con un periodo distinto, por ejemplo 4.º en la primera semana. Los exámenes de Inglés no las siguen, porque los comparten muchos grados.</p>
          {datos.ventanas.map((v) => (
            <div key={v.curso} style={{ ...linea, marginBottom: '10px' }}>
              <strong style={{ width: '90px' }}>{v.curso}.º curso</strong>
              <input type="date" aria-label={`Inicio de ${v.curso}.º`} value={v.fechaInicio} onChange={(e) => cambiarVentana(v.curso, { fechaInicio: e.target.value })} style={campo} />
              <span>a</span>
              <input type="date" aria-label={`Fin de ${v.curso}.º`} value={v.fechaFin} onChange={(e) => cambiarVentana(v.curso, { fechaFin: e.target.value })} style={campo} />
              <label style={{ fontSize: '14px' }}>
                <input type="checkbox" aria-label={`Día libre en ${v.curso}.º`} checked={v.exigeDiaLibre} onChange={(e) => cambiarVentana(v.curso, { exigeDiaLibre: e.target.checked })} /> Día libre entre exámenes
              </label>
              <button type="button" aria-label={`Quitar ventana de ${v.curso}.º`} onClick={() => cambiar({ ventanas: datos.ventanas.filter((otra) => otra.curso !== v.curso) })} style={botonQuitar}>✖</button>
            </div>
          ))}
          <div style={linea}>
            {cursosLibres.map((curso) => (
              <button type="button" key={curso} onClick={() => anadirVentana(curso)} style={botonAnadir}>➕ {curso}.º curso</button>
            ))}
          </div>
        </div>

        <div style={seccion}>
          <div style={etiqueta}>🎓 Exámenes de máster</div>
          <p style={ayuda}>
            Van siempre a las 17:30, en días distintos y en un aula solo para ellos. En las demás aulas puede haber exámenes de grado.
          </p>
          <label style={{ fontSize: '15px' }}>
            <input
              type="checkbox"
              id="masterConFechas"
              checked={datos.master !== null}
              onChange={(e) => cambiar({ master: e.target.checked ? { fechaInicio: datos.fechaInicio, fechaFin: datos.fechaFin } : null })}
            /> Tienen fechas distintas de las de los grados
          </label>
          {datos.master && (
            <div style={{ ...linea, marginTop: '12px' }}>
              <strong style={{ width: '90px' }}>Máster</strong>
              <input type="date" aria-label="Inicio del máster" value={datos.master.fechaInicio} onChange={(e) => cambiar({ master: { ...datos.master!, fechaInicio: e.target.value } })} style={campo} />
              <span>a</span>
              <input type="date" aria-label="Fin del máster" value={datos.master.fechaFin} onChange={(e) => cambiar({ master: { ...datos.master!, fechaFin: e.target.value } })} style={campo} />
            </div>
          )}
        </div>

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

export default FormularioConvocatoria;
