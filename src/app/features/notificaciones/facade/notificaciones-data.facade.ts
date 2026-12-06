
import { Injectable, inject } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable, of, forkJoin, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

import { ApiClientService } from '../../../core/http/api-client.service';

import {
  NotificacionApiDTO,
  EstadoLectura
} from '../../../core/models/notificacion-api.model';

import { PageApiDTO } from '../../../core/models/page-api.model';

/**
 * CategorÃ­as visuales utilizadas exclusivamente
 * por la interfaz. No forman parte del DTO del BFF.
 */
export type NotificacionCategoria =
  | 'COMPLETITUD'
  | 'VENCIMIENTO';

/**
 * Filtros disponibles en la bandeja.
 */
export interface NotificacionesFiltro {
  busqueda?: string;
  estadoLectura?: EstadoLectura | '';
  categoria?: NotificacionCategoria | '';
  page?: number;
  size?: number;
}

/**
 * Modelo enriquecido exclusivamente para presentaciÃ³n.
 */
export interface NotificacionVM extends NotificacionApiDTO {
  categoria: NotificacionCategoria;
  entidadDescripcion: string;
}

/**
 * Indicadores de la bandeja de notificaciones.
 */
export interface NotificacionesResumen {
  total: number;
  noLeidas: number;
  completitud: number;
  vencimientos: number;
}

/**
 * Respuesta paginada del backend.
 *
 * Se contempla number porque Spring Data puede
 * serializar PageImpl utilizando ese nombre.
 */
interface NotificacionPageResponse {
  content: NotificacionApiDTO[];
  page?: number;
  number?: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class NotificacionesDataFacade {

  private readonly api = inject(ApiClientService);

  private readonly endpoint = '/api/v1/notificaciones';

  private readonly tamanoMaximoPagina = 100;

  /**
   * Obtiene las notificaciones de la primera pÃ¡gina.
   *
   * El backend permite un mÃ¡ximo de 100 registros
   * por solicitud.
   */
  obtenerTodos(): Observable<NotificacionVM[]> {

    const params = this.crearParametros(0, this.tamanoMaximoPagina);

    return this.api.get<NotificacionPageResponse>(
      this.endpoint,
      params
    ).pipe(
      map(respuesta =>
        respuesta.content.map(item =>
          this.enriquecerNotificacion(item)
        )
      )
    );
  }

  /**
   * Obtiene una notificaciÃ³n por su identificador.
   */
  obtenerPorId(
    id: string
  ): Observable<NotificacionVM | undefined> {

    return this.api.get<NotificacionApiDTO>(
      `${this.endpoint}/${id}`
    ).pipe(
      map(notificacion =>
        this.enriquecerNotificacion(notificacion)
      ),
      catchError(error => {

        if (error.status === 404) {
          return of(undefined);
        }

        return throwError(() => error);
      })
    );
  }

  /**
   * Lista notificaciones con paginaciÃ³n del backend
   * y filtros visuales aplicados sobre la pÃ¡gina recibida.
   */
  listar(
    filtros: NotificacionesFiltro = {}
  ): Observable<PageApiDTO<NotificacionVM>> {

    const page = Math.max(0, filtros.page ?? 0);

    const size = Math.min(
      this.tamanoMaximoPagina,
      Math.max(1, filtros.size ?? 10)
    );

    const params = this.crearParametros(page, size);

    return this.api.get<NotificacionPageResponse>(
      this.endpoint,
      params
    ).pipe(
      map(respuesta => {

        const notificaciones = respuesta.content.map(item =>
          this.enriquecerNotificacion(item)
        );

        const busqueda = filtros.busqueda
          ?.trim()
          .toLowerCase() ?? '';

        const estadoLectura = filtros.estadoLectura ?? '';
        const categoria = filtros.categoria ?? '';

        const resultado = notificaciones.filter(notificacion => {

          const coincideBusqueda =
            !busqueda ||
            notificacion.titulo.toLowerCase().includes(busqueda) ||
            notificacion.mensaje.toLowerCase().includes(busqueda) ||
            (notificacion.entidadId ?? '')
              .toLowerCase()
              .includes(busqueda);

          const coincideEstado =
            !estadoLectura ||
            notificacion.estadoLectura === estadoLectura;

          const coincideCategoria =
            !categoria ||
            notificacion.categoria === categoria;

          return (
            coincideBusqueda &&
            coincideEstado &&
            coincideCategoria
          );
        });

        return {
          content: resultado,
          page: respuesta.page ?? respuesta.number ?? page,
          size: respuesta.size,
          totalElements: respuesta.totalElements,
          totalPages: respuesta.totalPages,
          first: respuesta.first,
          last: respuesta.last
        };
      })
    );
  }

  /**
   * Calcula los indicadores de la bandeja.
   *
   * El total y el contador de no leÃ­das son globales.
   * Los indicadores por categorÃ­a se calculan sobre
   * los registros de la primera pÃ¡gina consultada.
   */
  obtenerResumen(): Observable<NotificacionesResumen> {

    const params = this.crearParametros(
      0,
      this.tamanoMaximoPagina
    );

    return forkJoin({
      pagina: this.api.get<NotificacionPageResponse>(
        this.endpoint,
        params
      ),
      noLeidas: this.api.get<number>(
        `${this.endpoint}/no-leidas`
      )
    }).pipe(
      map(({ pagina, noLeidas }) => {

        const pendientes = pagina.content.filter(
          notificacion =>
            notificacion.estadoLectura === 'NO_LEIDA'
        );

        return {
          total: pagina.totalElements,
          noLeidas,

          completitud: pendientes.filter(
            notificacion =>
              this.obtenerCategoria(notificacion.tipo) === 'COMPLETITUD'
          ).length,

          vencimientos: pendientes.filter(
            notificacion =>
              this.obtenerCategoria(notificacion.tipo) === 'VENCIMIENTO'
          ).length
        };
      })
    );
  }

  /**
   * Marca una notificaciÃ³n como leÃ­da.
   *
   * El controlador del backend no requiere
   * un cuerpo para esta operaciÃ³n.
   */
  marcarComoLeida(id: string): Observable<boolean> {

    return this.api.patch<void, null>(
      `${this.endpoint}/${id}/leer`,
      null
    ).pipe(
      map(() => true)
    );
  }

  /**
   * Construye los parÃ¡metros de paginaciÃ³n.
   */
  private crearParametros(
    page: number,
    size: number
  ): HttpParams {

    return new HttpParams()
      .set('page', String(page))
      .set('size', String(size));
  }

  /**
   * Obtiene la categorÃ­a visual desde el tipo BFF.
   */
  private obtenerCategoria(
    tipo: string
  ): NotificacionCategoria {

    return tipo.startsWith('DOCUMENTO_')
      ? 'VENCIMIENTO'
      : 'COMPLETITUD';
  }

  /**
   * Enriquece el DTO sin modificar su contrato pÃºblico.
   */
  private enriquecerNotificacion(
    notificacion: NotificacionApiDTO
  ): NotificacionVM {

    return {
      ...notificacion,
      categoria: this.obtenerCategoria(notificacion.tipo),
      entidadDescripcion:
        notificacion.entidadTipo === 'DOCUMENTO'
          ? 'Documento relacionado'
          : 'Legajo relacionado'
    };
  }
}
