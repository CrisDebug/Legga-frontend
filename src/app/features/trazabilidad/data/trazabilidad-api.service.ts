
import { Injectable, inject } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ApiClientService } from '../../../core/http/api-client.service';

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

  private readonly api = inject(ApiClientService);

  private readonly apiUrl = '/api/v1/auditoria';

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

    return this.api.get<TrazabilidadPagina>(
      this.apiUrl,
      params
    );
  }

  obtenerPorLegajoId(legajoId: string): Observable<HistorialItemApiDTO[]> {
    return this.api.get<HistorialItemApiDTO[]>(
      `${this.apiUrl}/legajo/${legajoId}`
    );
  }

  obtenerResumen(): Observable<TrazabilidadResumen> {
    return this.api.get<TrazabilidadResumen>(
      `${this.apiUrl}/resumen`
    );
  }

  obtenerAcciones(): Observable<string[]> {
    return this.api.get<string[]>(
      `${this.apiUrl}/acciones`
    );
  }
}
