
export type EstadoLegajoReporte = 'ACTIVO' | 'ARCHIVADO';


export type CompletitudReporte =
  | 'COMPLETO'
  | 'INCOMPLETO'
  | 'NO_APLICA';

export interface ReportesFiltrosDTO {
  categoriaId?: string;
  estado?: EstadoLegajoReporte | '';
  completitud?: CompletitudReporte | '';
}

export interface ReportesIndicadoresDTO {
  totalLegajos: number;
  legajosActivos: number;
  legajosArchivados: number;
  legajosCompletos: number;
  legajosIncompletos: number;
  legajosNoAplica: number;
}

export interface ReportesCategoriaDTO {
  categoriaId: string;
  categoriaNombre: string;
  cantidadLegajos: number;
}

export interface ReportesEstadoDTO {
  estado: EstadoLegajoReporte;
  cantidadLegajos: number;
}

export interface ReporteLegajoDTO {
  legajoId: string;
  codigo: string | null;
  titulo: string;
  categoriaNombre: string;
  estado: EstadoLegajoReporte;
  estadoCompletitud: CompletitudReporte;
  porcentajeCompletitud: number | null;
}

export interface ReportesPanelDTO {
  indicadores: ReportesIndicadoresDTO;
  distribucionCategorias: ReportesCategoriaDTO[];
  distribucionEstados: ReportesEstadoDTO[];
  legajos: ReporteLegajoDTO[];
}
