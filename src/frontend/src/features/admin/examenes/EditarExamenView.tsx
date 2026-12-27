import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { examenesService, Examen } from '../../../services/examenes.service';
import { asignaturasService, Asignatura } from '../../../services/asignaturas.service';
import { profesoresService, Profesor } from '../../../services/profesores.service';
import { Aula, getAulas } from '../../../services/aulas.service';
import { useFranjas } from '../../../hooks/useFranjas';
import AlumnosYProfesores, { ALUMNOS_VALIDO } from './AlumnosYProfesores';

// El responsable, primero.
const idsDeProfesores = (examen: Examen) =>
  [...new Set([examen.profesorId, ...examen.profesores.map((p) => p.profesor.id)])].filter((x): x is string => !!x);

const EditarExamenView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [examenOriginal, setExamenOriginal] = useState<Examen | null>(null);
  const [asignaturas, setAsignaturas] = useState<Asignatura[]>([]);
  const [profesores, setProfesores] = useState<Profesor[]>([]);
  const [aulas, setAulas] = useState<Aula[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    codigo: '',
    asignatura: '',
    fecha: '',
    hora: '',
    aulaId: '',
    numAlumnos: '',
    ordenadores: false,
    turnos: 1,
    profesorIds: [] as string[],
  });

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        const [examenData, asignaturasData, profesoresData, aulasData] = await Promise.all([
          examenesService.findOne(id),
          asignaturasService.findAll(),
          profesoresService.findAll(),
          getAulas(),
        ]);

        setExamenOriginal(examenData);
        setAsignaturas(asignaturasData);
        setProfesores(profesoresData);
        setAulas(aulasData);

        const formattedDate = examenData.fecha?.split('T')[0] ?? '';

        setFormData({
          codigo: examenData.codigo,
          asignatura: examenData.asignatura,
          fecha: formattedDate,
          hora: examenData.hora ?? '',
          aulaId: examenData.aulaId || '',
          numAlumnos: String(examenData.numAlumnos),
          ordenadores: examenData.ordenadores,
          turnos: examenData.turnos,
          profesorIds: idsDeProfesores(examenData),
        });
      } catch (err) {
        alert('❌ Error al cargar los datos del examen.');
        navigate('/admin/examenes');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, navigate]);

  const franjas = useFranjas(formData.fecha);
  // Un examen puede tener una hora especial: la suya se conserva como opción.
  const horas = examenOriginal ? [...new Set([...franjas, ...(examenOriginal.hora ? [examenOriginal.hora] : [])])].sort() : franjas;

  // Al cambiar la fecha puede cambiar la convocatoria y, con ella, las franjas.
  const horaDisponible = !examenOriginal || !formData.hora || horas.includes(formData.hora);
  useEffect(() => {
    if (!horaDisponible) setFormData(prev => ({ ...prev, hora: '' }));
  }, [horaDisponible]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const hayCambios = () => {
    if (!examenOriginal) return false;
    const originalFormattedDate = examenOriginal.fecha?.split('T')[0] ?? '';

    return formData.asignatura !== examenOriginal.asignatura ||
           formData.fecha !== originalFormattedDate ||
           formData.hora !== (examenOriginal.hora ?? '') ||
           formData.aulaId !== (examenOriginal.aulaId || '') ||
           formData.numAlumnos !== String(examenOriginal.numAlumnos) ||
           formData.ordenadores !== examenOriginal.ordenadores ||
           formData.turnos !== examenOriginal.turnos ||
           formData.profesorIds.join() !== idsDeProfesores(examenOriginal).join();
  };

  const handleGuardar = async () => {
    if (!id || !examenOriginal) return;

    const { asignatura, fecha, hora, aulaId, numAlumnos, profesorIds } = formData;

    if (!asignatura) {
      alert('❌ Seleccione la asignatura.');
      return;
    }
    // Un examen todavía sin colocar puede seguir sin fecha, hora ni aula.
    if (!fecha !== !hora) {
      alert('❌ Indique la fecha y la hora, o deje vacías las dos.');
      return;
    }
    if (examenOriginal.fecha && (!fecha || !aulaId)) {
      alert('❌ La fecha, la hora y el aula son obligatorias.');
      return;
    }
    if (!ALUMNOS_VALIDO.test(numAlumnos)) {
      alert('❌ Escriba el número de alumnos (0 si todavía no se sabe).');
      return;
    }

    if (!hayCambios()) {
      alert('ℹ️ No se detectaron cambios para guardar.');
      return;
    }

    const aulaElegida = aulas.find(a => a.id === aulaId);
    const nombresProfesores = profesorIds
      .map(pid => profesores.find(p => p.id === pid))
      .map(p => p ? `${p.usuario.nombre} ${p.usuario.apellido}` : 'N/A')
      .join(', ') || 'ninguno';
    const codigoAula = aulaElegida?.codigo || 'N/A';

    const confirmar = window.confirm(
      `¿Guardar los cambios del examen "${examenOriginal.codigo}"?\n\nAsignatura: ${asignatura}\nFecha: ${fecha || 'sin fecha'}\nHora: ${hora || 'sin hora'}\nAula: ${codigoAula}\nAlumnos: ${numAlumnos}\nProfesores: ${nombresProfesores}`
    );

    if (confirmar) {
      setSaving(true);
      try {
        await examenesService.update(id, {
          asignatura,
          fecha: fecha || null,
          hora: hora || null,
          aulaId: aulaId || null,
          numAlumnos: Number(numAlumnos),
          ordenadores: formData.ordenadores,
          turnos: formData.turnos,
          profesorIds,
        });
        alert('✅ Cambios guardados exitosamente.');
        navigate('/admin/examenes');
      } catch (err: any) {
        alert(`❌ Error al actualizar el examen: ${err.response?.data?.message || 'Error desconocido'}`);
      } finally {
        setSaving(false);
      }
    }
  };

  const handleContinuarEditando = () => {
    if (hayCambios()) {
      alert('📌 Continuando con la edición...\n\nLos cambios no guardados se mantendrán en el formulario.');
    } else {
      alert('📌 No hay cambios pendientes.');
    }
  };

  const handleCancelar = () => {
    if (hayCambios()) {
      if (window.confirm('⚠️ Hay cambios sin guardar.\n\n¿Estás seguro de que deseas cancelar?')) {
        navigate('/admin/examenes');
      }
    } else {
      navigate('/admin/examenes');
    }
  };

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Cargando datos...</div>;
  }

  const aulaActual = aulas.find(a => a.id === formData.aulaId);

  return (
    <div style={{
      background: '#e9e9e9',
      fontFamily: '"Courier New", monospace',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      padding: '20px'
    }}>
      <div style={{ width: '650px', background: '#ececec', padding: '25px', border: '1px solid #cfcfcf' }}>
        <h1 style={{ textAlign: 'center', fontSize: '24px', fontWeight: 'bold', textDecoration: 'underline', marginBottom: '30px', letterSpacing: '1px' }}>
          EDITAR EXAMEN
        </h1>

        <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '20px', color: '#555' }}>
          📝 Datos del examen:
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="codigo" style={{ display: 'block', fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' }}>Código:</label>
          <input
            type="text"
            id="codigo"
            value={formData.codigo}
            readOnly
            disabled
            style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', fontFamily: 'inherit', fontSize: '16px', border: '1px solid #bdbdbd', background: '#e9ecef', color: '#666', cursor: 'not-allowed' }}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="asignatura" style={{ display: 'block', fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' }}>Asignatura:</label>
          <select
            id="asignatura"
            disabled={!!examenOriginal?.asignaturas.length}
            value={formData.asignatura}
            onChange={handleChange}
            style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', fontFamily: 'inherit', fontSize: '16px', border: '1px solid #bdbdbd', background: 'white' }}
          >
            <option value="">-- Seleccionar asignatura --</option>
            {asignaturas.map(asig => (
              <option key={asig.id} value={asig.nombre}>{asig.codigo} - {asig.nombre}</option>
            ))}
          </select>
          {examenOriginal?.nombre && <p style={{ fontSize: '14px', color: '#555', margin: '6px 0 0 0' }}>Nombre del examen: <strong>{examenOriginal.nombre}</strong></p>}
        </div>

        <div style={{ display: 'flex', gap: '20px' }}>
          <div style={{ flex: 1, marginBottom: '20px' }}>
            <label htmlFor="fecha" style={{ display: 'block', fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' }}>Fecha:</label>
            <input
              type="date"
              id="fecha"
              value={formData.fecha}
              onChange={handleChange}
              style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', fontFamily: 'inherit', fontSize: '16px', border: '1px solid #bdbdbd', background: 'white' }}
            />
          </div>
          <div style={{ flex: 1, marginBottom: '20px' }}>
            <label htmlFor="hora" style={{ display: 'block', fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' }}>Hora:</label>
            <select
              id="hora"
              value={formData.hora}
              onChange={handleChange}
              style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', fontFamily: 'inherit', fontSize: '16px', border: '1px solid #bdbdbd', background: 'white' }}
            >
              <option value="">-- Seleccionar hora --</option>
              {horas.map(h => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '20px' }}>
          <div style={{ flex: 1, marginBottom: '20px' }}>
            <label htmlFor="aulaId" style={{ display: 'block', fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' }}>Aula:</label>
            <select
              id="aulaId"
              value={formData.aulaId}
              onChange={handleChange}
              style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', fontFamily: 'inherit', fontSize: '16px', border: '1px solid #bdbdbd', background: 'white' }}
            >
              <option value="">-- Seleccionar aula --</option>
              {aulas.map(a => (
                <option key={a.id} value={a.id}>{a.codigo} - {a.nombre}</option>
              ))}
            </select>
          </div>
        </div>

        <AlumnosYProfesores
          profesores={profesores}
          numAlumnos={formData.numAlumnos}
          ordenadores={formData.ordenadores}
          turnos={formData.turnos}
          onOrdenadores={(ordenadores) => setFormData(prev => ({ ...prev, ordenadores }))}
          onTurnos={(turnos) => setFormData(prev => ({ ...prev, turnos }))}
          profesorIds={formData.profesorIds}
          onAlumnos={(numAlumnos) => setFormData(prev => ({ ...prev, numAlumnos }))}
          onProfesores={(profesorIds) => setFormData(prev => ({ ...prev, profesorIds }))}
        />

        <div style={{ background: '#e7f3ff', padding: '12px 15px', margin: '20px 0', borderLeft: '4px solid #2d89ef', fontSize: '14px', fontStyle: 'italic', color: '#2c3e50' }}>
          {formData.fecha
            ? <>📌 El examen está programado en el aula <strong>{aulaActual?.codigo || 'N/A'}</strong>.{examenOriginal && examenOriginal.aulas.length > 1 && ` Usa ${examenOriginal.aulas.length} aulas (${examenOriginal.aulas.map((a) => a.aula.codigo).join(', ')}): si elige otra, solo tendrá esa.`}</>
            : <>📌 El examen todavía no tiene fecha: se la pondrá el generador del calendario.</>}
        </div>

        <hr style={{ border: 'none', borderTop: '2px solid #cfcfcf', margin: '25px 0 20px 0' }} />

        <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '20px', flexWrap: 'wrap' }}>
          <button
            onClick={handleGuardar}
            disabled={saving}
            style={{ minWidth: '150px', padding: '10px 20px', borderRadius: '4px', fontSize: '15px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid #999', fontWeight: 'bold', background: '#28a745', color: 'white' }}
          >
            💾 Guardar cambios
          </button>
          <button
            onClick={handleContinuarEditando}
            style={{ minWidth: '150px', padding: '10px 20px', borderRadius: '4px', fontSize: '15px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid #999', fontWeight: 'bold', background: '#2d89ef', color: 'white' }}
          >
            📌 Continuar editando
          </button>
          <button
            onClick={handleCancelar}
            style={{ minWidth: '150px', padding: '10px 20px', borderRadius: '4px', fontSize: '15px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid #999', fontWeight: 'bold', background: '#f3f0ec', color: 'black' }}
          >
            ❌ Cancelar
          </button>
        </div>

        <div style={{ marginTop: '25px', textAlign: 'center', fontSize: '11px', color: '#666' }}>
          Davidario - Versión 1.0 · © 2026
        </div>
      </div>
    </div>
  );
};

export default EditarExamenView;
