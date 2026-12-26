import React, { useState } from 'react';
import { EstadoElemento, VistaPrevia as Previa } from '../../../services/importacion.service';

const VISIBLES = 100;

const ESTADOS: { estado: EstadoElemento; texto: string; color: string; resumen: keyof Previa['resumen'] }[] = [
  { estado: 'ERROR', texto: 'Errores', color: '#dc3545', resumen: 'errores' },
  { estado: 'NUEVO', texto: 'Nuevos', color: '#28a745', resumen: 'nuevos' },
  { estado: 'ACTUALIZADO', texto: 'Actualizados', color: '#2d89ef', resumen: 'actualizados' },
  { estado: 'OMITIDO', texto: 'Ya existen', color: '#6c757d', resumen: 'omitidos' },
  { estado: 'SIN_CAMBIOS', texto: 'Sin cambios', color: '#6c757d', resumen: 'sinCambios' },
];

const celda: React.CSSProperties = { border: '1px solid #bdbdbd', padding: '8px', textAlign: 'left', fontSize: '14px', verticalAlign: 'top' };

const listarFilas = (filas: number[]) =>
  filas.length > 6 ? `${filas.slice(0, 6).join(', ')} y ${filas.length - 6} más` : filas.join(', ');

type Filtro = EstadoElemento | 'AVISOS' | null;

// Lo que pasará si se importa. Se abre por los errores, que son lo que hay que mirar.
const VistaPrevia: React.FC<{ previa: Previa }> = ({ previa }) => {
  const [filtro, setFiltro] = useState<Filtro>(null);
  const [limite, setLimite] = useState(VISIBLES);

  const conAviso = previa.elementos.filter((e) => e.avisos.length > 0).length;
  const presentes = ESTADOS.filter((e) => previa.resumen[e.resumen] > 0);
  const actual: Filtro = filtro ?? presentes[0]?.estado ?? null;
  const elementos = previa.elementos.filter((e) => (actual === 'AVISOS' ? e.avisos.length > 0 : e.estado === actual));

  const pestana = (valor: Filtro, texto: string, cantidad: number, color: string) => (
    <button
      key={valor}
      aria-pressed={actual === valor}
      onClick={() => { setFiltro(valor); setLimite(VISIBLES); }}
      style={{ background: color, color: 'white', border: actual === valor ? '3px solid #ffc107' : '3px solid transparent', padding: '8px 14px', fontFamily: 'inherit', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer', borderRadius: '4px' }}
    >
      {texto}: {cantidad}
    </button>
  );

  return (
    <div style={{ background: '#f5f5f5', border: '1px solid #cfcfcf', padding: '15px', marginBottom: '20px' }}>
      <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '10px' }}>3. Revise antes de importar</div>
      <p style={{ fontSize: '13px', color: '#666', margin: '0 0 12px 0' }}>
        {previa.calendario && 'Calendario de exámenes reconocido. '}
        {previa.hoja && `Hoja «${previa.hoja}». `}
        {previa.filas} filas leídas. Todavía no se ha guardado nada.
      </p>
      {previa.avisos.map((aviso) => (
        <div key={aviso} style={{ background: '#fff3cd', borderLeft: '4px solid #ffc107', padding: '10px 12px', marginBottom: '12px', fontSize: '14px' }}>⚠️ {aviso}</div>
      ))}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
        {presentes.map((e) => pestana(e.estado, e.texto, previa.resumen[e.resumen], e.color))}
        {conAviso > 0 && pestana('AVISOS', 'Con avisos', conAviso, '#b8860b')}
      </div>
      {actual === 'ERROR' && <p style={{ fontSize: '14px', margin: '0 0 10px 0' }}>Los errores no se importan. Corríjalos en el fichero y vuelva a importarlo: lo ya guardado no se repite.</p>}
      <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white' }}>
        <thead>
          <tr style={{ background: '#dfe7ef' }}>
            <th style={{ ...celda, width: '32%' }}>ELEMENTO</th>
            <th style={celda}>DETALLE</th>
            <th style={{ ...celda, width: '130px' }}>FILAS</th>
          </tr>
        </thead>
        <tbody>
          {elementos.slice(0, limite).map((e, i) => (
            <tr key={i}>
              <td style={celda}><strong>{e.titulo}</strong></td>
              <td style={celda}>
                {e.detalle.map((d, j) => <div key={j}>{d}</div>)}
                {e.avisos.map((a, j) => <div key={`a${j}`} style={{ marginTop: '4px', fontSize: '13px' }}>⚠️ {a}</div>)}
              </td>
              <td style={celda}>{listarFilas(e.filas)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {elementos.length > limite && (
        <button onClick={() => setLimite(elementos.length)} style={{ marginTop: '10px', padding: '8px 16px', fontFamily: 'inherit', fontSize: '14px', cursor: 'pointer', background: '#f3f0ec', color: 'black', border: '1px solid #999', borderRadius: '4px' }}>
          Mostrar los {elementos.length - limite} restantes
        </button>
      )}
    </div>
  );
};

export default VistaPrevia;
