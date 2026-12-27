import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mensajeDeError } from '../../../core/errores';
import { FormatoImportacion, importacionService, TipoImportacion, VistaPrevia as Previa } from '../../../services/importacion.service';
import VistaPrevia from './VistaPrevia';

const MAXIMO_MB = 10;

const seccion: React.CSSProperties = { background: '#f5f5f5', border: '1px solid #cfcfcf', padding: '15px', marginBottom: '20px' };
const etiqueta: React.CSSProperties = { display: 'block', fontSize: '16px', fontWeight: 'bold', marginBottom: '10px' };
const ayuda: React.CSSProperties = { fontSize: '13px', color: '#666', margin: '10px 0 0 0' };
const celda: React.CSSProperties = { border: '1px solid #bdbdbd', padding: '6px 8px', textAlign: 'left', fontSize: '13px' };
const boton: React.CSSProperties = { minWidth: '180px', padding: '12px 20px', borderRadius: '4px', fontSize: '15px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid #999', fontWeight: 'bold' };
const botonPequeno: React.CSSProperties = { ...boton, minWidth: 0, padding: '8px 16px', fontSize: '14px', background: '#f3f0ec', color: 'black' };

interface Props {
  tipo: TipoImportacion;
  titulo: string;
  // Dato previo que necesita esta importación
  requisito?: string;
}

