import { useEffect, useState } from 'react';
import { mensajeDeError } from '../core/errores';
import { Convocatoria, convocatoriasService } from '../services/convocatorias.service';

export const useConvocatorias = () => {
  const [convocatorias, setConvocatorias] = useState<Convocatoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setConvocatorias(await convocatoriasService.findAll());
      } catch (err) {
        setError(mensajeDeError(err, 'Error al cargar las convocatorias'));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return { convocatorias, loading, error };
};
