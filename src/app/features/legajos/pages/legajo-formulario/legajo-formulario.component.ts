
import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { LegajosDataFacade } from '../../facade/legajos-data.facade';

/**
 * Formulario para crear un nuevo legajo.
 *
 * Utiliza LegajosDataFacade para mantener desacoplada
 * la interfaz de usuario de la fuente de información.
 */
@Component({
  selector: 'app-legajo-formulario',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './legajo-formulario.component.html',
  styleUrl: './legajo-formulario.component.css'
})
export class LegajoFormularioComponent implements OnInit {

  private readonly legajosFacade = inject(LegajosDataFacade);
  private readonly router = inject(Router);

  // Datos del formulario.
  titulo = '';
  descripcion = '';
  categoriaId = '';

  // Categorías disponibles obtenidas desde el backend.
  categorias: { id: string; nombre: string }[] = [];

  // Estado de la pantalla.
  guardando = false;
  error = '';

  /**
   * Inicializa el formulario y carga las categorías disponibles.
   */
  ngOnInit(): void {
    this.cargarCategorias();
  }

  /**
   * Obtiene las categorías activas desde la API mediante la fachada.
   */
  private cargarCategorias(): void {
    this.legajosFacade.obtenerCategorias().subscribe({
      next: (categorias) => {
        this.categorias = categorias;
      },
      error: (error) => {
        console.error('Error al cargar categorías del formulario:', error);
        this.categorias = [];
        this.error = 'No fue posible cargar las categorías disponibles.';
      }
    });
  }

  /**
   * Valida el título ingresado.
   */
  get tituloValido(): boolean {
    return this.titulo.trim().length > 0 &&
      this.titulo.trim().length <= 150;
  }

  /**
   * Comprueba que el formulario esté completo.
   */
  get formularioValido(): boolean {
    return this.tituloValido &&
      this.categoriaId !== '' &&
      this.descripcion.length <= 500;
  }

  /**
   * Guarda el nuevo legajo mediante la fachada.
   */
  guardar(event: Event): void {
    event.preventDefault();

    // Evita enviar el formulario si los datos no son válidos
    // o si ya existe una operación de guardado en curso.
    if (!this.formularioValido || this.guardando) {
      return;
    }

    this.guardando = true;
    this.error = '';

    this.legajosFacade.crear({
      titulo: this.titulo.trim(),
      descripcion: this.descripcion.trim() || null,
      categoriaId: this.categoriaId
    }).subscribe({
      next: () => {
        // Redirige al listado después de crear correctamente.
        this.router.navigate(['/legajos']);
      },
      error: (error: Error) => {
        this.error = error.message ||
          'No fue posible guardar el legajo.';

        this.guardando = false;
      }
    });
  }
}
