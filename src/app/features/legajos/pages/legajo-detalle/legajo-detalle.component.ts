
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { LegajoApiDTO } from '../../../../core/models/legajo-api.model';
import { DocumentoApiDTO } from '../../../../core/models/documento-api.model';

import { LegajosDataFacade } from '../../facade/legajos-data.facade';

import {
  CategoriasApiService,
  CategoriaDocumentoRequeridoDTO,
  CategoriaCampoDTO
} from '../../../categorias/services/categorias-api.service';

import { DocumentoService } from '../../../documentos/services/documento.service';

//visualizador
import { VisorDocumentalComponent } from '../../../../shared/components/visor-documental/visor-documental.component';

type PestanaDetalle = 'informacion' | 'documentos' | 'formulario';

@Component({
  selector: 'app-legajo-detalle',
  standalone: true,
  imports: [RouterLink, VisorDocumentalComponent],
  templateUrl: './legajo-detalle.component.html',
  styleUrl: './legajo-detalle.component.css'
})
export class LegajoDetalleComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly legajosFacade = inject(LegajosDataFacade);
  private readonly categoriasApi = inject(CategoriasApiService);
  private readonly documentosApi = inject(DocumentoService);

  // Información del legajo consultado.
  legajo: LegajoApiDTO | null = null;

  // Requisitos documentales de la categoría.
  requisitos: CategoriaDocumentoRequeridoDTO[] = [];

  // Campos dinámicos configurados en la categoría.
  campos: CategoriaCampoDTO[] = [];

  // Documentos asociados al legajo.
  documentos: DocumentoApiDTO[] = [];

  // Pestaña seleccionada.
  pestanaActiva: PestanaDetalle = 'informacion';

  // Estados generales de pantalla.
  cargando = true;
  error = '';

  // Estados de carga de requisitos.
  cargandoRequisitos = false;
  errorRequisitos = '';

  // Estados de carga de campos dinámicos.
  cargandoCampos = false;
  errorCampos = '';

  // Estados de carga de documentos.
  cargandoDocumentos = false;
  errorDocumentos = '';


  // Carga de documentos
  subiendoDocumento = false;
  requisitoEnCarga: string | null = null;
  mensajeExitoDocumento = '';
  documentoSeleccionado: DocumentoApiDTO | null = null;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.error = 'No se especificó el identificador del legajo.';
      this.cargando = false;
      return;
    }

    this.legajosFacade.obtenerPorId(id).subscribe({
      next: (legajo) => {
        this.legajo = legajo;
        this.cargando = false;

        this.cargarRequisitos(legajo.categoriaId);
        this.cargarCampos(legajo.categoriaId);
        this.cargarDocumentos(legajo.id);
      },
      error: () => {
        this.error = 'No fue posible encontrar el legajo solicitado.';
        this.cargando = false;
      }
    });
  }

  /**
   * Carga los requisitos documentales de la categoría.
   */
  private cargarRequisitos(categoriaId: string): void {
    this.cargandoRequisitos = true;
    this.errorRequisitos = '';

    this.categoriasApi.listarRequisitos(categoriaId).subscribe({
      next: (requisitos) => {
        this.requisitos = requisitos;
        this.cargandoRequisitos = false;
      },
      error: () => {
        this.requisitos = [];
        this.errorRequisitos =
          'No fue posible cargar los requisitos documentales.';
        this.cargandoRequisitos = false;
      }
    });
  }

  /**
   * Carga los campos dinámicos configurados en la categoría.
   */
  private cargarCampos(categoriaId: string): void {
    this.cargandoCampos = true;
    this.errorCampos = '';

    this.categoriasApi.listarCampos(categoriaId).subscribe({
      next: (campos) => {
        this.campos = campos
          .filter(campo => campo.activo)
          .sort((a, b) => a.orden - b.orden);

        this.cargandoCampos = false;
      },
      error: () => {
        this.campos = [];
        this.errorCampos =
          'No fue posible cargar los campos del formulario.';
        this.cargandoCampos = false;
      }
    });
  }

  /**
   * Carga los documentos asociados al legajo desde el backend.
   */
  cargarDocumentos(legajoId: string): void {
    this.cargandoDocumentos = true;
    this.errorDocumentos = '';

    this.documentosApi.listarPorLegajo(legajoId).subscribe({
      next: (documentos) => {
        this.documentos = documentos;
        this.cargandoDocumentos = false;
      },
      error: () => {
        this.documentos = [];
        this.errorDocumentos =
          'No fue posible cargar los documentos del legajo.';
        this.cargandoDocumentos = false;
      }
    });
  }


/**
 * Archiva el legajo si cumple los requisitos documentales obligatorios.
 */
