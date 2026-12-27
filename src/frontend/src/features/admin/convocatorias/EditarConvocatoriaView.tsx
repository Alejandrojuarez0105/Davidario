import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { mensajeDeError } from '../../../core/errores';
import { Convocatoria, convocatoriasService, DatosConvocatoria, ESTADOS } from '../../../services/convocatorias.service';
import FormularioConvocatoria, { botonFormulario, datosPendientes } from './FormularioConvocatoria';

const soloDatos = (c: DatosConvocatoria): DatosConvocatoria => ({
  cursoAcademico: c.cursoAcademico.trim(),
  semestre: c.semestre,
  fechaInicio: c.fechaInicio,
  fechaFin: c.fechaFin,
  franjas: c.franjas,
  festivos: c.festivos,
  ventanas: c.ventanas,
  master: c.master,
});

const EditarConvocatoriaView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [original, setOriginal] = useState<Convocatoria | null>(null);
  const [datos, setDatos] = useState<DatosConvocatoria | null>(null);
  const [saving, setSaving] = useState(false);

  const cargar = (convocatoria: Convocatoria) => {
    setOriginal(convocatoria);
    setDatos(soloDatos(convocatoria));
  };

  useEffect(() => {
    if (!id) return;
    let vigente = true;
    (async () => {
      try {
        const convocatoria = await convocatoriasService.findOne(id);
        if (vigente) cargar(convocatoria);
      } catch (err) {
        if (!vigente) return;
        alert(`❌ ${mensajeDeError(err, 'Error al cargar la convocatoria.')}`);
        navigate('/admin/convocatorias');
      }
    })();
    return () => {
      vigente = false;
    };
  }, [id, navigate]);

  if (!id || !original || !datos) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Cargando datos de la convocatoria...</div>;
  }

  const hayCambios = JSON.stringify(soloDatos(datos)) !== JSON.stringify(soloDatos(original));
  const tieneCalendario = original.estado !== 'BORRADOR';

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
    if (tieneCalendario && !window.confirm('⚠️ Esta convocatoria ya tiene un calendario.\n\nSi guarda los cambios, quedará pendiente de generar de nuevo. ¿Desea continuar?')) {
      return;
    }

    setSaving(true);
    try {
      cargar(await convocatoriasService.update(id, soloDatos(datos)));
      alert('✅ Cambios guardados exitosamente.');
      if (salir) navigate('/admin/convocatorias');
    } catch (err) {
      alert(`❌ Error al actualizar la convocatoria:\n\n${mensajeDeError(err, 'Error desconocido')}`);
    } finally {
      setSaving(false);
    }
  };

  const handleVolver = () => {
    if (!hayCambios || window.confirm('⚠️ Hay cambios sin guardar.\n\n¿Está seguro de que desea salir? Los cambios se perderán.')) {
      navigate('/admin/convocatorias');
    }
  };

  const aviso = tieneCalendario && (
    <div style={{ background: '#fff3cd', borderLeft: '4px solid #ffc107', padding: '12px 15px', marginBottom: '20px', fontSize: '14px' }}>
      ⚠️ Estado: <strong>{ESTADOS[original.estado].texto}</strong>. Si cambia los datos, habrá que generar el calendario de nuevo.
    </div>
  );

  return (
    <FormularioConvocatoria titulo="EDITAR CONVOCATORIA" datos={datos} onDatos={setDatos} aviso={aviso}>
      <button onClick={() => guardar(true)} disabled={saving} style={{ ...botonFormulario, background: '#28a745', color: 'white' }}>
        💾 Guardar y salir
      </button>
      <button onClick={() => guardar(false)} disabled={saving} style={{ ...botonFormulario, background: '#2d89ef', color: 'white' }}>
        📌 Guardar y continuar
      </button>
      <button onClick={handleVolver} style={{ ...botonFormulario, background: '#f3f0ec', color: 'black' }}>
        {hayCambios ? '❌ Cancelar' : '🚪 Volver'}
      </button>
    </FormularioConvocatoria>
  );
};

export default EditarConvocatoriaView;
