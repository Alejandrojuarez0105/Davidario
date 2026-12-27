import React, { useEffect, useState } from 'react';
import { PreparacionCalendario } from '../../../services/calendario.service';

const boton: React.CSSProperties = { minWidth: '180px', padding: '12px 20px', borderRadius: '4px', fontSize: '15px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid #999', fontWeight: 'bold' };
const botones: React.CSSProperties = { display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '25px', flexWrap: 'wrap' };
const caja: React.CSSProperties = { background: '#f5f5f5', border: '1px solid #cfcfcf', padding: '15px', marginBottom: '20px' };
const cajaAzul: React.CSSProperties = { background: '#e7f3ff', borderLeft: '4px solid #2d89ef', padding: '15px 18px', marginBottom: '20px' };
const subtitulo: React.CSSProperties = { fontSize: '16px', margin: '0 0 12px 0', paddingBottom: '8px', borderBottom: '1px solid #cfcfcf' };
const lista: React.CSSProperties = { margin: 0, paddingLeft: '45px', lineHeight: 1.8, fontSize: '15px' };
const nota: React.CSSProperties = { textAlign: 'center', fontStyle: 'italic', color: '#666', fontSize: '14px' };

const numero = (n: number) => n.toLocaleString('es-ES', { useGrouping: true });
const SUMA = '(suma de todos los exámenes)';

interface PropsAdvertencia {
  preparacion: PreparacionCalendario;
  onGenerar: () => void;
  onCancelar: () => void;
}

// Pantalla 1 del prototipo: ya hay un calendario y se va a reemplazar.
export const Advertencia: React.FC<PropsAdvertencia> = ({ preparacion: { actual, datos }, onGenerar, onCancelar }) => (
  <>
    <div role="alert" style={{ background: '#fff3cd', border: '1px solid #ffc107', borderLeft: '6px solid #ffc107', color: '#856404', padding: '18px', marginBottom: '20px', textAlign: 'center', fontWeight: 'bold' }}>
      ⚠️ ADVERTENCIA: Calendario existente será reemplazado
    </div>
    {actual && (
      <div style={caja}>
        <h3 style={subtitulo}>Calendario actual:</h3>
        <ul style={lista}>
          {actual.generadaEn && <li>Generado: {new Date(actual.generadaEn).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}</li>}
          <li>Exámenes programados: {numero(actual.examenes)}</li>
          <li>Profesores asignados: {numero(actual.profesores)}</li>
          <li>Aulas utilizadas: {numero(actual.aulas)}</li>
          <li>Estudiantes afectados: {numero(actual.alumnos)} {SUMA}</li>
        </ul>
      </div>
    )}
    <div style={caja}>
      <h3 style={subtitulo}>Datos disponibles para nueva generación:</h3>
      <ul style={lista}>
        <li>Grados configurados: {numero(datos.grados)}</li>
        <li>Asignaturas definidas: {numero(datos.asignaturas)}</li>
        <li>Profesores disponibles: {numero(datos.profesores)}</li>
        <li>Aulas disponibles: {numero(datos.aulas)}</li>
        <li>Exámenes de la convocatoria: {numero(datos.examenes)}</li>
        <li>Estudiantes: {numero(datos.alumnos)} {SUMA}</li>
      </ul>
    </div>
    <p style={{ textAlign: 'center', fontWeight: 'bold' }}>¿Confirma generar nuevo calendario?</p>
    <p style={nota}>Esta acción reemplazará completamente el calendario actual, incluidos los cambios hechos a mano.</p>
    <div style={botones}>
      <button onClick={onGenerar} style={{ ...boton, background: '#2d89ef', color: 'white' }}>Generar nuevo calendario</button>
      <button onClick={onCancelar} style={{ ...boton, background: '#f3f0ec', color: 'black' }}>Cancelar</button>
    </div>
  </>
);

const REQUISITOS: Record<PreparacionCalendario['requisitos'][number]['nombre'], { titulo: string; estado: string; accion: (minimo: number) => string }> = {
  grados: { titulo: 'Grados', estado: 'configurados', accion: (n) => `Configure al menos ${n} grado en el sistema` },
  asignaturas: { titulo: 'Asignaturas', estado: 'definidas', accion: (n) => `Configure al menos ${n} asignaturas en el sistema` },
  profesores: { titulo: 'Profesores', estado: 'disponibles', accion: (n) => `Registre al menos ${n} profesores` },
  aulas: { titulo: 'Aulas', estado: 'disponibles', accion: (n) => `Registre al menos ${n} aulas con capacidad suficiente` },
  examenes: { titulo: 'Exámenes de la convocatoria', estado: 'cargados', accion: () => 'Importe los exámenes de la convocatoria' },
};