archivarLegajo(): void {
  if (!this.legajo || this.legajo.estado === 'ARCHIVADO') {
    return;
  }

  // Evitar archivar mientras se están cargando los requisitos.
  if (this.cargandoRequisitos) {
    this.error = 'Espera mientras se cargan los requisitos documentales.';
    return;
  }

  // No permitir archivar si no fue posible verificar los requisitos.
  if (this.errorRequisitos) {
    this.error = 'No se pudieron verificar los requisitos documentales. Inténtalo nuevamente.';
    return;
  }

  // Bloquear el archivo si existen requisitos obligatorios pendientes.
  if (
    this.tieneRequisitosObligatorios &&
    this.porcentajeCumplimiento < 100
  ) {
    this.error =
      `No puedes archivar este legajo. ` +
      `Tiene ${this.requisitosCumplidos} de ` +
      `${this.totalRequisitosObligatorios} requisitos obligatorios cumplidos.`;

    return;
  }

  this.error = '';

  const confirmar = window.confirm(
    '¿Estás seguro de que deseas archivar este legajo?'
  );

  if (!confirmar) {
    return;
  }

  this.legajosFacade.archivar(this.legajo.id).subscribe({
    next: () => {
      const id = this.legajo!.id;

      this.legajosFacade.obtenerPorId(id).subscribe({
        next: (legajo) => this.legajo = legajo,
        error: () => this.error =
          'El legajo fue archivado, pero no se pudo actualizar su información.'
      });
    },
    error: () => {
      this.error = 'No fue posible archivar el legajo.';
    }
  });
}


  /**
   * Reactiva el legajo actual y actualiza su información.
   */
  reactivarLegajo(): void {
    if (!this.legajo || this.legajo.estado !== 'ARCHIVADO') {
      return;
    }

    const confirmar = window.confirm(
      '¿Estás seguro de que deseas reactivar este legajo?'
    );

    if (!confirmar) {
      return;
    }

    this.legajosFacade.reactivar(this.legajo.id).subscribe({
      next: () => {
        const id = this.legajo!.id;

        this.legajosFacade.obtenerPorId(id).subscribe({
          next: (legajo) => this.legajo = legajo,
          error: () => this.error =
            'El legajo fue reactivado, pero no se pudo actualizar su información.'
        });
      },
      error: () => {
        this.error =
          'No fue posible reactivar el legajo. Verifica que tengas el permiso correspondiente.';
      }
    });
  }

  /**
   * Cambia entre las pestañas del detalle.
   */
  cambiarPestana(pestana: PestanaDetalle): void {
    this.pestanaActiva = pestana;
  }

  /**
   * Formatea las fechas para su presentación.
   */
  formatearFecha(fecha: string): string {
    return new Date(fecha).toLocaleString('es-CL', {
      dateStyle: 'long',
      timeStyle: 'short'
    });
  }

/**
 * Obtiene los documentos asociados a un requisito.
 */
obtenerDocumentosPorRequisito(
  requisitoId: string
): DocumentoApiDTO[] {
  return this.documentos.filter(documento =>
    documento.estado === 'ASOCIADO' &&
    documento.requisitoIds?.includes(requisitoId)
  );
}

/**
 * Comprueba si un requisito tiene documentos asociados.
 */
requisitoEstaCargado(requisitoId: string): boolean {
  return this.obtenerDocumentosPorRequisito(requisitoId).length > 0;
}

/**
 * Calcula el porcentaje de requisitos obligatorios cumplidos.
 */
get porcentajeCumplimiento(): number {
  const requisitosObligatorios = this.requisitos.filter(
    requisito => requisito.activo && requisito.obligatorio
  );

  if (requisitosObligatorios.length === 0) {
    return 0;
  }

  const cumplidos = requisitosObligatorios.filter(
    requisito => this.requisitoEstaCargado(requisito.id)
  ).length;

  return Math.round(
    (cumplidos / requisitosObligatorios.length) * 100
  );
}

/**
 * Cuenta los requisitos obligatorios cumplidos.
 */
get requisitosCumplidos(): number {
  return this.requisitos.filter(
    requisito =>
      requisito.activo &&
      requisito.obligatorio &&
      this.requisitoEstaCargado(requisito.id)
  ).length;
}

/**
 * Cuenta los requisitos obligatorios activos.
 */
get totalRequisitosObligatorios(): number {
  return this.requisitos.filter(
    requisito => requisito.activo && requisito.obligatorio
  ).length;
}
/**
 * Indica si existen requisitos obligatorios activos.
 */
