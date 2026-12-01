
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';

import { HistorialItemApiDTO } from '../../../core/models/historial-item-api.model';
import { TrazabilidadApiService } from '../data/trazabilidad-api.service';

/**
 * Filtros disponibles en la consulta de trazabilidad.
 */
export interface TrazabilidadFiltro {
  busqueda?: string;
  accion?: string;
  resultado?: string;
  desde?: string;
  hasta?: string;
  page?: number;
  size?: number;
}

/**
 * Respuesta paginada de eventos.
 */
export interface TrazabilidadPagina {
  content: HistorialItemApiDTO[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

/**
 * Indicadores generales de trazabilidad.
 */
export interface TrazabilidadResumen {
  totalEventos: number;
  eventosHoy: number;
  legajosConActividad: number;
  operacionesFallidas: number;
}

/**
 * Facade de acceso a los datos de trazabilidad.
 *
 * Centraliza las consultas al BFF y evita el uso
 * directo de datos mock en los componentes.
 */
@Injectable({
  providedIn: 'root'
})
export class TrazabilidadDataFacade {

  constructor(
    private readonly apiService: TrazabilidadApiService
  ) {}

  /**
   * Obtiene los eventos de la primera página.
   */
  obtenerTodos(): Observable<HistorialItemApiDTO[]> {
    return this.apiService.listar({
      page: 0,
      size: 100
    }).pipe(
      map(respuesta => respuesta.content)
    );
  }

  /**
   * Obtiene los eventos asociados a un legajo.
   */
  obtenerPorLegajoId(
    legajoId: string
  ): Observable<HistorialItemApiDTO[]> {
    return this.apiService.obtenerPorLegajoId(legajoId);
  }

  /**
   * Consulta el historial con filtros y paginación.
   */
  listar(
    filtro: TrazabilidadFiltro = {}
  ): Observable<TrazabilidadPagina> {
    return this.apiService.listar(filtro);
  }

  /**
   * Obtiene los indicadores generales desde el BFF.
   */
  obtenerResumen(): Observable<TrazabilidadResumen> {
    return this.apiService.obtenerResumen();
  }

  /**
   * Obtiene las acciones disponibles desde el BFF.
   */
  obtenerAcciones(): Observable<string[]> {
    return this.apiService.obtenerAcciones();
  }
}
