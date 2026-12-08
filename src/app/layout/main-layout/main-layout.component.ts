
import { Component, OnInit, inject } from '@angular/core';
import {
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import {
  LucideAngularModule,
  House,
  Folder,
  Files,
  FolderTree,
  ClipboardCheck,
  History,
  Bell,
  Settings,
  LogOut,
  Layers,
  ChartNoAxesCombined
} from 'lucide-angular';

import {
  IdentidadService,
  ContextoIdentidad
} from '../../core/services/identidad.service';

// =====================================================
// MODELO DE OPCIÓN DEL MENÚ
// =====================================================

interface OpcionMenu {
  etiqueta: string;
  ruta: string;
  icono: string;
  permiso?: string;
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    LucideAngularModule
  ],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css'
})
export class MainLayoutComponent implements OnInit {

  private readonly identidadService = inject(IdentidadService);

  // ==================================================
  // 1. ESTADO DEL MENÚ
  // ==================================================

  menuAbierto = false;

  // ==================================================
  // 2. CONTEXTO DEL USUARIO AUTENTICADO
  // ==================================================

  contextoIdentidad: ContextoIdentidad | null = null;

  cargandoIdentidad = false;

  errorIdentidad: string | null = null;

  // ==================================================
  // 3. ICONOGRAFÍA DEL MENÚ
  // ==================================================

  readonly iconos = {
    House,
    Folder,
    Files,
    Layers,
    ClipboardCheck,
    History,
    Bell,
    Settings,
    LogOut,
    ChartNoAxesCombined
  };

  // ==================================================
  // 4. OPCIONES DE NAVEGACIÓN Y PERMISOS
  // ==================================================

  readonly opcionesMenu: OpcionMenu[] = [

    {
      etiqueta: 'Inicio',
      ruta: '/dashboard',
      icono: 'House',
      permiso: 'F-13-VER-PANEL'
    },

    {
      etiqueta: 'Legajos',
      ruta: '/legajos',
      icono: 'Folder',
      permiso: 'F-01-CONSULTAR'
    },

    {
      etiqueta: 'Documentos',
      ruta: '/documentos',
      icono: 'Files',
      permiso: 'F-11-BUSCAR-DOC'
    },

    {
      etiqueta: 'Categorías',
      ruta: '/categorias',
      icono: 'Layers'
    },

    {
      etiqueta: 'Completitud',
      ruta: '/completitud',
      icono: 'ClipboardCheck',
      permiso: 'F-09-VER-COMPLETITUD'
    },

    {
      etiqueta: 'Reportes',
      ruta: '/reportes',
      icono: 'ChartNoAxesCombined',
      permiso: 'F-13-VER-PANEL'
    },

    {
      etiqueta: 'Trazabilidad',
      ruta: '/auditoria',
      icono: 'History',
      permiso: 'F-08-CONSULTAR-HIST'
    },

    {
      etiqueta: 'Notificaciones',
      ruta: '/notificaciones',
      icono: 'Bell',
      permiso: 'F-12-VER-NOTIF'
    },

    {
      etiqueta: 'Configuración',
      ruta: '/configuracion',
      icono: 'Settings'
    }

  ];

  // ==================================================
  // 5. OPCIONES VISIBLES SEGÚN LOS PERMISOS
  // ==================================================

  get opcionesMenuVisibles(): OpcionMenu[] {

    return this.opcionesMenu.filter(opcion => {

      // Las opciones sin permiso asignado permanecen visibles.
      if (!opcion.permiso) {
        return true;
      }

      return this.tienePermiso(opcion.permiso);
    });
  }

  // ==================================================
  // 6. INICIALIZACIÓN DEL COMPONENTE
  // ==================================================

  ngOnInit(): void {
    this.cargarContextoIdentidad();
  }

  // ==================================================
  // 7. CONSULTAR IDENTIDAD MEDIANTE EL BFF
  // ==================================================

  cargarContextoIdentidad(): void {

    this.cargandoIdentidad = true;
    this.errorIdentidad = null;

    this.identidadService.consultarContexto().subscribe({

      next: (contexto) => {

        this.contextoIdentidad = contexto;
        this.cargandoIdentidad = false;

        console.log('Contexto de identidad LEGGA:', contexto);
      },

      error: (error) => {

        this.contextoIdentidad = null;
        this.errorIdentidad =
          'No fue posible obtener el contexto de identidad.';

        this.cargandoIdentidad = false;

        console.error('Error al consultar identidad LEGGA:', error);
      }

    });
  }

  // ==================================================
  // 8. COMPROBAR PERMISOS FUNCIONALES
  // ==================================================

  tienePermiso(codigo: string): boolean {

    if (!this.contextoIdentidad) {
      return false;
    }

    return this.identidadService.tienePermiso(
      this.contextoIdentidad,
      codigo
    );
  }

  // ==================================================
  // 9. CONTROL DEL MENÚ MÓVIL
  // ==================================================

  alternarMenu(): void {
    this.menuAbierto = !this.menuAbierto;
  }

  cerrarMenu(): void {
    this.menuAbierto = false;
  }

  // ==================================================
  // 10. OBTENER ICONOS DINÁMICAMENTE
  // ==================================================

  obtenerIcono(nombre: string) {
    return this.iconos[nombre as keyof typeof this.iconos];
  }

  // ==================================================
  // 11. CERRAR SESIÓN
  // ==================================================

  cerrarSesion(): void {

    const bffUrl =
      'https://ca-legga-documentos.kindsand-630031cb.chilecentral.azurecontainerapps.io';

    const destino =
      'https://agreeable-forest-0ef55150f.3.azurestaticapps.net/login-elegante';

    const logoutUrl =
      `${bffUrl}/.auth/logout` +
      `?post_logout_redirect_uri=${encodeURIComponent(destino)}`;

    window.location.href = logoutUrl;
  }

}
