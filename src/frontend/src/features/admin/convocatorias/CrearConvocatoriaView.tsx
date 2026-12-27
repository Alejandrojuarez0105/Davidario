import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mensajeDeError } from '../../../core/errores';
import { convocatoriasService, DatosConvocatoria } from '../../../services/convocatorias.service';
import FormularioConvocatoria, { botonFormulario, datosPendientes } from './FormularioConvocatoria';

const INICIAL: DatosConvocatoria = {
  cursoAcademico: '',
  semestre: 1,
  fechaInicio: '',
  fechaFin: '',
  franjas: ['08:30', '11:30', '14:30', '17:30'],
  festivos: [],
  ventanas: [],
  master: null,
};

const CrearConvocatoriaView: React.FC = () => {
  const navigate = useNavigate();
  const [datos, setDatos] = useState(INICIAL);
  const [saving, setSaving] = useState(false);

  const handleCrear = async () => {
    const error = datosPendientes(datos);
    if (error) {
      alert(`❌ ${error}`);
      return;
    }

    setSaving(true);
    try {
      const convocatoria = await convocatoriasService.create({ ...datos, cursoAcademico: datos.cursoAcademico.trim() });
      alert('✅ ¡Convocatoria creada exitosamente!');
      // Diagrama de contexto: crearConvocatoria() lleva a CONVOCATORIA_ABIERTA.
      navigate(`/admin/convocatorias/editar/${convocatoria.id}`, { replace: true });
    } catch (err) {
      alert(`❌ Error al crear la convocatoria:\n\n${mensajeDeError(err, 'Error desconocido')}`);
      setSaving(false);
    }
  };

  const handleCancelar = () => {
    if (datos === INICIAL || window.confirm('⚠️ Hay datos sin guardar.\n\n¿Está seguro de que desea cancelar?')) {
      navigate('/admin/convocatorias');
    }
  };

  return (
    <FormularioConvocatoria titulo="CREAR CONVOCATORIA" datos={datos} onDatos={setDatos}>
      <button onClick={handleCrear} disabled={saving} style={{ ...botonFormulario, background: '#28a745', color: 'white' }}>
        ✅ Crear
      </button>
      <button onClick={handleCancelar} style={{ ...botonFormulario, background: '#f3f0ec', color: 'black' }}>
        ❌ Cancelar
      </button>
    </FormularioConvocatoria>
  );
};

export default CrearConvocatoriaView;
