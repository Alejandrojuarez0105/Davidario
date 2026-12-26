import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mensajeDeError } from '../../../core/errores';
import { asignaturasService, DatosAsignatura } from '../../../services/asignaturas.service';
import { Grado, gradosService } from '../../../services/grados.service';
import FormularioAsignatura, { botonFormulario, datosPendientes, planVacio } from './FormularioAsignatura';

const INICIAL: DatosAsignatura = { codigo: '', nombre: '', creditos: 6, planes: [planVacio()] };

const CrearAsignaturaView: React.FC = () => {
  const navigate = useNavigate();
  const [grados, setGrados] = useState<Grado[]>([]);
  const [datos, setDatos] = useState(INICIAL);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    gradosService
      .findAll()
      .then(setGrados)
      .catch(() => alert('❌ Error al cargar los grados académicos.'));
  }, []);

  const handleCrear = async () => {
    const error = datosPendientes(datos);
    if (error) {
      alert(`❌ ${error}`);
      return;
    }
    if (!window.confirm(`¿Desea crear la asignatura ${datos.codigo.trim().toUpperCase()} · ${datos.nombre.trim()}?`)) return;

    setSaving(true);
    try {
      await asignaturasService.create(datos);
      alert('✅ ¡Asignatura creada exitosamente!');
      navigate('/admin/asignaturas');
    } catch (err) {
      alert(`❌ Error al crear la asignatura:\n\n${mensajeDeError(err, 'Error desconocido')}`);
      setSaving(false);
    }
  };

  const handleCancelar = () => {
    if (datos === INICIAL || window.confirm('¿Estás seguro de que deseas cancelar?\n\nLos datos ingresados se perderán.')) {
      navigate('/admin/asignaturas');
    }
  };

  return (
    <FormularioAsignatura titulo="CREAR NUEVA ASIGNATURA" datos={datos} onDatos={setDatos} grados={grados}>
      <button onClick={handleCrear} disabled={saving} style={{ ...botonFormulario, background: '#28a745', color: 'white' }}>✅ Crear</button>
      <button onClick={handleCancelar} style={{ ...botonFormulario, background: '#f3f0ec', color: 'black' }}>❌ Cancelar</button>
    </FormularioAsignatura>
  );
};

export default CrearAsignaturaView;