// Pantalla común de importarGrados(), importarAsignaturas(), importarAulas(),
// importarProfesores(), importarAlumnos(), importarEquivalencias() e importarExamenes().
const ImportarDatos: React.FC<Props> = ({ tipo, titulo, requisito }) => {
  const navigate = useNavigate();
  const selector = useRef<HTMLInputElement>(null);
  const [formato, setFormato] = useState<FormatoImportacion | null>(null);
  const [modo, setModo] = useState<'fichero' | 'texto'>('fichero');
  const [fichero, setFichero] = useState<File | null>(null);
  const [texto, setTexto] = useState('');
  const [actualizar, setActualizar] = useState(true);
  const [previa, setPrevia] = useState<Previa | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    importacionService
      .formato(tipo)
      .then(setFormato)
      .catch((err) => setError(mensajeDeError(err, 'No se pudo cargar el formato.')));
  }, [tipo]);

  // Cualquier cambio obliga a revisar de nuevo antes de importar.
  const descartarPrevia = () => {
    setPrevia(null);
    setError(null);
  };

  const elegirFichero = (e: React.ChangeEvent<HTMLInputElement>) => {
    const elegido = e.target.files?.[0];
    e.target.value = ''; // permite volver a elegir el mismo fichero tras corregirlo
    if (!elegido) return;
    descartarPrevia();
    if (elegido.size > MAXIMO_MB * 1024 * 1024) {
      setFichero(null);
      setError(`El fichero supera los ${MAXIMO_MB} MB.`);
      return;
    }
    setFichero(elegido);
  };

  const datos = modo === 'fichero' ? fichero : texto.trim() ? new File([texto], 'texto.txt', { type: 'text/plain' }) : null;

  const ejecutar = async (accion: () => Promise<void>, porDefecto: string) => {
    setOcupado(true);
    setError(null);
    try {
      await accion();
    } catch (err: any) {
      const sinRespuesta = modo === 'fichero' && !err.response;
      setError(
        sinRespuesta
          ? 'No se pudo enviar el fichero. Si lo ha modificado después de elegirlo, selecciónelo de nuevo.'
          : mensajeDeError(err, porDefecto)
      );
      setPrevia(null);
    } finally {
      setOcupado(false);
    }
  };

  const handleRevisar = () => {
    if (!datos) return;
    ejecutar(async () => setPrevia(await importacionService.previsualizar(tipo, datos, actualizar)), 'No se pudo leer el fichero.');
  };

  const porGuardar = previa ? previa.resumen.nuevos + previa.resumen.actualizados : 0;

  const handleImportar = () => {
    if (!datos || !previa) return;
    const { nuevos, actualizados, errores } = previa.resumen;
    const conErrores = errores > 0 ? `\n\n⚠️ Los ${errores} errores no se importarán.` : '';
    if (!window.confirm(`¿Importar estos datos?\n\nNuevos: ${nuevos}\nActualizados: ${actualizados}${conErrores}`)) return;
    ejecutar(async () => {
      const resultado = await importacionService.confirmar(tipo, datos, actualizar, previa.huella);
      alert(`✅ Importación terminada.\n\nNuevos: ${resultado.nuevos}\nActualizados: ${resultado.actualizados}\nErrores sin importar: ${resultado.errores}`);
      navigate(`/admin/${tipo}`);
    }, 'No se pudo importar. No se ha guardado nada.');
  };

  const handlePlantilla = () => {
    if (!formato) return;
    // BOM y punto y coma: así Excel en español la abre con acentos y columnas.
    const contenido = `\ufeff${formato.columnas.map((c) => c.titulo).join(';')}\r\n`;
    const url = URL.createObjectURL(new Blob([contenido], { type: 'text/csv;charset=utf-8' }));
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `plantilla-${tipo}.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
  };

  const handleCancelar = () => {
    if (!previa || window.confirm('⚠️ No se ha importado nada todavía.\n\n¿Está seguro de que desea salir?')) navigate(`/admin/${tipo}`);
  };

  return (
    <div style={{ background: '#e9e9e9', fontFamily: '"Courier New", monospace', display: 'flex', justifyContent: 'center', padding: '20px', minHeight: '100vh' }}>
      <div style={{ width: '1000px', background: '#ececec', padding: '25px', border: '1px solid #cfcfcf' }}>
        <h1 style={{ textAlign: 'center', fontSize: '26px', fontWeight: 'bold', textDecoration: 'underline', marginBottom: '25px', letterSpacing: '1px' }}>{titulo}</h1>

        <div style={seccion}>
          <div style={etiqueta}>1. Prepare los datos</div>
          {requisito && <p style={{ ...ayuda, margin: '0 0 10px 0' }}>📌 {requisito}</p>}
          {formato && (
            <>
              <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white' }}>
                <thead>
                  <tr style={{ background: '#dfe7ef' }}>
                    <th style={celda}>COLUMNA</th>
                    <th style={celda}>QUÉ PONER</th>
                    <th style={celda}>EJEMPLO</th>
                  </tr>
                </thead>
                <tbody>
                  {formato.columnas.map((c) => (
                    <tr key={c.titulo}>
                      <td style={celda}><strong>{c.titulo}</strong>{c.obligatoria && ' *'}</td>
                      <td style={celda}>{c.descripcion}</td>
                      <td style={celda}>{c.ejemplo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p style={ayuda}>
                * Obligatoria. El orden de las columnas no importa.
                {formato.admiteCalendario && ' También puede usar el calendario de exámenes de Ordenación Académica tal como está.'}
              </p>
            </>
          )}
          <button onClick={handlePlantilla} disabled={!formato} style={{ ...botonPequeno, marginTop: '12px' }}>📄 Descargar plantilla</button>
        </div>

        <div style={seccion}>
          <div style={etiqueta}>2. Elija de dónde vienen</div>
          <div style={{ display: 'flex', gap: '25px', marginBottom: '15px', fontSize: '15px' }}>
            <label>
              <input type="radio" name="modo" checked={modo === 'fichero'} onChange={() => { setModo('fichero'); descartarPrevia(); }} /> Un fichero
            </label>
            <label>
              <input type="radio" name="modo" checked={modo === 'texto'} onChange={() => { setModo('texto'); descartarPrevia(); }} /> Pegar el texto
            </label>
          </div>
          {modo === 'fichero' ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <button onClick={() => selector.current?.click()} style={botonPequeno}>📎 Examinar...</button>
                <span style={{ fontSize: '15px', wordBreak: 'break-all' }}>{fichero ? fichero.name : 'Ningún fichero seleccionado'}</span>
                <input type="file" ref={selector} aria-label="Fichero" onChange={elegirFichero} accept=".xlsx,.csv,.txt" style={{ display: 'none' }} />
              </div>
              <p style={ayuda}>Excel (.xlsx), CSV (.csv) o Bloc de notas (.txt). Máximo {MAXIMO_MB} MB.</p>
            </>
          ) : (
            <>
              <textarea
                aria-label="Texto"
                value={texto}
                onChange={(e) => { setTexto(e.target.value); descartarPrevia(); }}
                rows={8}
                placeholder={formato ? `${formato.columnas.map((c) => c.titulo).join(';')}\n${formato.columnas.map((c) => c.ejemplo).join(';')}` : ''}
                style={{ width: '100%', boxSizing: 'border-box', padding: '10px', fontFamily: 'inherit', fontSize: '14px', border: '1px solid #bdbdbd', background: 'white' }}
              />
              <p style={ayuda}>La primera línea son los títulos. Separe las columnas con punto y coma, o copie las celdas directamente desde Excel.</p>
            </>
          )}
          <label style={{ display: 'block', marginTop: '15px', fontSize: '15px' }}>
            <input type="checkbox" checked={actualizar} onChange={(e) => { setActualizar(e.target.checked); descartarPrevia(); }} /> Actualizar los que ya existen
          </label>
        </div>

        {error && (
          <div role="alert" style={{ background: '#f8d7da', borderLeft: '4px solid #dc3545', color: '#721c24', padding: '12px 15px', marginBottom: '20px', fontSize: '14px', whiteSpace: 'pre-line' }}>
            ❌ {error}
          </div>
        )}

        {previa && <VistaPrevia previa={previa} />}

        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '20px', flexWrap: 'wrap' }}>
          {previa ? (
            <button onClick={handleImportar} disabled={ocupado || porGuardar === 0} style={{ ...boton, background: porGuardar > 0 ? '#28a745' : '#9ab3d1', color: 'white' }}>
              {ocupado ? 'Importando...' : porGuardar > 0 ? `✅ Importar ${porGuardar}` : 'Nada que importar'}
            </button>
          ) : (
            <button onClick={handleRevisar} disabled={ocupado || !datos} style={{ ...boton, background: datos ? '#2d89ef' : '#9ab3d1', color: 'white' }}>
              {ocupado ? 'Revisando...' : '🔍 Revisar datos'}
            </button>
          )}
          <button onClick={handleCancelar} disabled={ocupado} style={{ ...boton, background: '#f3f0ec', color: 'black' }}>❌ Cancelar</button>
        </div>
      </div>
    </div>
  );
};

export default ImportarDatos;
