
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';

import {
  DocumentoApiDTO,
  DocumentoEstado
} from '../../../core/models/documento-api.model';

import { PageApiDTO } from '../../../core/models/page-api.model';
import { LegajoApiDTO } from '../../../core/models/legajo-api.model';
import { CategoriaApiDTO } from '../../../core/models/categoria-api.model';

import { DocumentoService } from '../services/documento.service';
import { LegajosApiService } from '../../legajos/services/legajos-api.service';
import { CategoriasApiService } from '../../categorias/services/categorias-api.service';

/**
 * Filtros disponibles para la biblioteca documental.
 */
export interface DocumentosFiltro {
  busqueda?: string;
  estado?: DocumentoEstado | '';
  legajoId?: string;
  categoriaId?: string;
  page?: number;
  size?: number;
}

/**
 * Modelo de presentación de la biblioteca documental.
 */
export interface DocumentoBibliotecaVM extends DocumentoApiDTO {
  legajoTitulo: string;
  categoriaId: string;
  categoriaNombre: string;
}

@Injectable({
  providedIn: 'root'
})
export class DocumentosDataFacade {

  private readonly documentoService = inject(DocumentoService);
  private readonly legajosService = inject(LegajosApiService);
  private readonly categoriasService = inject(CategoriasApiService);

  /**
   * Obtiene todos los documentos desde el BFF
   * y los enriquece con información real de sus legajos.
   */
  obtenerTodos(): Observable<DocumentoBibliotecaVM[]> {
    return this.documentoService.listarTodos().pipe(
      switchMap(documentos => this.enriquecerDocumentos(documentos))
    );
  }

  /**
   * Obtiene un documento real por identificador.
   */
  obtenerPorId(id: string): Observable<DocumentoBibliotecaVM> {
    return this.documentoService.obtenerPorId(id).pipe(
      switchMap(documento =>
        this.enriquecerDocumentos([documento]).pipe(
          map(documentos => documentos[0])
        )
      )
    );
  }

  /**
   * Lista documentos aplicando búsqueda, filtros y paginación.
   */
  listar(
    filtros: DocumentosFiltro = {}
  ): Observable<PageApiDTO<DocumentoBibliotecaVM>> {

    const page = Math.max(0, filtros.page ?? 0);
    const size = Math.max(1, filtros.size ?? 9);

    const busqueda = filtros.busqueda?.trim().toLowerCase() ?? '';
    const estado = filtros.estado ?? '';
    const legajoId = filtros.legajoId ?? '';
    const categoriaId = filtros.categoriaId ?? '';

    return this.obtenerTodos().pipe(
      map(documentos => {

        let resultado = documentos.filter(documento => {

          const coincideBusqueda =
            !busqueda ||
            documento.nombreVisible.toLowerCase().includes(busqueda) ||
            documento.nombreOriginal.toLowerCase().includes(busqueda) ||
            documento.legajoTitulo.toLowerCase().includes(busqueda);

          const coincideEstado =
            !estado || documento.estado === estado;

          const coincideLegajo =
            !legajoId || documento.legajoId === legajoId;

          const coincideCategoria =
            !categoriaId || documento.categoriaId === categoriaId;

          return (
            coincideBusqueda &&
            coincideEstado &&
            coincideLegajo &&
            coincideCategoria
          );
        });

        const totalElements = resultado.length;
        const totalPages = Math.ceil(totalElements / size);

        resultado = resultado.slice(
          page * size,
          (page + 1) * size
        );

        return {
          content: resultado,
          page,
          size,
          totalElements,
          totalPages,
          first: page === 0,
          last: totalPages === 0 || page >= totalPages - 1
        };
      })
    );
  }

  /**
   * Obtiene las categorías activas desde el BFF.
   */
  obtenerCategorias(): Observable<CategoriaApiDTO[]> {
    return this.categoriasService.listar({
      activa: true,
      page: 0,
      size: 100
    }).pipe(
      map(respuesta => respuesta.content)
    );
  }

  /**
   * Enriquece documentos utilizando información real de legajos.
   */
  private enriquecerDocumentos(
    documentos: DocumentoApiDTO[]
  ): Observable<DocumentoBibliotecaVM[]> {

    const legajoIds = [
      ...new Set(
        documentos
          .map(documento => documento.legajoId)
          .filter(Boolean)
      )
    ];

    if (legajoIds.length === 0) {
      return of(
        documentos.map(documento =>
          this.construirDocumentoVM(documento, null)
        )
      );
    }

    return forkJoin(
      legajoIds.map(id =>
        this.legajosService.obtenerPorId(id).pipe(
          catchError(() => of(null))
        )
      )
    ).pipe(
      map(legajos => {

        const legajosMap = new Map<string, LegajoApiDTO>();

        legajos.forEach(legajo => {
          if (legajo) {
            legajosMap.set(legajo.id, legajo);
          }
        });

        return documentos.map(documento => {
          const legajo = legajosMap.get(documento.legajoId) ?? null;

          return this.construirDocumentoVM(documento, legajo);
        });
      })
    );
  }

  /**
   * Construye el modelo visual de cada documento.
   */
  private construirDocumentoVM(
    documento: DocumentoApiDTO,
    legajo: LegajoApiDTO | null
  ): DocumentoBibliotecaVM {

    const estaDesvinculado = documento.estado === 'DESVINCULADO';

    return {
      ...documento,
      legajoTitulo: estaDesvinculado
        ? 'Sin legajo'
        : legajo?.titulo ?? 'Legajo no disponible',
      categoriaId: legajo?.categoriaId ?? '',
      categoriaNombre: legajo?.categoriaNombre ?? 'Sin categoría'
    };
  }
}
