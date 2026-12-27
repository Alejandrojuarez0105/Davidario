import api from '../core/api';

export type EstadoConvocatoria = 'BORRADOR' | 'GENERADA' | 'CONFIRMADA';

export interface VentanaCurso {
  curso: number;
  fechaInicio: string;
  fechaFin: string;
  exigeDiaLibre: boolean;
}

// Las fechas viajan como AAAA-MM-DD y las franjas como HH:mm.
export interface DatosConvocatoria {
  cursoAcademico: string;
  semestre: number;
  fechaInicio: string;
  fechaFin: string;
  franjas: string[];
  festivos: string[];
  ventanas: VentanaCurso[];
  // null: las mismas fechas que los grados
  master: { fechaInicio: string; fechaFin: string } | null;
}

export interface Convocatoria extends DatosConvocatoria {
  id: string;
  estado: EstadoConvocatoria;
  numExamenes: number;
}

export const ESTADOS: Record<EstadoConvocatoria, { texto: string; color: string }> = {
  BORRADOR: { texto: 'Sin generar', color: '#6c757d' },
  GENERADA: { texto: 'Generada', color: '#2d89ef' },
  CONFIRMADA: { texto: 'Confirmada', color: '#28a745' },
};

export const formatearFecha = (fecha: string) => fecha.split('-').reverse().join('/');

// «Del … al …», con las fechas del máster si son distintas.
export const textoFechas = ({ fechaInicio, fechaFin, master }: DatosConvocatoria) =>
  `Del ${formatearFecha(fechaInicio)} al ${formatearFecha(fechaFin)}` +
  (master ? ` (máster: del ${formatearFecha(master.fechaInicio)} al ${formatearFecha(master.fechaFin)})` : '');

export const nombreConvocatoria = (c: DatosConvocatoria) => `${c.cursoAcademico} · ${c.semestre}.º semestre`;

export const convocatoriasService = {
  async findAll(): Promise<Convocatoria[]> {
    const response = await api.get('/convocatorias');
    return response.data;
  },

  async findOne(id: string): Promise<Convocatoria> {
    const response = await api.get(`/convocatorias/${id}`);
    return response.data;
  },

  async create(data: DatosConvocatoria): Promise<Convocatoria> {
    const response = await api.post('/convocatorias', data);
    return response.data;
  },

  async update(id: string, data: Partial<DatosConvocatoria>): Promise<Convocatoria> {
    const response = await api.patch(`/convocatorias/${id}`, data);
    return response.data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/convocatorias/${id}`);
  },
};
