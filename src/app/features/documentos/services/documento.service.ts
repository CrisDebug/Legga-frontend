
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiClientService } from '../../../core/http/api-client.service';

import {
  DocumentoApiDTO
} from '../../../core/models/documento-api.model';

export interface EnlaceDescargaDocumento {
  documentoId: string;
  urlDescarga: string;
  expiraEnSegundos: number;
}

@Injectable({
  providedIn: 'root',
})
export class DocumentoService {

  private readonly api = inject(ApiClientService);

  /**
   * Lista los documentos asociados a un legajo.
   */
  listarPorLegajo(
    legajoId: string
  ): Observable<DocumentoApiDTO[]> {

    return this.api.get<DocumentoApiDTO[]>(
      `/api/v1/documentos/legajo/${legajoId}`
    );
  }
  /**
   * Lista todos los documentos registrados en LEGGA.
   * Incluye documentos asociados y desvinculados.
   */
  listarTodos(): Observable<DocumentoApiDTO[]> {
    return this.api.get<DocumentoApiDTO[]>(
      '/api/v1/documentos'
    );
  }
  /**
   * Consulta un documento por su identificador.
   */
  obtenerPorId(
    documentoId: string
  ): Observable<DocumentoApiDTO> {

    return this.api.get<DocumentoApiDTO>(
      `/api/v1/documentos/${documentoId}`
    );
  }

  /**
   * Carga un archivo y lo asocia a un requisito del legajo.
   */
  cargarDocumento(
    archivo: File,
    legajoId: string,
    requisitoId: string
  ): Observable<DocumentoApiDTO> {

    const formData = new FormData();

    formData.append('archivo', archivo);
    formData.append('legajoId', legajoId);
    formData.append('requisitoId', requisitoId);

    return this.api.post<DocumentoApiDTO, FormData>(
      '/api/v1/documentos',
      formData
    );
  }

  /**
   * Obtiene un enlace SAS temporal para visualizar o descargar.
   */
  generarEnlaceDescarga(
    documentoId: string
  ): Observable<EnlaceDescargaDocumento> {

    return this.api.get<EnlaceDescargaDocumento>(
      `/api/v1/documentos/${documentoId}/descarga`
    );
  }
  //actualizar nombre documento
    /**
   * Actualiza el nombre visible sin modificar el archivo original.
   */
  actualizarNombreVisible(
    documentoId: string,
    nombreVisible: string
  ): Observable<DocumentoApiDTO> {

    return this.api.patch<DocumentoApiDTO, { nombreVisible: string }>(
      `/api/v1/documentos/${documentoId}/nombre`,
      { nombreVisible }
    );
  }

  /**
   * Desvincula un documento del legajo sin eliminar el archivo.
   */
  desvincularDocumento(
    documentoId: string
  ): Observable<DocumentoApiDTO> {

    return this.api.patch<DocumentoApiDTO, null>(
      `/api/v1/documentos/${documentoId}/desvincular`,
      null
    );
  }
}
