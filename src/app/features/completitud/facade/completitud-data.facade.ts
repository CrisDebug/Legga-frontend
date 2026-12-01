
import { Injectable, inject } from '@angular/core';
import {
  Observable,
  forkJoin,
  of,
  throwError
} from 'rxjs';
import {
  catchError,
  map,
  switchMap
} from 'rxjs/operators';

import {
  CompletitudLegajoDTO
} from '../models/completitud-api.model';

import { PageApiDTO } from '../../../core/models/page-api.model';
import { LegajoApiDTO } from '../../../core/models/legajo-api.model';
import { DocumentoApiDTO } from '../../../core/models/documento-api.model';

import {
  LegajosApiService
} from '../../legajos/services/legajos-api.service';

import {
  CategoriasApiService,
  CategoriaDocumentoRequeridoDTO
} from '../../categorias/services/categorias-api.service';

import {
  DocumentoService
} from '../../documentos/services/documento.service';

export interface CompletitudLegajoVM extends CompletitudLegajoDTO {
  legajoTitulo: string;
  categoriaId: string;
  categoriaNombre: string;
  estadoLegajo: 'ACTIVO' | 'ARCHIVADO';
}

export interface CompletitudFiltro {
  busqueda?: string;
  categoriaId?: string;
  estado?: 'COMPLETO' | 'PENDIENTE' | '';
  page?: number;
  size?: number;
}

@Injectable({
  providedIn: 'root'
})
export class CompletitudDataFacade {

  private readonly legajosApi = inject(LegajosApiService);
  private readonly categoriasApi = inject(CategoriasApiService);
  private readonly documentosApi = inject(DocumentoService);

  /**
   * Obtiene todos los legajos y calcula su completitud
   * utilizando requisitos y documentos reales.
   */
  obtenerTodos(): Observable<CompletitudLegajoVM[]> {
    return this.listarTodosLosLegajos().pipe(
      switchMap(legajos => {
        if (legajos.length === 0) {
          return of([]);
        }

        const consultas = legajos.map(legajo =>
          forkJoin({
            requisitos: this.categoriasApi.listarRequisitos(
              legajo.categoriaId
            ),
            documentos: this.documentosApi.listarPorLegajo(
              legajo.id
            )
          }).pipe(
            map(({ requisitos, documentos }) =>
              this.construirResultado(
                legajo,
                requisitos,
                documentos
              )
            ),
            catchError(() => of(null))
          )
        );

        return forkJoin(consultas).pipe(
          map(resultados =>
            resultados.filter(
              (resultado): resultado is CompletitudLegajoVM =>
                resultado !== null
            )
          )
        );
      })
    );
  }

  /**
   * Obtiene la completitud calculada de un legajo.
   */
  obtenerPorLegajoId(
    legajoId: string
  ): Observable<CompletitudLegajoVM> {
    return this.obtenerTodos().pipe(
      map(resultados => {
        const resultado = resultados.find(
          item => item.legajoId === legajoId
        );

        if (!resultado) {
          throw new Error(
            'No se encontró la información de completitud del legajo.'
          );
        }

        return resultado;
      })
    );
  }

