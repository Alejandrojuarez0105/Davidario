import React from 'react';
import ImportarDatos from '../importacion/ImportarDatos';

const ImportarProfesoresView: React.FC = () => (
  <ImportarDatos
    tipo="profesores"
    titulo="IMPORTAR PROFESORES"
    requisito="Si indica las asignaturas que imparten, deben existir antes."
  />
);

export default ImportarProfesoresView;
