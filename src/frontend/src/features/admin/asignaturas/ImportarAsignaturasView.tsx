import React from 'react';
import ImportarDatos from '../importacion/ImportarDatos';

const ImportarAsignaturasView: React.FC = () => (
  <ImportarDatos
    tipo="asignaturas"
    titulo="IMPORTAR ASIGNATURAS"
    requisito="Los grados deben existir antes. Una asignatura de varios grados lleva una fila por cada uno."
  />
);

export default ImportarAsignaturasView;
