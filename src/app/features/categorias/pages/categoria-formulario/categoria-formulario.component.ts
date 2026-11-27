import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { CategoriasApiService } from '../../services/categorias-api.service';
import { CreateCategoriaRequest } from '../../../../core/models/categoria-api.model';

@Component({
  selector: 'app-categoria-formulario',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './categoria-formulario.component.html',
  styleUrl: './categoria-formulario.component.css'
})
export class CategoriaFormularioComponent {

  private readonly categoriasApi = inject(CategoriasApiService);
  private readonly router = inject(Router);

  nombre = '';
  descripcion = '';

  guardando = false;
  error: string | null = null;

  guardar(): void {

    const nombreNormalizado = this.nombre.trim();

    if (!nombreNormalizado || this.guardando) {
      return;
    }

    const request: CreateCategoriaRequest = {
      nombre: nombreNormalizado,
      descripcion: this.descripcion.trim() || null
    };

    this.guardando = true;
    this.error = null;

    this.categoriasApi.crear(request).subscribe({
      next: () => {
        this.guardando = false;
        void this.router.navigate(['/categorias']);
      },
      error: () => {
        this.guardando = false;
        this.error = 'No fue posible crear la categoría.';
      }
    });
  }
}