get tieneRequisitosObligatorios(): boolean {
  return this.totalRequisitosObligatorios > 0;
}
cargarDocumentoDesdeInput(event: Event, requisitoId: string): void {
  const input = event.target as HTMLInputElement;
  const archivo = input.files?.[0];

  if (!archivo || !this.legajo) {
    return;
  }

  this.mensajeExitoDocumento = '';
  this.errorDocumentos = '';

  // Validar tipo de archivo
  const tiposPermitidos = [
    'application/pdf',
    'image/jpeg',
    'image/png'
  ];

  if (!tiposPermitidos.includes(archivo.type)) {
    this.errorDocumentos = 'Formato no permitido. Solo se aceptan archivos PDF, JPG y PNG.';
    input.value = '';
    return;
  }

  // Validar tamaño máximo: 10 MB
  const tamanioMaximo = 10 * 1024 * 1024;

  if (archivo.size > tamanioMaximo) {
    this.errorDocumentos = 'El archivo supera el tamaño máximo permitido de 10 MB.';
    input.value = '';
    return;
  }

  // Evitar cargas simultáneas
  if (this.subiendoDocumento) {
    input.value = '';
    return;
  }

  this.subiendoDocumento = true;
  this.requisitoEnCarga = requisitoId;

  this.documentosApi
    .cargarDocumento(archivo, this.legajo.id, requisitoId)
    .subscribe({
      next: (documento) => {
        this.subiendoDocumento = false;
        this.requisitoEnCarga = null;
        this.mensajeExitoDocumento = 'Documento cargado correctamente.';

        this.documentoSeleccionado = documento;
        this.cargarDocumentos(this.legajo!.id);

        input.value = '';
      },
      error: (error) => {
        console.error('Error al cargar documento:', error);

        this.subiendoDocumento = false;
        this.requisitoEnCarga = null;
        this.errorDocumentos =
          error?.error?.message ||
          'No fue posible cargar el documento. Inténtalo nuevamente.';

        input.value = '';
      }
    });
}

seleccionarDocumento(documento: DocumentoApiDTO): void {
  this.documentoSeleccionado = documento;
}

obtenerNombreRequisitoDocumento(documento: DocumentoApiDTO): string {
  const requisito = this.requisitos.find(item =>
    documento.requisitoIds?.includes(item.id)
  );

  return requisito?.nombre ?? 'Sin requisito';
}

formatearTamano(bytes: number): string {
  if (!bytes || bytes <= 0) {
    return '0 KB';
  }

  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
//editar nombre visible


editarNombreVisible(documento: DocumentoApiDTO): void {
  const nombreActual =
    documento.nombreVisible || documento.nombreOriginal;

  const nuevoNombre = window.prompt(
    'Ingresa el nuevo nombre visible del documento:',
    nombreActual
  );

  if (nuevoNombre === null) {
    return;
  }

  if (!nuevoNombre.trim()) {
    this.errorDocumentos = 'El nombre visible no puede estar vacío.';
    return;
  }

  const nombreActualizado = nuevoNombre.trim();

  this.documentosApi.actualizarNombreVisible(
    documento.id,
    nombreActualizado
  ).subscribe({
    next: () => {
      this.mensajeExitoDocumento =
        'Nombre del documento actualizado correctamente.';

      this.errorDocumentos = '';

      // Actualizar el documento seleccionado en la vista previa.
      if (this.documentoSeleccionado?.id === documento.id) {
        this.documentoSeleccionado = {
          ...this.documentoSeleccionado,
          nombreVisible: nombreActualizado
        };
      }

      // Actualizar la lista de documentos.
      this.cargarDocumentos(this.legajo!.id);
    },
    error: () => {
      this.errorDocumentos =
        'No fue posible actualizar el nombre del documento.';
    }
  });
}

  //devincular documento
  desvincularDocumento(documento: DocumentoApiDTO): void {
    const confirmar = window.confirm(
      '¿Estás seguro de que deseas desvincular este documento?\n\n' +
      'Dejará de aparecer en este legajo, pero el archivo original ' +
      'se conservará en LEGGA.'
    );

    if (!confirmar) {
      return;
    }

    this.documentosApi.desvincularDocumento(documento.id).subscribe({
      next: () => {
        this.mensajeExitoDocumento =
          'Documento desvinculado correctamente. El archivo se conserva.';

        this.errorDocumentos = '';

        if (this.documentoSeleccionado?.id === documento.id) {
          this.documentoSeleccionado = null;
        }

        this.cargarDocumentos(this.legajo!.id);
      },
      error: () => {
        this.errorDocumentos =
          'No fue posible desvincular el documento.';
      }
    });
  }

//visualizador
cerrarVisor(): void {
  this.documentoSeleccionado = null;
}
}
