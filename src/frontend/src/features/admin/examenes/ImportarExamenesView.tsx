import React from 'react';
import ImportarDatos from '../importacion/ImportarDatos';

const ImportarExamenesView: React.FC = () => (
  <ImportarDatos
    tipo="examenes"
    titulo="IMPORTAR EXÁMENES"
    requisito="Las titulaciones, asignaturas, profesores, equivalencias y la convocatoria deben existir antes. Use una fila por titulación y profesor."
  />
);

export default ImportarExamenesView;
