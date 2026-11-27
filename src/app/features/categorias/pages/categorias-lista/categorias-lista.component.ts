import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { IdentidadService } from '../../../../core/services/identidad.service';
import { CategoriaApiDTO } from '../../../../core/models/categoria-api.model';
import { CategoriasApiService } from '../../services/categorias-api.service';

@Component({
  selector: 'app-categorias-lista',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './categorias-lista.component.html',
  styleUrl: './categorias-lista.component.css'
})
export class CategoriasListaComponent implements OnInit {

  private readonly identidadService = inject(IdentidadService);
  private readonly categoriasApi = inject(CategoriasApiService);

  categorias: CategoriaApiDTO[] = [];

  cargando = false;
  errorCarga: string | null = null;

  puedeCrearCategoria = false;

  ngOnInit(): void {
    this.cargarCategorias();
    this.cargarPermisos();
  }

  cargarCategorias(): void {
    this.cargando = true;
    this.errorCarga = null;

    this.categoriasApi.listar({ page: 0, size: 100 }).subscribe({
      next: (respuesta) => {
        this.categorias = respuesta.content ?? [];
        this.cargando = false;
      },
      error: (error) => {
        this.categorias = [];
        this.cargando = false;
        this.errorCarga =
          'No fue posible cargar las categorías. Intenta nuevamente.';

        console.error('Error al cargar categorías:', error);
      }
    });
  }

  private cargarPermisos(): void {
    this.identidadService.consultarContexto().subscribe({
      next: (contexto) => {
        this.puedeCrearCategoria =
          this.identidadService.tienePermiso(contexto, 'F-03-CREAR-CAT');
      },
      error: (error) => {
        this.puedeCrearCategoria = false;
        console.error(
          'No fue posible consultar los permisos de categorías:',
          error
        );
      }
    });
  }
}