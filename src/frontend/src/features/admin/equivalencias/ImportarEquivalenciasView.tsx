import React from 'react';
import ImportarDatos from '../importacion/ImportarDatos';

const ImportarEquivalenciasView: React.FC = () => (
  <ImportarDatos
    tipo="equivalencias"
    titulo="IMPORTAR EQUIVALENCIAS"
    requisito="Las asignaturas deben existir antes. Use una fila por asignatura y repita el nombre del grupo."
  />
);

export default ImportarEquivalenciasView;
