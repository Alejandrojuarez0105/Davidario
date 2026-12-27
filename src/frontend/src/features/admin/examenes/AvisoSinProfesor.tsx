import React from 'react';
import { AulaSinProfesor } from '../../../services/examenes.service';

export const faltanProfesores = (aulas: AulaSinProfesor[] = []) => aulas.filter((a) => !a.cubiertaPor);

// Señala las aulas de un examen que no tienen a nadie y las que cubre otro examen.
const AvisoSinProfesor: React.FC<{ aulas?: AulaSinProfesor[] }> = ({ aulas = [] }) => {
  const faltan = faltanProfesores(aulas);
  return (
    <>
      {faltan.length > 0 && (
        <div style={{ color: '#dc3545', fontWeight: 'bold', fontSize: '13px', marginTop: '4px' }}>
          ⚠️ {faltan.length === 1 ? 'Falta 1 profesor' : `Faltan ${faltan.length} profesores`}: {faltan.map((a) => a.aula).join(', ')}
        </div>
      )}
      {aulas.filter((a) => a.cubiertaPor).map((a) => (
        <div key={a.aula} style={{ color: '#666', fontSize: '13px', marginTop: '4px' }}>{a.aula}: la cubre {a.cubiertaPor}</div>
      ))}
    </>
  );
};

export default AvisoSinProfesor;
