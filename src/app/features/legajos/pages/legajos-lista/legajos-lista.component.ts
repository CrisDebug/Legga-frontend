
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LegajoApiDTO } from '../../../../core/models/legajo-api.model';
import {
  CategoriaSelect,
  LegajosDataFacade
} from '../../facade/legajos-data.facade';

/**
 * Componente encargado de mostrar el listado de legajos.
 *
 * Responsabilidades:
 * - Consultar y visualizar legajos.
 * - Cargar el catálogo real de categorías.
 * - Permitir búsquedas por identificador o título.
 * - Filtrar por categoría.
 * - Gestionar la paginación.
 *
 * La comunicación con el backend se realiza mediante
 * LegajosDataFacade, que utiliza los servicios del BFF.
 */
@Component({
  selector: 'app-legajos-lista',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './legajos-lista.component.html',
  styleUrl: './legajos-lista.component.css'
})
export class LegajosListaComponent implements OnInit {

  // Fachada centralizada para acceder a los datos de Legga.
  private readonly legajosFacade = inject(LegajosDataFacade);

  // =====================================================
  // DATOS DE LA PANTALLA
  // =====================================================

  /** Legajos obtenidos desde el backend. */
  legajos: LegajoApiDTO[] = [];

  /** Categorías activas obtenidas desde el catálogo real. */
  categorias: CategoriaSelect[] = [];

  // =====================================================
  // FILTROS
  // =====================================================

  /** Texto utilizado para buscar por identificador o título. */
  busqueda = '';

  /** UUID de la categoría seleccionada. Vacío significa todas. */
  categoriaSeleccionada = '';

  // =====================================================
  // ESTADOS DE LA INTERFAZ
  // =====================================================

  /** Indica si se están cargando los legajos. */
  cargando = false;

  /** Mensaje de error al consultar los legajos. */
  error: string | null = null;

  /** Mensaje de error al consultar las categorías. */
  errorCategorias: string | null = null;

  // =====================================================
  // PAGINACIÓN
  // =====================================================

  /** Página actual (base cero). */
  paginaActual = 0;

  /** Cantidad máxima de legajos por página. */
  tamanioPagina = 6;

  /** Cantidad total de páginas disponibles. */
  totalPaginas = 0;

  /** Cantidad total de legajos encontrados. */
  totalRegistros = 0;

  // =====================================================
  // INICIALIZACIÓN
  // =====================================================

  /**
   * Inicializa la pantalla.
   *
   * Carga el catálogo de categorías y el listado de legajos
   * desde los servicios conectados al BFF.
   */
  ngOnInit(): void {
    this.cargarCategorias();
    this.cargarLegajos();
  }

  // =====================================================
  // CARGA DE CATEGORÍAS
  // =====================================================

  /**
   * Consulta las categorías activas del catálogo.
   *
   * Los datos proceden del backend y no de archivos MOCK.
   */
  cargarCategorias(): void {
    this.errorCategorias = null;

    this.legajosFacade.obtenerCategorias().subscribe({
      next: (categorias) => {
        this.categorias = categorias;
      },
      error: (error) => {
        console.error('Error al cargar categorías:', error);

        this.categorias = [];
        this.errorCategorias =
          'No fue posible cargar las categorías.';
      }
    });
  }

  // =====================================================
  // CARGA DE LEGAJOS
  // =====================================================

  /**
   * Consulta los legajos aplicando los filtros seleccionados
   * y los parámetros de paginación.
   */
  cargarLegajos(): void {
    this.cargando = true;
    this.error = null;

    this.legajosFacade.listar({
      busqueda: this.busqueda,
      categoriaId: this.categoriaSeleccionada,
      page: this.paginaActual,
      size: this.tamanioPagina
    }).subscribe({
      next: (respuesta) => {

        // Actualiza los registros mostrados.
        this.legajos = respuesta.content;

        // Actualiza los datos de paginación.
        this.totalPaginas = respuesta.totalPages;
        this.totalRegistros = respuesta.totalElements;

        this.cargando = false;
      },
      error: (error) => {
        console.error('Error al cargar legajos:', error);

        this.legajos = [];
        this.totalPaginas = 0;
        this.totalRegistros = 0;

        this.error = 'No fue posible cargar los legajos.';
        this.cargando = false;
      }
    });
  }

  // =====================================================
  // BÚSQUEDA
  // =====================================================

  /**
   * Actualiza el texto de búsqueda.
   *
   * Cada modificación consulta nuevamente el backend
   * comenzando desde la primera página.
   */
  alBuscar(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.busqueda = input.value;
    this.paginaActual = 0;

    this.cargarLegajos();
  }

  // =====================================================
  // FILTRO POR CATEGORÍA
  // =====================================================

  /**
   * Actualiza la categoría seleccionada.
   *
   * Envía el UUID real de la categoría al backend.
   */
  alCambiarCategoria(event: Event): void {
    const select = event.target as HTMLSelectElement;

    this.categoriaSeleccionada = select.value;
    this.paginaActual = 0;

    this.cargarLegajos();
  }

  // =====================================================
  // PAGINACIÓN
  // =====================================================

  /**
   * Avanza a la página siguiente cuando existen
   * más resultados disponibles.
   */
  paginaSiguiente(): void {
    if (this.paginaActual < this.totalPaginas - 1) {
      this.paginaActual++;
      this.cargarLegajos();
    }
  }

  /**
   * Regresa a la página anterior cuando corresponde.
   */
  paginaAnterior(): void {
    if (this.paginaActual > 0) {
      this.paginaActual--;
      this.cargarLegajos();
    }
  }
}
