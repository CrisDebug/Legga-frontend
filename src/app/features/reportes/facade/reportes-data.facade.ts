
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ReportesApiService } from '../services/reportes-api.service';

import {
  ReportesFiltrosDTO,
  ReportesPanelDTO
} from '../models/reportes-api.model';

@Injectable({
  providedIn: 'root'
})
export class ReportesDataFacade {

  private readonly reportesApi = inject(ReportesApiService);

  /**
   * Consulta los indicadores, gráficos y legajos del panel.
   */
  consultarPanel(
    filtros: ReportesFiltrosDTO = {}
  ): Observable<ReportesPanelDTO> {
    return this.reportesApi.consultarPanel(filtros);
  }
}