// Pantalla 2 del prototipo: faltan datos para poder generar.
export const DatosInsuficientes: React.FC<{ preparacion: PreparacionCalendario; onEntendido: () => void }> = ({ preparacion, onEntendido }) => (
  <>
    <div role="alert" style={{ background: '#f8d7da', border: '1px solid #dc3545', borderLeft: '6px solid #dc3545', color: '#721c24', padding: '18px', marginBottom: '20px' }}>
      <strong>❌ DATOS INSUFICIENTES</strong>
      <p>El sistema requiere datos mínimos para generar calendario:</p>
      <ul style={{ ...lista, listStyle: 'none' }}>
        {preparacion.requisitos.map(({ nombre, actual, minimo }) => (
          <li key={nombre}>
            {actual >= minimo ? '✅' : '❌'} {REQUISITOS[nombre].titulo}: {numero(actual)} {REQUISITOS[nombre].estado} (mínimo: {minimo})
          </li>
        ))}
      </ul>
    </div>
    <div style={cajaAzul}>
      <strong>Acciones recomendadas:</strong>
      <ul style={{ ...lista, marginTop: '10px' }}>
        {preparacion.requisitos.filter((r) => r.actual < r.minimo).map((r) => <li key={r.nombre}>{REQUISITOS[r.nombre].accion(r.minimo)}</li>)}
      </ul>
    </div>
    <div style={botones}>
      <button onClick={onEntendido} style={{ ...boton, background: '#28a745', color: 'white' }}>Entendido</button>
    </div>
    <p style={nota}>Este mensaje desaparecerá cuando cumpla los requisitos mínimos.</p>
  </>
);

const FASES = ['Asignando fechas', 'Asignando aulas', 'Asignando profesores', 'Resolviendo conflictos'];
const PASO_MS = 60;
// Hasta que contesta el servidor, ninguna barra pasa de aquí
const TOPE = 95;

interface PropsProgreso {
  datos: PreparacionCalendario['datos'];
  // Ya hay resultado: las barras llegan al final y se avisa
  terminado: boolean;
  onFin: () => void;
}

// Pantalla 3 del prototipo. Las barras son orientativas: el servidor responde de una vez.
export const Progreso: React.FC<PropsProgreso> = ({ datos, terminado, onFin }) => {
  const [avance, setAvance] = useState(0);

  useEffect(() => {
    const reloj = setInterval(() => setAvance((a) => a + (terminado ? 6 : 1.5)), PASO_MS);
    return () => clearInterval(reloj);
  }, [terminado]);

  // Cada fase empieza cuando la anterior va por la mitad
  const barras = FASES.map((_, i) => Math.max(0, Math.min(terminado ? 100 : TOPE, Math.round((avance - i * 25) * 2))));
  const completo = terminado && barras.every((b) => b === 100);
  useEffect(() => {
    if (!completo) return;
    const espera = setTimeout(onFin, 500);
    return () => clearTimeout(espera);
  }, [completo, onFin]);

  return (
    <div role="status">
      <div style={{ textAlign: 'center', marginBottom: '25px' }}>
        <div style={{ fontSize: '30px' }}>⏳</div>
        <p style={{ fontSize: '16px' }}>Generación en progreso...</p>
      </div>
      <div style={cajaAzul}>
        <h3 style={subtitulo}>Datos procesados:</h3>
        <ul style={lista}>
          <li>Grados: {numero(datos.grados)} procesados</li>
          <li>Asignaturas: {numero(datos.asignaturas)} procesadas</li>
          <li>Profesores: {numero(datos.profesores)} verificados</li>
          <li>Aulas: {numero(datos.aulas)} evaluadas</li>
          <li>Exámenes: {numero(datos.examenes)} por colocar</li>
          <li>Estudiantes: {numero(datos.alumnos)} considerados {SUMA}</li>
        </ul>
      </div>
      <h3 style={subtitulo}>Progreso:</h3>
      {FASES.map((fase, i) => (
        <div key={fase} style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
          <strong style={{ width: '230px', fontSize: '15px' }}>{fase}:</strong>
          <div role="progressbar" aria-label={fase} aria-valuenow={barras[i]} aria-valuemin={0} aria-valuemax={100} style={{ flex: 1, height: '20px', background: 'white', border: '1px solid #999', borderRadius: '3px' }}>
            <div style={{ width: `${barras[i]}%`, height: '100%', background: '#2d89ef' }} />
          </div>
          <span style={{ width: '50px', color: '#28a745' }}>{barras[i]}%</span>
        </div>
      ))}
      <p style={{ ...nota, marginTop: '30px' }}>Buscando el calendario con menos conflictos. Puede tardar unos segundos.</p>
    </div>
  );
};
