
import { Routes } from '@angular/router';

// =====================================================
// LAYOUT PRINCIPAL
// =====================================================

import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

// =====================================================
// AUTENTICACIÓN
// =====================================================

import { LoginInvertidoComponent } from './login-invertido/login-invertido.component';
import { LoginEleganteComponent } from './login-elegante/login-elegante.component';

// =====================================================
// GUARDS DE IDENTIDAD Y PERMISOS
// =====================================================

import {
  identidadGuard,
  permisoGuard
} from './core/guards/auth.guard';

// =====================================================
// ADMINISTRACIÓN
// =====================================================

import { DashboardComponent } from './features/administracion/pages/dashboard/dashboard.component';

// =====================================================
// GESTIÓN DE LEGAJOS
// =====================================================

import { LegajosListaComponent } from './features/legajos/pages/legajos-lista/legajos-lista.component';
import { LegajoFormularioComponent } from './features/legajos/pages/legajo-formulario/legajo-formulario.component';
import { LegajoDetalleComponent } from './features/legajos/pages/legajo-detalle/legajo-detalle.component';
import { LegajoEdicionComponent } from './features/legajos/pages/legajo-edicion/legajo-edicion.component';

// =====================================================
// GESTIÓN DOCUMENTAL
// =====================================================

import { DocumentosListaComponent } from './features/documentos/pages/documentos-lista/documentos-lista.component';

// =====================================================
// GESTIÓN DE CATEGORÍAS
// =====================================================

import { CategoriasListaComponent } from './features/categorias/pages/categorias-lista/categorias-lista.component';
import { CategoriaFormularioComponent } from './features/categorias/pages/categoria-formulario/categoria-formulario.component';
import { CategoriaAdministracionComponent } from './features/categorias/pages/categoria-administracion/categoria-administracion.component';

// =====================================================
// COMPLETITUD DOCUMENTAL
// =====================================================

import { CompletitudListaComponent } from './features/completitud/pages/completitud-lista/completitud-lista.component';

// =====================================================
// TRAZABILIDAD
// =====================================================

import { TrazabilidadListaComponent } from './features/trazabilidad/pages/trazabilidad-lista/trazabilidad-lista.component';

// =====================================================
// NOTIFICACIONES
// =====================================================

import { NotificacionesListaComponent } from './features/notificaciones/pages/notificaciones-lista/notificaciones-lista.component';

// =====================================================
// REPORTES
// =====================================================

import { ReportesComponent } from './features/reportes/pages/reportes/reportes.component';

// =====================================================
// CONFIGURACIÓN
// =====================================================

import { ConfiguracionComponent } from './features/configuracion/pages/configuracion/configuracion.component';

// =====================================================
// CONFIGURACIÓN DE RUTAS
// =====================================================

export const routes: Routes = [

  // -------------------------------------------------
  // 1. AUTENTICACIÓN
  // Estas rutas no requieren identidad ni permisos.
  // -------------------------------------------------

  {
    path: 'login-invertido',
    component: LoginInvertidoComponent
  },
  {
    path: 'login-elegante',
    component: LoginEleganteComponent
  },

  // -------------------------------------------------
  // 2. ENTRADA PRINCIPAL
  // -------------------------------------------------

  {
    path: '',
    redirectTo: 'login-elegante',
    pathMatch: 'full'
  },

  // -------------------------------------------------
  // 3. APLICACIÓN PRINCIPAL
  // identidadGuard valida el contexto del usuario.
  // Cada ruta protegida valida además su permiso.
  // -------------------------------------------------

  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [identidadGuard],

    children: [

      // -------------------------------------------------
      // DASHBOARD
      // -------------------------------------------------

      {
        path: 'dashboard',
        component: DashboardComponent,
        canActivate: [permisoGuard],
        data: {
          permiso: 'F-13-VER-PANEL'
        }
      },

      // -------------------------------------------------
      // GESTIÓN DE LEGAJOS (F-01 y F-02)
      // -------------------------------------------------

      {
        path: 'legajos',
        component: LegajosListaComponent,
        canActivate: [permisoGuard],
        data: {
          permiso: 'F-01-CONSULTAR'
        }
      },

      {
        path: 'legajos/nuevo',
        component: LegajoFormularioComponent,
        canActivate: [permisoGuard],
        data: {
          permiso: 'F-01-CREAR'
        }
      },

      {
        path: 'legajos/:id/editar',
        component: LegajoEdicionComponent,
        canActivate: [permisoGuard],
        data: {
          permiso: 'F-01-EDITAR'
        }
      },

      {
        path: 'legajos/:id',
        component: LegajoDetalleComponent,
        canActivate: [permisoGuard],
        data: {
          permiso: 'F-01-CONSULTAR'
        }
      },

      // -------------------------------------------------
      // GESTIÓN DE CATEGORÍAS (F-03 y F-07)
      // -------------------------------------------------

      {
        path: 'categorias/nueva',
        component: CategoriaFormularioComponent,
        canActivate: [permisoGuard],
        data: {
          permiso: 'F-03-CREAR-CAT'
        }
      },

      {
        path: 'categorias/:id',
        component: CategoriaAdministracionComponent,
        canActivate: [permisoGuard],
        data: {
          permiso: 'F-07-CONFIG-FORM'
        }
      },

      // No existe un permiso independiente para consultar categorías.
      {
        path: 'categorias',
        component: CategoriasListaComponent
      },

      // -------------------------------------------------
      // GESTIÓN DOCUMENTAL (F-04, F-05, F-06 y F-11)
      // -------------------------------------------------

      {
        path: 'documentos',
        component: DocumentosListaComponent,
        canActivate: [permisoGuard],
        data: {
          permiso: 'F-11-BUSCAR-DOC'
        }
      },

      // -------------------------------------------------
      // COMPLETITUD DOCUMENTAL (F-09)
      // -------------------------------------------------

      {
        path: 'completitud',
        component: CompletitudListaComponent,
        canActivate: [permisoGuard],
        data: {
          permiso: 'F-09-VER-COMPLETITUD'
        }
      },

      // -------------------------------------------------
      // TRAZABILIDAD E HISTORIAL (F-08)
      // -------------------------------------------------

      {
        path: 'auditoria',
        component: TrazabilidadListaComponent,
        canActivate: [permisoGuard],
        data: {
          permiso: 'F-08-CONSULTAR-HIST'
        }
      },

      // -------------------------------------------------
      // NOTIFICACIONES (F-12)
      // -------------------------------------------------

      {
        path: 'notificaciones',
        component: NotificacionesListaComponent,
        canActivate: [permisoGuard],
        data: {
          permiso: 'F-12-VER-NOTIF'
        }
      },

      // -------------------------------------------------
      // REPORTES (F-13)
      // -------------------------------------------------

      {
        path: 'reportes',
        component: ReportesComponent,
        canActivate: [permisoGuard],
        data: {
          permiso: 'F-13-VER-PANEL'
        }
      },

      // -------------------------------------------------
      // CONFIGURACIÓN
      // Sin permiso funcional asignado por ahora.
      // -------------------------------------------------

      {
        path: 'configuracion',
        component: ConfiguracionComponent
      }

    ]
  },

  // -------------------------------------------------
  // 4. RUTA DE RESPALDO
  // -------------------------------------------------

  {
    path: '**',
    redirectTo: 'login-elegante'
  }

];
