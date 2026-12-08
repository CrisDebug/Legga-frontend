
/**
 * Modelos del módulo Reportes (F-13).
 *
 * Representan los indicadores consolidados
 * que utilizará el panel de gestión.
 */

// =====================================================
// 1. FILTROS DE CONSULTA
// =====================================================

export interface ReportesFiltros {
  estado?: string;
  categoriaId?: string;
}

// =====================================================
// 2. INDICADORES GENERALES
// =====================================================

export interface ReportesIndicadores {
  totalLegajos: number;
  legajosActivos: number;
  legajosArchivados: number;
  porcentajeCompletitud: number;
}

// =====================================================
// 3. DISTRIBUCIÓN POR ESTADO
// =====================================================

export interface ReportesPorEstado {
  estado: string;
  cantidad: number;
}

// =====================================================
// 4. DISTRIBUCIÓN POR CATEGORÍA
// =====================================================

export interface ReportesPorCategoria {
  categoriaId: string;
  categoriaNombre: string;
  cantidad: number;
}

// =====================================================
// 5. RESPUESTA CONSOLIDADA DEL PANEL
// =====================================================

export interface ReportesData {
  indicadores: ReportesIndicadores;
  legajosPorEstado: ReportesPorEstado[];
  legajosPorCategoria: ReportesPorCategoria[];
}
