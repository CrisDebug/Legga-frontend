
import { Component, OnInit, inject } from '@angular/core';

import { ReportesDataFacade } from '../../facade/reportes-data.facade';

import {
  ReportesPanelDTO,
  ReportesFiltrosDTO,
  EstadoLegajoReporte,
  CompletitudReporte
} from '../../models/reportes-api.model';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [],
  templateUrl: './reportes.component.html',
  styleUrl: './reportes.component.css'
})
export class ReportesComponent implements OnInit {

  private readonly reportesFacade = inject(ReportesDataFacade);

  // Información del panel.
  panel: ReportesPanelDTO | null = null;

  // Filtros.
  categoriaSeleccionada = '';
  estadoSeleccionado: EstadoLegajoReporte | '' = '';
  completitudSeleccionada: CompletitudReporte | '' = '';

  // Pestaña activa.
  pestanaActiva: 'PANEL' | 'DETALLE' = 'PANEL';

  // Estados de pantalla.
  cargando = false;
  error: string | null = null;

  // ==================================================
  // 1. COLORES PARA EL GRÁFICO DE CATEGORÍAS
  // ==================================================

  readonly coloresCategorias = [
    '#98563D',
    '#C58B50',
    '#E8BD87',
    '#6F8F78',
    '#B77B68',
    '#A99A8C'
  ];

  // ==================================================
  // 2. INICIALIZACIÓN DEL COMPONENTE
  // ==================================================

  ngOnInit(): void {
    this.cargarPanel();
  }

  /**
   * Consulta los datos del panel mediante la fachada.
   */
  cargarPanel(): void {
    this.cargando = true;
    this.error = null;

    const filtros: ReportesFiltrosDTO = {
      categoriaId: this.categoriaSeleccionada,
      estado: this.estadoSeleccionado,
      completitud: this.completitudSeleccionada
    };

    this.reportesFacade.consultarPanel(filtros).subscribe({
      next: respuesta => {
        this.panel = respuesta;
        this.cargando = false;
      },
      error: () => {
        this.panel = null;
        this.error = 'No fue posible cargar la información de reportes.';
        this.cargando = false;
      }
    });
  }

  /**
   * Cambia la pestaña activa.
   */
  cambiarPestana(pestana: 'PANEL' | 'DETALLE'): void {
    this.pestanaActiva = pestana;
  }

  /**
   * Actualiza el filtro de categoría.
   */
  alCambiarCategoria(event: Event): void {
    const select = event.target as HTMLSelectElement;

    this.categoriaSeleccionada = select.value;
    this.cargarPanel();
  }

  /**
   * Actualiza el filtro de estado del legajo.
   */
  alCambiarEstado(event: Event): void {
    const select = event.target as HTMLSelectElement;

    this.estadoSeleccionado = select.value as EstadoLegajoReporte | '';
    this.cargarPanel();
  }

  /**
   * Actualiza el filtro de completitud.
   */
  alCambiarCompletitud(event: Event): void {
    const select = event.target as HTMLSelectElement;

    this.completitudSeleccionada = select.value as CompletitudReporte | '';
    this.cargarPanel();
  }

  /**
   * Obtiene las categorías disponibles en los resultados.
   */
  get categoriasDisponibles(): { id: string; nombre: string }[] {
    if (!this.panel) {
      return [];
    }

    return this.panel.distribucionCategorias.map(categoria => ({
      id: categoria.categoriaId,
      nombre: categoria.categoriaNombre
    }));
  }

  
  // ==================================================
  // 3. PORCENTAJES DE COMPLETITUD
  // ==================================================

  /**
   * Obtiene la cantidad de legajos que tienen completitud evaluable.
   */
  get totalLegajosEvaluables(): number {
    if (!this.panel) {
      return 0;
    }

    return this.panel.indicadores.totalLegajos -
      this.panel.indicadores.legajosNoAplica;
  }

  /**
   * Calcula el porcentaje de legajos completos
   * sobre los legajos que tienen requisitos evaluables.
   */
  get porcentajeCompletos(): number {
    if (!this.panel || this.totalLegajosEvaluables === 0) {
      return 0;
    }

    return Math.round(
      this.panel.indicadores.legajosCompletos /
      this.totalLegajosEvaluables * 100
    );
  }

  /**
   * Calcula el porcentaje de legajos incompletos
   * sobre los legajos que tienen requisitos evaluables.
   */
  get porcentajeIncompletos(): number {
    if (!this.panel || this.totalLegajosEvaluables === 0) {
      return 0;
    }

    return Math.round(
      this.panel.indicadores.legajosIncompletos /
      this.totalLegajosEvaluables * 100
    );
  }


  // ==================================================
  // 4. DISTRIBUCIÓN PARA EL GRÁFICO DE CATEGORÍAS
  // ==================================================

  /**
   * Obtiene las categorías con su porcentaje y color.
   */
  get categoriasConPorcentaje(): {
    id: string;
    nombre: string;
    cantidad: number;
    porcentaje: number;
    color: string;
  }[] {

    if (!this.panel) {
      return [];
    }

    const total = this.panel.indicadores.totalLegajos;

    return this.panel.distribucionCategorias.map((categoria, index) => ({
      id: categoria.categoriaId,
      nombre: categoria.categoriaNombre,
      cantidad: categoria.cantidadLegajos,
      porcentaje: total > 0
        ? Math.round(categoria.cantidadLegajos / total * 1000) / 10
        : 0,
      color: this.coloresCategorias[
        index % this.coloresCategorias.length
      ]
    }));
  }

  /**
   * Construye los segmentos del gráfico circular tipo dona.
   */
  get graficoDona(): string {

    const categorias = this.categoriasConPorcentaje;

    if (categorias.length === 0) {
      return 'conic-gradient(#EDE7E2 0% 100%)';
    }

    let acumulado = 0;

    const segmentos = categorias.map(categoria => {

      const inicio = acumulado;
      acumulado += categoria.porcentaje;

      return `${categoria.color} ${inicio}% ${acumulado}%`;
    });

    return `conic-gradient(${segmentos.join(', ')})`;
  }
}
