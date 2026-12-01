
import { Component, OnInit, inject } from '@angular/core';

import {
  DocumentoBibliotecaVM,
  DocumentosDataFacade
} from '../../facade/documentos-data.facade';

import { DocumentoEstado } from '../../../../core/models/documento-api.model';
import { CategoriaApiDTO } from '../../../../core/models/categoria-api.model';

// Visor documental
import { VisorDocumentalComponent } from '../../../../shared/components/visor-documental/visor-documental.component';

import { Router } from '@angular/router';

// Iconografía
import {
  LucideAngularModule,
  Eye,
  Folder,
  Link
} from 'lucide-angular';

@Component({
  selector: 'app-documentos-lista',
  standalone: true,
  imports: [
    VisorDocumentalComponent,
    LucideAngularModule
  ],
  templateUrl: './documentos-lista.component.html',
  styleUrl: './documentos-lista.component.css'
})
export class DocumentosListaComponent implements OnInit {

  private readonly documentosFacade = inject(DocumentosDataFacade);

  // Documentos mostrados en la página actual.
  documentos: DocumentoBibliotecaVM[] = [];

  // Categorías disponibles para filtrar.
  categorias: CategoriaApiDTO[] = [];

  // Búsqueda y filtros.
  busqueda = '';
  categoriaSeleccionada = '';
  estadoSeleccionado: DocumentoEstado | '' = '';

  // Estados de pantalla.
  cargando = false;
  error: string | null = null;

  // Paginación.
  paginaActual = 0;
  tamanioPagina = 9;
  totalPaginas = 0;
  totalRegistros = 0;

  // Documento seleccionado para visualizar.
  documentoSeleccionado: DocumentoBibliotecaVM | null = null;

  // Estado del Drawer documental.
  drawerAbierto = false;

  // Ruta.
  private readonly router = inject(Router);

  // ==================================================
  // ICONOGRAFÍA DE LAS TARJETAS DOCUMENTALES
  // ==================================================
  readonly iconos = {
    Eye,
    Folder,
    Link
  };

  ngOnInit(): void {

    this.documentosFacade.obtenerCategorias().subscribe({
      next: categorias => {
        this.categorias = categorias;
      },
      error: () => {
        console.error('No fue posible cargar las categorías.');
        this.categorias = [];
      }
    });

    this.cargarDocumentos();
  }

  /**
   * Consulta documentos aplicando los filtros seleccionados.
   */
  cargarDocumentos(): void {

    this.cargando = true;
    this.error = null;

    this.documentosFacade.listar({
      busqueda: this.busqueda,
      categoriaId: this.categoriaSeleccionada,
      estado: this.estadoSeleccionado,
      page: this.paginaActual,
      size: this.tamanioPagina
    }).subscribe({

      next: respuesta => {
        this.documentos = respuesta.content;
        this.totalPaginas = respuesta.totalPages;
        this.totalRegistros = respuesta.totalElements;
        this.cargando = false;
      },

      error: () => {
        this.error = 'No fue posible cargar los documentos.';
        this.documentos = [];
        this.cargando = false;
      }

    });
  }

  /**
   * Actualiza la búsqueda de documentos.
   */
  alBuscar(event: Event): void {

    const input = event.target as HTMLInputElement;

    this.busqueda = input.value;
    this.paginaActual = 0;

    this.cargarDocumentos();
  }

  /**
   * Actualiza el filtro de categoría.
   */
  alCambiarCategoria(event: Event): void {

    const select = event.target as HTMLSelectElement;

    this.categoriaSeleccionada = select.value;
    this.paginaActual = 0;

    this.cargarDocumentos();
  }

  /**
   * Actualiza el filtro de estado.
   */
  alCambiarEstado(event: Event): void {

    const select = event.target as HTMLSelectElement;

    this.estadoSeleccionado = select.value as DocumentoEstado | '';
    this.paginaActual = 0;

    this.cargarDocumentos();
  }

  /**
   * Avanza a la página siguiente.
   */
  paginaSiguiente(): void {

    if (this.paginaActual < this.totalPaginas - 1) {
      this.paginaActual++;
      this.cargarDocumentos();
    }
  }

  /**
   * Regresa a la página anterior.
   */
  paginaAnterior(): void {

    if (this.paginaActual > 0) {
      this.paginaActual--;
      this.cargarDocumentos();
    }
  }

  /**
   * Determina el icono según el tipo MIME.
   */
  obtenerTipoDocumento(tipoMime: string): string {

    if (tipoMime === 'application/pdf') {
      return 'PDF';
    }

    if (tipoMime.startsWith('image/')) {
      return 'IMG';
    }

    if (tipoMime.includes('word')) {
      return 'DOC';
    }

    if (tipoMime.includes('spreadsheet') || tipoMime.includes('excel')) {
      return 'XLS';
    }

    return 'FILE';
  }

  /**
   * Formatea el tamaño del archivo para mostrarlo en pantalla.
   */
  formatearTamano(bytes: number): string {

    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(0)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  /**
   * Formatea la fecha de carga.
   */
  formatearFecha(fecha: string): string {

    return new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(new Date(fecha));
  }

  /**
   * Determina si el documento está asociado.
   */
  estaAsociado(documento: DocumentoBibliotecaVM): boolean {
    return documento.estado === 'ASOCIADO';
  }

  /**
   * Abre el visor documental.
   */
  visualizarDocumento(documento: DocumentoBibliotecaVM): void {

    this.documentoSeleccionado = documento;
    this.drawerAbierto = true;
  }

  /**
   * Cierra el visor documental.
   */
  cerrarVisor(): void {

    this.drawerAbierto = false;
    this.documentoSeleccionado = null;
  }

  /**
   * Acciones pendientes de conexión con los archivos reales
   * y los endpoints públicos del BFF.
   */
  descargarDocumento(documento: DocumentoBibliotecaVM): void {

    // Se conectará al endpoint de descarga del BFF.
    console.info('Descargar documento:', documento.id);
  }

  /**
   * Navega al legajo correspondiente.
   */
  irALegajo(legajoId: string): void {

    if (!legajoId) {
      return;
    }

    this.router.navigate(['/legajos', legajoId]);
  }
}
