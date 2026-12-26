import React from 'react';
import ImportarDatos from '../importacion/ImportarDatos';

const ImportarAlumnosView: React.FC = () => (
  <ImportarDatos
    tipo="alumnos"
    titulo="IMPORTAR ALUMNOS"
    requisito="Los grados deben existir antes, y también las asignaturas si los matricula."
  />
);

export default ImportarAlumnosView;
