import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mensajeDeError } from '../../../core/errores';
import { coincide } from '../../../core/texto';
import { useConvocatorias } from '../../../hooks/useConvocatorias';
import { calendarioService, PreparacionCalendario, ResultadoGeneracion } from '../../../services/calendario.service';
import { ESTADOS, formatearFecha, nombreConvocatoria, textoFechas } from '../../../services/convocatorias.service';
import { Advertencia, DatosInsuficientes, Progreso } from './PantallasGenerarCalendario';

type Paso = 'inicio' | 'advertencia' | 'insuficientes' | 'progreso' | 'resultado';

const TITULOS: Partial<Record<Paso, string>> = { progreso: 'GENERANDO CALENDARIO DE EXÁMENES' };

const celda: React.CSSProperties = { border: '1px solid #bdbdbd', padding: '8px 10px', textAlign: 'left', verticalAlign: 'top', fontSize: '14px' };
const boton: React.CSSProperties = { minWidth: '180px', padding: '12px 20px', borderRadius: '4px', fontSize: '15px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid #999', fontWeight: 'bold' };
const campo: React.CSSProperties = { padding: '10px 12px', fontFamily: 'inherit', fontSize: '15px', border: '1px solid #bdbdbd', background: 'white' };
const titulo: React.CSSProperties = { fontSize: '18px', margin: '0 0 12px 0', textDecoration: 'underline' };
const aviso: React.CSSProperties = { background: '#fff3cd', borderLeft: '4px solid #ffc107', color: '#856404', padding: '12px 15px', marginBottom: '20px', fontSize: '14px' };
const alerta: React.CSSProperties = { background: '#f8d7da', borderLeft: '4px solid #dc3545', color: '#721c24', padding: '12px 15px', marginBottom: '20px', fontSize: '14px' };
const lista: React.CSSProperties = { margin: '8px 0 0 0', paddingLeft: '20px', maxHeight: '220px', overflowY: 'auto' };

