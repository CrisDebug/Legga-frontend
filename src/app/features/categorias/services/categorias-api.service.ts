import { Injectable, inject } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { ApiClientService } from '../../../core/http/api-client.service';

import {
  CategoriaApiDTO,
  CreateCategoriaRequest,
} from '../../../core/models/categoria-api.model';

import { PageApiDTO } from '../../../core/models/page-api.model';

export interface CategoriasQueryParams {
  activa?: boolean;
  page?: number;
  size?: number;
}

export interface CategoriaDocumentoRequeridoDTO {
  id: string;
  categoriaId: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  obligatorio: boolean;
  orden: number;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRequisitoDocumentalRequest {
  codigo: string;
  nombre: string;
  descripcion?: string;
  obligatorio?: boolean;
  orden?: number;
}

// ==========================================
// CAMPOS DINÁMICOS
// ==========================================

export type TipoDatoCampo =
  | 'TEXTO_CORTO'
  | 'TEXTO_LARGO'
  | 'NUMERO'
  | 'FECHA'
  | 'SELECCION_UNICA'
  | 'SELECCION_MULTIPLE'
  | 'BOOLEANO';

export interface CategoriaCampoDTO {
  id: string;
  categoriaId: string;
  codigo: string;
  etiqueta: string;
  tipoDato: TipoDatoCampo;
  obligatorio: boolean;
  orden: number;
  activo: boolean;
  opciones: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoriaCampoRequest {
  codigo: string;
  etiqueta: string;
  tipoDato: TipoDatoCampo;
  obligatorio?: boolean;
  orden?: number;
  opciones?: unknown;
}

@Injectable({ providedIn: 'root' })
export class CategoriasApiService {
  private readonly api = inject(ApiClientService);

  listar(
    params?: CategoriasQueryParams,
  ): Observable<PageApiDTO<CategoriaApiDTO>> {
    let httpParams = new HttpParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, String(value));
        }
      });
    }

    return this.api.get<PageApiDTO<CategoriaApiDTO>>(
      '/api/v1/categorias',
      httpParams,
    );
  }

  obtenerPorId(categoriaId: string): Observable<CategoriaApiDTO> {
    return this.api.get<CategoriaApiDTO>(`/api/v1/categorias/${categoriaId}`);
  }

  crear(request: CreateCategoriaRequest): Observable<CategoriaApiDTO> {
    return this.api.post<CategoriaApiDTO, CreateCategoriaRequest>(
      '/api/v1/categorias',
      request,
    );
  }

  listarRequisitos(
    categoriaId: string,
  ): Observable<CategoriaDocumentoRequeridoDTO[]> {
    return this.api.get<CategoriaDocumentoRequeridoDTO[]>(
      `/api/v1/categorias/${categoriaId}/requisitos-documentales`,
    );
  }

  crearRequisito(
    categoriaId: string,
    request: CreateRequisitoDocumentalRequest,
  ): Observable<CategoriaDocumentoRequeridoDTO> {
    return this.api.post<
      CategoriaDocumentoRequeridoDTO,
      CreateRequisitoDocumentalRequest
    >(`/api/v1/categorias/${categoriaId}/requisitos-documentales`, request);
  }

  // ==========================================
  // CAMPOS DINÁMICOS
  // ==========================================

  listarCampos(categoriaId: string): Observable<CategoriaCampoDTO[]> {
    return this.api.get<CategoriaCampoDTO[]>(
      `/api/v1/categorias/${categoriaId}/campos`,
    );
  }

  crearCampo(
    categoriaId: string,
    request: CreateCategoriaCampoRequest,
  ): Observable<CategoriaCampoDTO> {
    return this.api.post<CategoriaCampoDTO, CreateCategoriaCampoRequest>(
      `/api/v1/categorias/${categoriaId}/campos`,
      request,
    );
  }

  actualizarCampo(
    categoriaId: string,
    campoId: string,
    request: CreateCategoriaCampoRequest,
  ): Observable<CategoriaCampoDTO> {
    return this.api.put<CategoriaCampoDTO, CreateCategoriaCampoRequest>(
      `/api/v1/categorias/${categoriaId}/campos/${campoId}`,
      request,
    );
  }

  eliminarCampo(categoriaId: string, campoId: string): Observable<void> {
    return this.api.delete<void>(
      `/api/v1/categorias/${categoriaId}/campos/${campoId}`,
    );
  }
}
