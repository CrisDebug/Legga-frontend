
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { HistorialItemApiDTO } from '../../../core/models/historial-item-api.model';

import {
  TrazabilidadFiltro,
  TrazabilidadPagina,
  TrazabilidadResumen
} from '../facade/trazabilidad-data.facade';

@Injectable({
  providedIn: 'root'
})
export class TrazabilidadApiService {

  private readonly apiUrl = '/api/v1/auditoria';

  constructor(
    private readonly http: HttpClient
  ) {}

  /**
   * Obtiene el historial general de auditoría con filtros y paginación.
   */
  listar(filtro: TrazabilidadFiltro = {}): Observable<TrazabilidadPagina> {

    let params = new HttpParams();

    if (filtro.busqueda) {
      params = params.set('busqueda', filtro.busqueda);
    }

    if (filtro.accion) {
      params = params.set('accion', filtro.accion);
    }

    if (filtro.resultado) {
      params = params.set('resultado', filtro.resultado);
    }

    if (filtro.desde) {
      params = params.set('desde', filtro.desde);
    }

    if (filtro.hasta) {
      params = params.set('hasta', filtro.hasta);
    }

    params = params
      .set('page', String(filtro.page ?? 0))
      .set('size', String(filtro.size ?? 10));

    return this.http.get<TrazabilidadPagina>(this.apiUrl, { params });
  }

  /**
   * Obtiene el historial de auditoría de un legajo específico.
   */
  obtenerPorLegajoId(legajoId: string): Observable<HistorialItemApiDTO[]> {
    return this.http.get<HistorialItemApiDTO[]>(
      `${this.apiUrl}/legajo/${legajoId}`
    );
  }

  /**
   * Obtiene los indicadores generales de trazabilidad.
   */
  obtenerResumen(): Observable<TrazabilidadResumen> {
    return this.http.get<TrazabilidadResumen>(
      `${this.apiUrl}/resumen`
    );
  }

  /**
   * Obtiene las acciones disponibles para filtrar.
   */
  obtenerAcciones(): Observable<string[]> {
    return this.http.get<string[]>(
      `${this.apiUrl}/acciones`
    );
  }
}
