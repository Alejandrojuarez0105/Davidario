import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { mensajeDeError } from '../../../core/errores';
import { equivalenciasService, GrupoEquivalencia } from '../../../services/equivalencias.service';
import FormularioEquivalencia, { botonFormulario, validarEquivalencia } from './FormularioEquivalencia';

const EditarEquivalenciaView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [original, setOriginal] = useState<GrupoEquivalencia | null>(null);
  const [nombre, setNombre] = useState('');
  const [asignaturaIds, setAsignaturaIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const cargar = (grupo: GrupoEquivalencia) => {
    setOriginal(grupo);
    setNombre(grupo.nombre);
    setAsignaturaIds(grupo.asignaturas.map((a) => a.id));
  };

  useEffect(() => {
    if (!id) return;
    let vigente = true;
    (async () => {
      try {
        const grupo = await equivalenciasService.findOne(id);
        if (vigente) cargar(grupo);
      } catch (err) {
        if (!vigente) return;
        alert(`❌ ${mensajeDeError(err, 'Error al cargar el grupo de equivalencia.')}`);
        navigate('/admin/equivalencias');
      }
    })();
    return () => {
      vigente = false;
    };
  }, [id, navigate]);

  if (!id || !original) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Cargando datos del grupo...</div>;
  }

  const hayCambios =
    nombre.trim() !== original.nombre ||
    asignaturaIds.length !== original.asignaturas.length ||
    original.asignaturas.some((a) => !asignaturaIds.includes(a.id));

  const guardar = async (salir: boolean) => {
    const error = validarEquivalencia(nombre, asignaturaIds);
    if (error) {
      alert(`❌ ${error}`);
      return;
    }
    if (!hayCambios) {
      alert('ℹ️ No se detectaron cambios para guardar.');
      return;
    }

    setSaving(true);
    try {
      cargar(await equivalenciasService.update(id, { nombre: nombre.trim(), asignaturaIds }));
      alert('✅ Cambios guardados exitosamente.');
      if (salir) navigate('/admin/equivalencias');
    } catch (err) {
      alert(`❌ Error al actualizar el grupo: ${mensajeDeError(err, 'Error desconocido')}`);
    } finally {
      setSaving(false);
    }
  };

  const handleVolver = () => {
    if (!hayCambios || window.confirm('⚠️ Hay cambios sin guardar.\n\n¿Está seguro de que desea salir? Los cambios se perderán.')) {
      navigate('/admin/equivalencias');
    }
  };

  return (
    <FormularioEquivalencia titulo="EDITAR GRUPO DE EQUIVALENCIA" grupoId={id} nombre={nombre} asignaturaIds={asignaturaIds} onNombre={setNombre} onAsignaturas={setAsignaturaIds}>
      <button onClick={() => guardar(true)} disabled={saving} style={{ ...botonFormulario, background: '#28a745', color: 'white' }}>
        💾 Guardar y salir
      </button>
      <button onClick={() => guardar(false)} disabled={saving} style={{ ...botonFormulario, background: '#2d89ef', color: 'white' }}>
        📌 Guardar y continuar
      </button>
      <button onClick={handleVolver} style={{ ...botonFormulario, background: '#f3f0ec', color: 'black' }}>
        {hayCambios ? '❌ Cancelar' : '🚪 Volver'}
      </button>
    </FormularioEquivalencia>
  );
};

export default EditarEquivalenciaView;
