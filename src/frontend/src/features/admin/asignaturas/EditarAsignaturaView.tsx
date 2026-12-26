import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { mensajeDeError } from '../../../core/errores';
import { Asignatura, asignaturasService, DatosAsignatura } from '../../../services/asignaturas.service';
import { Grado, gradosService } from '../../../services/grados.service';
import FormularioAsignatura, { botonFormulario, datosPendientes } from './FormularioAsignatura';

const soloDatos = (a: DatosAsignatura | Asignatura): DatosAsignatura => ({
  codigo: a.codigo,
  nombre: a.nombre.trim(),
  creditos: a.creditos,
  planes: a.planes.map(({ gradoId, curso, semestre, tipo, nombre }) => ({ gradoId, curso, semestre, tipo, nombre })),
});

const EditarAsignaturaView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [grados, setGrados] = useState<Grado[]>([]);
  const [original, setOriginal] = useState<DatosAsignatura | null>(null);
  const [datos, setDatos] = useState<DatosAsignatura | null>(null);
  const [saving, setSaving] = useState(false);

  const cargar = (asignatura: Asignatura) => {
    setOriginal(soloDatos(asignatura));
    setDatos(soloDatos(asignatura));
  };

  useEffect(() => {
    if (!id) return;
    let vigente = true;
    (async () => {
      try {
        const [asignatura, gradosData] = await Promise.all([asignaturasService.findOne(id), gradosService.findAll()]);
        if (!vigente) return;
        cargar(asignatura);
        setGrados(gradosData);
      } catch (err) {
        if (!vigente) return;
        alert(`❌ ${mensajeDeError(err, 'Error al cargar los datos.')}`);
        navigate('/admin/asignaturas');
      }
    })();
    return () => {
      vigente = false;
    };
  }, [id, navigate]);

  if (!id || !original || !datos) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Cargando datos...</div>;
  }

  const hayCambios = JSON.stringify(soloDatos(datos)) !== JSON.stringify(original);

  const guardar = async (salir: boolean) => {
    const error = datosPendientes(datos);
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
      const { codigo: _, ...cambios } = soloDatos(datos);
      cargar(await asignaturasService.update(id, cambios));
      alert('✅ Cambios guardados exitosamente.');
      if (salir) navigate('/admin/asignaturas');
    } catch (err) {
      alert(`❌ Error al actualizar la asignatura:\n\n${mensajeDeError(err, 'Error desconocido')}`);
    } finally {
      setSaving(false);
    }
  };

  const handleVolver = () => {
    if (!hayCambios || window.confirm('⚠️ Hay cambios sin guardar.\n\n¿Estás seguro de que deseas salir?')) {
      navigate('/admin/asignaturas');
    }
  };

  return (
    <FormularioAsignatura titulo="EDITAR ASIGNATURA" datos={datos} onDatos={setDatos} grados={grados} codigoFijo>
      <button onClick={() => guardar(true)} disabled={saving} style={{ ...botonFormulario, background: '#28a745', color: 'white' }}>💾 Guardar y salir</button>
      <button onClick={() => guardar(false)} disabled={saving} style={{ ...botonFormulario, background: '#2d89ef', color: 'white' }}>📌 Guardar y continuar</button>
      <button onClick={handleVolver} style={{ ...botonFormulario, background: '#f3f0ec', color: 'black' }}>{hayCambios ? '❌ Cancelar' : '🚪 Volver'}</button>
    </FormularioAsignatura>
  );
};

export default EditarAsignaturaView;
