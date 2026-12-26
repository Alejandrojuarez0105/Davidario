import { useEffect, useState } from 'react';
import { mensajeDeError } from '../core/errores';
import { equivalenciasService, GrupoEquivalencia } from '../services/equivalencias.service';

export const useEquivalencias = () => {
  const [grupos, setGrupos] = useState<GrupoEquivalencia[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setGrupos(await equivalenciasService.findAll());
      } catch (err) {
        setError(mensajeDeError(err, 'Error al cargar las equivalencias'));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return { grupos, loading, error };
};