  /**
   * Lista los resultados aplicando filtros y paginación visual.
   */
  listar(
    filtros: CompletitudFiltro = {}
  ): Observable<PageApiDTO<CompletitudLegajoVM>> {
    const page = Math.max(0, filtros.page ?? 0);
    const size = Math.max(1, filtros.size ?? 9);

    const busqueda = filtros.busqueda?.trim().toLowerCase() ?? '';
    const categoriaId = filtros.categoriaId ?? '';
    const estado = filtros.estado ?? '';

    return this.obtenerTodos().pipe(
      map(resultados => {
        const filtrados = resultados.filter(item => {
          const coincideBusqueda =
            !busqueda ||
            item.legajoTitulo.toLowerCase().includes(busqueda) ||
            item.legajoId.toLowerCase().includes(busqueda);

          const coincideCategoria =
            !categoriaId || item.categoriaId === categoriaId;

          const coincideEstado =
            !estado ||
            (estado === 'COMPLETO' && item.resumen.completo) ||
            (estado === 'PENDIENTE' && !item.resumen.completo);

          return (
            coincideBusqueda &&
            coincideCategoria &&
            coincideEstado
          );
        });

        const totalElements = filtrados.length;
        const totalPages = Math.ceil(totalElements / size);

        return {
          content: filtrados.slice(
            page * size,
            (page + 1) * size
          ),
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
   * Obtiene las categorías activas para el filtro.
   */
  obtenerCategorias(): Observable<{ id: string; nombre: string }[]> {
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
   * Recupera todos los legajos respetando la paginación de la API.
   */
  private listarTodosLosLegajos(): Observable<LegajoApiDTO[]> {
    const obtenerPagina = (
      page: number
    ): Observable<PageApiDTO<LegajoApiDTO>> =>
      this.legajosApi.listar({
        page,
        size: 100
      });

    return obtenerPagina(0).pipe(
      switchMap(primeraPagina => {
        const paginasRestantes = Array.from(
          { length: Math.max(0, primeraPagina.totalPages - 1) },
          (_, index) => obtenerPagina(index + 1)
        );

        if (paginasRestantes.length === 0) {
          return of(primeraPagina.content);
        }

        return forkJoin(paginasRestantes).pipe(
          map(paginas => [
            ...primeraPagina.content,
            ...paginas.flatMap(pagina => pagina.content)
          ])
        );
      })
    );
  }

  /**
   * Construye el resultado de completitud de un legajo.
   */
  private construirResultado(
    legajo: LegajoApiDTO,
    requisitos: CategoriaDocumentoRequeridoDTO[],
    documentos: DocumentoApiDTO[]
  ): CompletitudLegajoVM {

    const requisitosActivos = requisitos
      .filter(requisito => requisito.activo)
      .sort((a, b) => a.orden - b.orden);

    const documentosAsociados = documentos.filter(
      documento => documento.estado === 'ASOCIADO'
    );

    const requisitosEstado = requisitosActivos.map(requisito => {
      const documentosDelRequisito = documentosAsociados.filter(
        documento => documento.requisitoIds?.includes(requisito.id)
      );

      return {
        requisitoId: requisito.id,
        codigo: requisito.codigo,
        nombre: requisito.nombre,
        obligatorio: requisito.obligatorio,
        cumplido: documentosDelRequisito.length > 0,
        cantidadDocumentosValidos: documentosDelRequisito.length,
        documentos: documentosDelRequisito.map(documento => ({
          documentoId: documento.id,
          nombreVisible: documento.nombreVisible
        }))
      };
    });

    const requisitosObligatorios = requisitosEstado.filter(
      requisito => requisito.obligatorio
    );

    const requisitosCumplidos = requisitosObligatorios.filter(
      requisito => requisito.cumplido
    ).length;

    const totalRequisitos = requisitosObligatorios.length;
    const requisitosPendientes = totalRequisitos - requisitosCumplidos;

    const porcentajeCompletitud = totalRequisitos === 0
      ? 0
      : Math.round(
          (requisitosCumplidos / totalRequisitos) * 100
        );

    const resultado: CompletitudLegajoDTO = {
      legajoId: legajo.id,
      resumen: {
        totalRequisitos,
        requisitosCumplidos,
        requisitosPendientes,
        porcentajeCompletitud,
        completo: totalRequisitos > 0 &&
          requisitosPendientes === 0
      },
      requisitos: requisitosEstado,
      calculadoEn: new Date().toISOString()
    };

    return {
      ...resultado,
      legajoTitulo: legajo.titulo,
      categoriaId: legajo.categoriaId,
      categoriaNombre: legajo.categoriaNombre,
      estadoLegajo: legajo.estado
    };
  }
}
