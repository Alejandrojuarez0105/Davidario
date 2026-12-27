import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { examenesService } from '../../../services/examenes.service';
import { asignaturasService, Asignatura } from '../../../services/asignaturas.service';
import { profesoresService, Profesor } from '../../../services/profesores.service';
import { Aula, getAulas } from '../../../services/aulas.service';
import { useFranjas } from '../../../hooks/useFranjas';
import AlumnosYProfesores, { ALUMNOS_VALIDO } from './AlumnosYProfesores';

const CrearExamenView: React.FC = () => {
  const navigate = useNavigate();
  const [asignaturas, setAsignaturas] = useState<Asignatura[]>([]);
  const [profesores, setProfesores] = useState<Profesor[]>([]);
  const [aulas, setAulas] = useState<Aula[]>([]);
  const [loadingCatalogos, setLoadingCatalogos] = useState(true);
  const [loading, setLoading] = useState(false);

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
    (async () => {
      try {
        const [asigData, profData, aulasData] = await Promise.all([
          asignaturasService.findAll(),
          profesoresService.findAll(),
          getAulas(),
        ]);
        setAsignaturas(asigData);
        setProfesores(profData);
        setAulas(aulasData);
      } catch (err) {
        alert('❌ Error al cargar catálogos (asignaturas, profesores, aulas).');
      } finally {
        setLoadingCatalogos(false);
      }
    })();
  }, []);

  const horas = useFranjas(formData.fecha);

  // Al cambiar la fecha puede cambiar la convocatoria y, con ella, las franjas.
  const horaDisponible = !formData.hora || horas.includes(formData.hora);
  useEffect(() => {
    if (!horaDisponible) setFormData(prev => ({ ...prev, hora: '' }));
  }, [horaDisponible]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleCrear = async () => {
    const { codigo, asignatura, fecha, hora, aulaId, numAlumnos, profesorIds } = formData;

    if (!codigo.trim() || !asignatura || !fecha || !hora || !aulaId) {
      alert('❌ Todos los campos son obligatorios, salvo los profesores.');
      return;
    }
    if (!ALUMNOS_VALIDO.test(numAlumnos)) {
      alert('❌ Escriba el número de alumnos (0 si todavía no se sabe).');
      return;
    }
    if (codigo.trim().length < 3) {
      alert('❌ El código debe tener al menos 3 caracteres.');
      return;
    }
    const regex = /^[A-Z0-9-]+$/i;
    if (!regex.test(codigo.trim())) {
      alert('❌ El código solo puede contener letras, números y guiones.');
      return;
    }

    const fechaSeleccionada = new Date(fecha);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    if (fechaSeleccionada < hoy) {
      alert('❌ La fecha no puede ser anterior al día de hoy.');
      return;
    }

    const aulaElegida = aulas.find(a => a.id === aulaId);
    const nombresProfesores = profesorIds
      .map(pid => profesores.find(p => p.id === pid))
      .map(p => p ? `${p.usuario.nombre} ${p.usuario.apellido}` : 'N/A')
      .join(', ') || 'ninguno';
    const codigoAula = aulaElegida?.codigo || 'N/A';

    const confirmar = window.confirm(
      `¿Desea crear el siguiente examen?\n\nCódigo: ${codigo.trim().toUpperCase()}\nAsignatura: ${asignatura}\nFecha: ${fecha}\nHora: ${hora}\nAula: ${codigoAula}\nAlumnos: ${numAlumnos}\nProfesores: ${nombresProfesores}`
    );

    if (confirmar) {
      setLoading(true);
      try {
        await examenesService.create({
          codigo: codigo.trim().toUpperCase(),
          asignatura,
          fecha,
          hora,
          aulaId,
          numAlumnos: Number(numAlumnos),
          ordenadores: formData.ordenadores,
          turnos: formData.turnos,
          profesorIds,
        });
        alert('✅ ¡Examen creado exitosamente!');
        navigate('/admin/examenes');
      } catch (err: any) {
        alert(`❌ Error al crear el examen: ${err.response?.data?.message || 'Error desconocido'}`);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleCancelar = () => {
    const { ordenadores, turnos, ...textos } = formData;
    if (ordenadores || turnos > 1 || Object.values(textos).some(val => val.length > 0)) {
      if (!window.confirm('¿Estás seguro de que deseas cancelar?\n\nLos datos ingresados se perderán.')) {
        return;
      }
    }
    navigate('/admin/examenes');
  };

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
      <div style={{ width: '600px', background: '#ececec', padding: '25px', border: '1px solid #cfcfcf' }}>
        <h1 style={{ textAlign: 'center', fontSize: '24px', fontWeight: 'bold', textDecoration: 'underline', marginBottom: '30px', letterSpacing: '1px' }}>
          CREAR NUEVO EXAMEN
        </h1>

        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="codigo" style={{ display: 'block', fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' }}>Código:</label>
          <input
            type="text"
            id="codigo"
            value={formData.codigo}
            onChange={handleChange}
            placeholder="Ej: EX005"
            maxLength={10}
            style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', fontFamily: 'inherit', fontSize: '16px', border: '1px solid #bdbdbd', background: 'white' }}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="asignatura" style={{ display: 'block', fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' }}>Asignatura:</label>
          <select
            id="asignatura"
            value={formData.asignatura}
            onChange={handleChange}
            disabled={loadingCatalogos}
            style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', fontFamily: 'inherit', fontSize: '16px', border: '1px solid #bdbdbd', background: 'white' }}
          >
            <option value="">{loadingCatalogos ? '-- Cargando... --' : '-- Seleccionar asignatura --'}</option>
            {asignaturas.map(asig => (
              <option key={asig.id} value={asig.nombre}>{asig.codigo} - {asig.nombre}</option>
            ))}
          </select>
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
              disabled={loadingCatalogos}
              style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', fontFamily: 'inherit', fontSize: '16px', border: '1px solid #bdbdbd', background: 'white' }}
            >
              <option value="">{loadingCatalogos ? '-- Cargando... --' : '-- Seleccionar aula --'}</option>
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

        <div style={{ borderTop: '2px solid #cfcfcf', margin: '25px 0 20px 0' }}></div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
          <button
            onClick={handleCrear}
            disabled={loading || loadingCatalogos}
            style={{ minWidth: '150px', padding: '10px 20px', borderRadius: '4px', fontSize: '16px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid #1e7e34', fontWeight: 'bold', background: '#28a745', color: 'white' }}
          >
            {loading ? 'Procesando...' : 'Crear examen'}
          </button>
          <button
            onClick={handleCancelar}
            style={{ minWidth: '150px', padding: '10px 20px', borderRadius: '4px', fontSize: '16px', fontFamily: 'inherit', cursor: 'pointer', border: '1px solid #999', fontWeight: 'bold', background: '#f3f0ec', color: 'black' }}
          >
            Cancelar
          </button>
        </div>

        <div style={{ marginTop: '25px', textAlign: 'center', fontSize: '11px', color: '#666' }}>
          Davidario - Versión 1.0 · © 2026
        </div>
      </div>
    </div>
  );
};

export default CrearExamenView;
