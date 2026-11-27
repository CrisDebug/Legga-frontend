
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import {
  LegajoApiDTO,
  CreateLegajoRequest,
  UpdateLegajoRequest
} from '../../../core/models/legajo-api.model';

import { PageApiDTO } from '../../../core/models/page-api.model';

// Servicios API: todas las consultas pasan por el BFF.
import { LegajosApiService } from '../services/legajos-api.service';
import { CategoriasApiService } from '../../categorias/services/categorias-api.service';

/**
 * Parámetros para consultar y filtrar legajos.
 *
 * busqueda: permite buscar por identificador o título.
 * categoriaId: UUID de la categoría seleccionada.
 * page: número de página (base cero).
 * size: cantidad de registros por página.
 */
export interface LegajosFiltro {
  busqueda?: string;
  categoriaId?: string;
  page?: number;
  size?: number;
}

/**
 * Modelo simplificado de categoría para el selector
 * de la pantalla de listado de legajos.
 */
export interface CategoriaSelect {
  id: string;
  nombre: string;
}

/**
 * Fachada de acceso a los datos de Legga.
 *
 * Centraliza las operaciones de consulta, creación y
 * actualización de legajos, además de la consulta del
 * catálogo de categorías.
 *
 * La comunicación con el backend se realiza exclusivamente
 * mediante los servicios API que consumen el BFF.
 */
@Injectable({
  providedIn: 'root'
})
export class LegajosDataFacade {

  // Servicio de comunicación con los endpoints de legajos.
  private readonly legajosApi = inject(LegajosApiService);

  // Servicio de comunicación con el catálogo de categorías.
  private readonly categoriasApi = inject(CategoriasApiService);

  /**
   * Obtiene las categorías activas desde el backend.
   *
   * Ya no utiliza CATEGORIAS_MOCK.
   *
   * Consulta el BFF mediante CategoriasApiService y
   * transforma la respuesta paginada en una lista
   * simplificada para el selector de categorías.
   *
   * Retorna un Observable para que Angular pueda
   * recibir los datos reales de forma asíncrona.
   */
  obtenerCategorias(): Observable<CategoriaSelect[]> {
    return this.categoriasApi.listar({
      activa: true,
      page: 0,
      size: 100
    }).pipe(
      map(respuesta =>
        respuesta.content.map(categoria => ({
          id: categoria.id,
          nombre: categoria.nombre
        }))
      )
    );
  }

  /**
   * Consulta el detalle de un legajo por su UUID.
   *
   * La solicitud se envía al BFF.
   */
  obtenerPorId(id: string): Observable<LegajoApiDTO> {
    return this.legajosApi.obtenerPorId(id);
  }

  /**
   * Consulta legajos mediante el BFF.
   *
   * Permite combinar:
   * - Búsqueda por texto.
   * - Filtro por categoría.
   * - Paginación.
   *
   * Los valores vacíos se omiten para no enviar
   * filtros innecesarios al backend.
   */
  listar(
    filtros: LegajosFiltro = {}
  ): Observable<PageApiDTO<LegajoApiDTO>> {

    return this.legajosApi.listar({
      q: filtros.busqueda?.trim() || undefined,
      categoriaId: filtros.categoriaId || undefined,
      page: filtros.page ?? 0,
      size: filtros.size ?? 6
    });
  }

  /**
   * Crea un nuevo legajo mediante el BFF.
   *
   * La persistencia queda a cargo del backend.
   */
  crear(request: CreateLegajoRequest): Observable<LegajoApiDTO> {
    return this.legajosApi.crear(request);
  }

  /**
   * Actualiza los datos de un legajo existente.
   *
   * Recibe el UUID del legajo y los nuevos datos.
   */
  actualizar(
    id: string,
    request: UpdateLegajoRequest
  ): Observable<LegajoApiDTO> {
    return this.legajosApi.actualizar(id, request);
  }
  /**
   * Archiva un legajo mediante el servicio API.
   */
  archivar(id: string): Observable<void> {
    return this.legajosApi.archivar(id);
  }
  /**
   * Reactiva un legajo mediante el servicio API.
   */
  reactivar(id: string): Observable<void> {
    return this.legajosApi.reactivar(id);
  }
}