const GenerarCalendarioView: React.FC = () => {
  const navigate = useNavigate();
  const { convocatorias, loading, error: errorConvocatorias } = useConvocatorias();
  const [convocatoriaId, setConvocatoriaId] = useState('');
  const [paso, setPaso] = useState<Paso>('inicio');
  const [comprobando, setComprobando] = useState(false);
  const [preparacion, setPreparacion] = useState<PreparacionCalendario | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<ResultadoGeneracion | null>(null);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    if (!convocatoriaId && convocatorias.length > 0) setConvocatoriaId(convocatorias[0].id);
  }, [convocatorias, convocatoriaId]);

  const convocatoria = convocatorias.find((c) => c.id === convocatoriaId);
  const confirmada = convocatoria?.estado === 'CONFIRMADA';

  const generar = async () => {
    if (!convocatoria) return;
    setPaso('progreso');
    setResultado(null);
    try {
      setResultado(await calendarioService.generar(convocatoria.id));
    } catch (err) {
      setError(mensajeDeError(err, 'No se pudo generar el calendario. No se ha guardado nada.'));
      setPaso('inicio');
    }
  };

  // Primero comprueba los datos; si ya hay calendario, pide confirmación.
  const handleGenerar = async () => {
    if (!convocatoria) return;
    setComprobando(true);
    setError(null);
    try {
      const datos = await calendarioService.preparacion(convocatoria.id);
      setPreparacion(datos);
      if (datos.requisitos.some((r) => r.actual < r.minimo)) setPaso('insuficientes');
      else if (datos.actual) setPaso('advertencia');
      else await generar();
    } catch (err) {
      setError(mensajeDeError(err, 'No se pudieron comprobar los datos de la convocatoria.'));
    } finally {
      setComprobando(false);
    }
  };

  const mostrarResultado = useCallback(() => setPaso('resultado'), []);
  const volver = () => setPaso(resultado ? 'resultado' : 'inicio');

  const tarjeta = (etiqueta: string, valor: number, color: string) => (
    <div style={{ background: 'white', border: '1px solid #cfcfcf', padding: '12px', textAlign: 'center' }}>
      <div style={{ fontSize: '22px', fontWeight: 'bold', color }}>{valor}</div>
      <div style={{ fontSize: '13px', color: '#555' }}>{etiqueta}</div>
    </div>
  );

  const visibles = resultado?.colocados.filter((e) =>
    coincide(busqueda, e.codigo, e.asignatura, formatearFecha(e.fecha), e.hora, e.grupos.join(', '), ...e.aulas.map((a) => `${a.aula} ${a.profesor ?? ''}`))
  );

  return (
    <div style={{ background: '#e9e9e9', fontFamily: '"Courier New", monospace', display: 'flex', justifyContent: 'center', padding: '20px', minHeight: '100vh' }}>
      <div style={{ width: '100%', maxWidth: '1200px', background: '#ececec', padding: '20px', border: '1px solid #cfcfcf' }}>
        <h1 style={{ textAlign: 'center', fontSize: '28px', fontWeight: 'bold', textDecoration: 'underline', marginBottom: '10px', letterSpacing: '1px' }}>
          {TITULOS[paso] ?? 'GENERAR CALENDARIO DE EXÁMENES'}
        </h1>

        {paso === 'advertencia' && preparacion && <Advertencia preparacion={preparacion} onGenerar={generar} onCancelar={volver} />}
        {paso === 'insuficientes' && preparacion && <DatosInsuficientes preparacion={preparacion} onEntendido={volver} />}
        {paso === 'progreso' && preparacion && <Progreso datos={preparacion.datos} terminado={resultado !== null} onFin={mostrarResultado} />}

        {(paso === 'inicio' || paso === 'resultado') && (
          <>
        <p style={{ textAlign: 'center', fontSize: '15px', color: '#555', marginBottom: '25px' }}>
          Decide la fecha, la hora y las aulas de los exámenes de una convocatoria. Solo usa a los profesores de cada examen.
        </p>

        {(error || errorConvocatorias) && <div role="alert" style={{ ...alerta, whiteSpace: 'pre-line' }}>❌ {error || errorConvocatorias}</div>}

        {loading ? (
          <p style={{ textAlign: 'center' }}>Cargando convocatorias...</p>
        ) : convocatorias.length === 0 ? (
          !errorConvocatorias && <div style={aviso}>⚠️ No hay ninguna convocatoria. Créela antes de generar el calendario.</div>
        ) : (
          <div style={{ background: '#f5f5f5', border: '1px solid #cfcfcf', padding: '15px', marginBottom: '20px' }}>
            <label htmlFor="convocatoria" style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px' }}>Convocatoria:</label>
            <select
              id="convocatoria"
              value={convocatoriaId}
              disabled={comprobando}
              onChange={(e) => { setConvocatoriaId(e.target.value); setResultado(null); setError(null); setPaso('inicio'); }}
              style={{ ...campo, width: '100%', boxSizing: 'border-box' }}
            >
              {convocatorias.map((c) => (
                <option key={c.id} value={c.id}>{nombreConvocatoria(c)} ({ESTADOS[resultado && c.id === convocatoriaId ? 'GENERADA' : c.estado].texto.toLowerCase()})</option>
              ))}
            </select>
            {convocatoria && (
              <p style={{ fontSize: '14px', color: '#555', margin: '10px 0 0 0' }}>
                {textoFechas(convocatoria)} · Franjas: {convocatoria.franjas.join(', ')} · {convocatoria.numExamenes} exámenes
                {confirmada && ' · Está confirmada: ya no se puede generar.'}
              </p>
            )}
          </div>
        )}

        {paso === 'resultado' && resultado && visibles && (
          <>
            <div role="status" style={{ background: '#d4edda', borderLeft: '4px solid #28a745', color: '#155724', padding: '12px 15px', marginBottom: '20px', fontWeight: 'bold' }}>
              ✅ Calendario generado: {resultado.colocados.length} de {resultado.total} exámenes colocados.
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' }}>
              {tarjeta('Colocados', resultado.colocados.length, '#28a745')}
              {tarjeta('Sin asignar', resultado.sinAsignar.length, resultado.sinAsignar.length ? '#dc3545' : '#28a745')}
              {tarjeta('Aulas sin profesor', resultado.sinCuidador.length, resultado.sinCuidador.length ? '#e6a017' : '#28a745')}
              {tarjeta('Sin día libre', resultado.sinDiaLibre.length, resultado.sinDiaLibre.length ? '#e6a017' : '#28a745')}
            </div>

            {resultado.sinAsignar.length > 0 && (
              <div style={alerta}>
                <strong>Exámenes sin asignar</strong>
                <ul style={lista}>
                  {resultado.sinAsignar.map((e) => <li key={e.id}><strong>{e.codigo}</strong> · {e.asignatura}: {e.motivo}</li>)}
                </ul>
              </div>
            )}
            {resultado.sinCuidador.length > 0 && (
              <div style={aviso}>
                <strong>Aulas a las que les falta un profesor</strong>
                <ul style={lista}>
                  {resultado.sinCuidador.map((a) => (
                    <li key={`${a.fecha}${a.hora}${a.aula}`}>{formatearFecha(a.fecha)} {a.hora} · Aula {a.aula} ({a.examenes.join(', ')})</li>
                  ))}
                </ul>
              </div>
            )}
            {resultado.sinDiaLibre.length > 0 && (
              <div style={aviso}>
                <strong>Exámenes en días seguidos</strong>
                <ul style={lista}>
                  {resultado.sinDiaLibre.map((a) => (
                    <li key={`${a.grupo}${a.examenes.map((e) => e.id).join()}`}>
                      <strong>{a.grupo}</strong>
                      {a.examenes.map((e) => (
                        <div key={e.id}>{formatearFecha(e.fecha)} · <strong>{e.codigo}</strong> · {e.asignatura}</div>
                      ))}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {resultado.sinConvocatoria > 0 && (
              <div style={aviso}>
                ⚠️ Exámenes creados a mano sin convocatoria, que no se han tenido en cuenta: {resultado.sinConvocatoria}.
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '15px', flexWrap: 'wrap', marginBottom: '12px' }}>
              <h3 style={{ ...titulo, margin: 0 }}>🗓️ Calendario</h3>
              <input type="text" aria-label="Buscar" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Código, grado, aula, profesor..." style={{ ...campo, width: '300px' }} />
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '25px', background: 'white' }}>
              <thead>
                <tr style={{ background: '#dfe7ef' }}>
                  <th style={celda}>FECHA</th>
                  <th style={celda}>HORA</th>
                  <th style={celda}>EXAMEN</th>
                  <th style={celda}>GRADO Y CURSO</th>
                  <th style={celda}>ALUMNOS</th>
                  <th style={celda}>AULAS Y PROFESORES</th>
                </tr>
              </thead>
              <tbody>
                {visibles.length === 0 ? (
                  <tr><td colSpan={6} style={{ ...celda, textAlign: 'center' }}>No hay exámenes que mostrar.</td></tr>
                ) : visibles.map((e) => (
                  <tr key={e.id}>
                    <td style={celda}>{formatearFecha(e.fecha)}</td>
                    <td style={celda}>{e.hora}</td>
                    <td style={celda}><strong>{e.codigo}</strong><br />{e.asignatura}</td>
                    <td style={celda}>{e.grupos.join(', ')}</td>
                    <td style={celda}>{e.numAlumnos}{e.turnos > 1 && <><br />en {e.turnos} turnos</>}</td>
                    <td style={celda}>
                      {e.aulas.map((a) => (
                        <div key={a.aula}><strong>{a.aula}</strong> ({a.numAlumnos}): {a.profesor ?? (a.cubiertaPor ? <em>la cubre {a.cubiertaPor}</em> : <strong style={{ color: '#dc3545' }}>⚠️ Falta 1 profesor</strong>)}</div>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '25px', flexWrap: 'wrap' }}>
          <button
            onClick={handleGenerar}
            disabled={comprobando || !convocatoria || confirmada}
            style={{ ...boton, background: convocatoria && !confirmada ? '#28a745' : '#9ab3d1', color: 'white' }}
          >
            {comprobando ? 'Comprobando...' : resultado || convocatoria?.estado === 'GENERADA' ? '🔄 Generar de nuevo' : '⚙️ Generar calendario'}
          </button>
          <button onClick={() => navigate('/admin/examenes')} style={{ ...boton, background: '#f3f0ec', color: 'black' }}>🚪 Salir</button>
        </div>
          </>
        )}
      </div>
    </div>
  );
};

export default GenerarCalendarioView;
