
import { Injectable, inject } from '@angular/core';
import { Observable, shareReplay, map } from 'rxjs';

import { ApiClientService } from '../http/api-client.service';

// =====================================================
// 1. MODELO DE PERMISO FUNCIONAL
// =====================================================

export interface PermisoIdentidad {
  codigo: string;
  permitido: boolean;
}

// =====================================================
// 2. MODELO DEL CONTEXTO DE IDENTIDAD
// =====================================================

export interface ContextoIdentidad {
  usuarioId: string;
  correo: string;
  nombre: string;
  activo: boolean;

  institucionId: string;
  institucionCodigo: string;
  institucionNombre: string;

  perfilId: string;
  perfilCodigo: string;
  perfilNombre: string;

  permisos: PermisoIdentidad[];
}

// =====================================================
// 3. SERVICIO DE IDENTIDAD
// =====================================================

@Injectable({
  providedIn: 'root'
})
export class IdentidadService {

  private readonly api = inject(ApiClientService);

  // Caché compartida del contexto autenticado.
  private contextoCache$?: Observable<ContextoIdentidad>;

  // ===================================================
  // CONSULTAR CONTEXTO DEL USUARIO AUTENTICADO
  // ===================================================

  consultarContexto(): Observable<ContextoIdentidad> {

    if (!this.contextoCache$) {
      this.contextoCache$ = this.api
        .get<ContextoIdentidad>('/api/v1/identidad/contexto')
        .pipe(
          shareReplay({
            bufferSize: 1,
            refCount: false
          })
        );
    }

    return this.contextoCache$;
  }

  // ===================================================
  // COMPROBAR PERMISOS SOBRE UN CONTEXTO CARGADO
  // ===================================================

  tienePermiso(
    contexto: ContextoIdentidad,
    codigo: string
  ): boolean {

    if (
      !contexto ||
      contexto.activo !== true ||
      !Array.isArray(contexto.permisos) ||
      !codigo ||
      !codigo.trim()
    ) {
      return false;
    }

    const codigoLimpio = codigo.trim();

    return contexto.permisos.some(
      permiso =>
        permiso &&
        permiso.codigo === codigoLimpio &&
        permiso.permitido === true
    );
  }

  // ===================================================
  // CONSULTAR DIRECTAMENTE SI EL USUARIO TIENE UN PERMISO
  // ===================================================

  tienePermisoCodigo(codigo: string): Observable<boolean> {

    return this.consultarContexto().pipe(
      map(contexto => this.tienePermiso(contexto, codigo))
    );
  }
}
