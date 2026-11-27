
import { inject } from '@angular/core';
import {
  CanActivateFn,
  Router
} from '@angular/router';

import { of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

import { IdentidadService } from '../services/identidad.service';

// =====================================================
// 1. PROTEGER EL ACCESO POR IDENTIDAD
// =====================================================

export const identidadGuard: CanActivateFn = () => {

  const identidadService = inject(IdentidadService);
  const router = inject(Router);

  return identidadService.consultarContexto().pipe(
    map(contexto => {
      if (contexto && contexto.activo === true) {
        return true;
      }

      return router.createUrlTree(['/login-elegante']);
    }),
    catchError(() =>
      of(router.createUrlTree(['/login-elegante']))
    )
  );
};

// =====================================================
// 2. PROTEGER EL ACCESO POR PERMISO FUNCIONAL
// =====================================================

export const permisoGuard: CanActivateFn = (route) => {

  const identidadService = inject(IdentidadService);
  const router = inject(Router);

  const codigoPermiso = route.data['permiso'] as string | undefined;

  if (!codigoPermiso) {
    return router.createUrlTree(['/dashboard']);
  }

  return identidadService.tienePermisoCodigo(codigoPermiso).pipe(
    map(tienePermiso => {
      if (tienePermiso) {
        return true;
      }

      return router.createUrlTree(['/dashboard']);
    }),
    catchError(() =>
      of(router.createUrlTree(['/login-elegante']))
    )
  );
};
