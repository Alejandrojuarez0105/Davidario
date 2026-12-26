import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mensajeDeError } from '../../../core/errores';
import { equivalenciasService } from '../../../services/equivalencias.service';
import FormularioEquivalencia, { botonFormulario, validarEquivalencia } from './FormularioEquivalencia';

const CrearEquivalenciaView: React.FC = () => {
  const navigate = useNavigate();
  const [nombre, setNombre] = useState('');
  const [asignaturaIds, setAsignaturaIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const handleCrear = async () => {
    const error = validarEquivalencia(nombre, asignaturaIds);
    if (error) {
      alert(`❌ ${error}`);
      return;
    }

    setSaving(true);
    try {
      const grupo = await equivalenciasService.create({ nombre: nombre.trim(), asignaturaIds });
      alert('✅ ¡Grupo de equivalencia creado exitosamente!');
      // Diagrama de contexto: crearEquivalencia() lleva a EQUIVALENCIA_ABIERTA.
      navigate(`/admin/equivalencias/editar/${grupo.id}`, { replace: true });
    } catch (err) {
      alert(`❌ Error al crear el grupo: ${mensajeDeError(err, 'Error desconocido')}`);
      setSaving(false);
    }
  };

  const handleCancelar = () => {
    const hayDatos = nombre.trim() !== '' || asignaturaIds.length > 0;
    if (!hayDatos || window.confirm('⚠️ Hay datos sin guardar.\n\n¿Está seguro de que desea cancelar?')) {
      navigate('/admin/equivalencias');
    }
  };

  return (
    <FormularioEquivalencia titulo="CREAR GRUPO DE EQUIVALENCIA" nombre={nombre} asignaturaIds={asignaturaIds} onNombre={setNombre} onAsignaturas={setAsignaturaIds}>
      <button onClick={handleCrear} disabled={saving} style={{ ...botonFormulario, background: '#28a745', color: 'white' }}>
        ✅ Crear
      </button>
      <button onClick={handleCancelar} style={{ ...botonFormulario, background: '#f3f0ec', color: 'black' }}>
        ❌ Cancelar
      </button>
    </FormularioEquivalencia>
  );
};

export default CrearEquivalenciaView;
