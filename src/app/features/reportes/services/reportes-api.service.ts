
import { Injectable, inject } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ApiClientService } from '../../../core/http/api-client.service';

import {
  ReportesFiltrosDTO,
  ReportesPanelDTO
} from '../models/reportes-api.model';

@Injectable({
  providedIn: 'root'
})
export class ReportesApiService {

  private readonly api = inject(ApiClientService);

  /**
   * Consulta el panel de reportes aplicando los filtros disponibles.
   */
  consultarPanel(
    filtros?: ReportesFiltrosDTO
  ): Observable<ReportesPanelDTO> {

    let httpParams = new HttpParams();

    if (filtros) {
      Object.entries(filtros).forEach(([key, value]) => {
        if (
          value !== undefined &&
          value !== null &&
          value !== ''
        ) {
          httpParams = httpParams.set(key, String(value));
        }
      });
    }

    return this.api.get<ReportesPanelDTO>(
      '/api/v1/reportes/panel',
      httpParams
    );
  }
}
