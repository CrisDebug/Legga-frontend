
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';

import { CATEGORIAS_MOCK } from '../../data/categorias.mock';

import {
  CategoriasApiService,
  CategoriaDocumentoRequeridoDTO,
  CategoriaCampoDTO,
  CreateCategoriaCampoRequest,
  TipoDatoCampo
} from '../../services/categorias-api.service';

// ==================================================
// MODELOS LOCALES PARA LA VISTA
// ==================================================

interface CategoriaVista {
  id: string;
  nombre: string;
  descripcion: string;
}

interface CampoDinamico {
  id: string;
  codigo: string;
  etiqueta: string;
  tipo: TipoDatoCampo;
  obligatorio: boolean;
  orden: number;
  opciones: unknown;
}

// ==================================================
// CONFIGURACIÓN DEL COMPONENTE
// ==================================================

@Component({
  selector: 'app-categoria-administracion',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    LucideAngularModule
  ],
  templateUrl: './categoria-administracion.component.html',
  styleUrl: './categoria-administracion.component.css'
})
export class CategoriaAdministracionComponent implements OnInit {

  // ==================================================
  // SERVICIOS Y RUTA
  // ==================================================

  private readonly route = inject(ActivatedRoute);

  private readonly categoriasApi = inject(CategoriasApiService);

  // ==================================================
  // ESTADO GENERAL DE LA PANTALLA
  // ==================================================

  categoriaId = '';

  pestanaActiva: 'general' | 'formulario' | 'requisitos' = 'general';

  categoria: CategoriaVista = {
    id: '',
    nombre: 'Categoría',
    descripcion: ''
  };

  // ==================================================
  // REQUISITOS DOCUMENTALES
  // ==================================================

  requisitos: CategoriaDocumentoRequeridoDTO[] = [];

  cargandoRequisitos = false;
  errorRequisitos = '';

  mostrarEditorRequisito = false;

  nuevoRequisitoCodigo = '';
  nuevoRequisitoNombre = '';
  nuevoRequisitoDescripcion = '';
  nuevoRequisitoObligatorio = true;
  nuevoRequisitoOrden = 0;

  guardandoRequisito = false;

  // ==================================================
  // CAMPOS DINÁMICOS
  // ==================================================

  campos: CampoDinamico[] = [];

  cargandoCampos = false;
  guardandoCampo = false;
  errorCampos = '';

  // ==================================================
  // ESTADO DEL EDITOR DE CAMPOS
  // ==================================================

  mostrarEditorCampo = false;

  nuevoCampoEtiqueta = '';
  nuevoCampoTipo: TipoDatoCampo = 'TEXTO_CORTO';
  nuevoCampoObligatorio = false;

  campoEnEdicionId: string | null = null;

  // ==================================================
  // TIPOS DE DATOS DISPONIBLES
  // ==================================================

  readonly tiposCampo: { valor: TipoDatoCampo; etiqueta: string }[] = [
    { valor: 'TEXTO_CORTO', etiqueta: 'Texto corto' },
    { valor: 'TEXTO_LARGO', etiqueta: 'Texto largo' },
    { valor: 'NUMERO', etiqueta: 'Número' },
    { valor: 'FECHA', etiqueta: 'Fecha' },
    { valor: 'BOOLEANO', etiqueta: 'Sí / No' },
    { valor: 'SELECCION_UNICA', etiqueta: 'Lista de opciones' },
    { valor: 'SELECCION_MULTIPLE', etiqueta: 'Selección múltiple' }
  ];

  // ==================================================
  // INICIALIZACIÓN
  // ==================================================

  ngOnInit(): void {
    this.pestanaActiva = 'general';

    const params = this.route.snapshot.paramMap;

    console.log('Parámetros de ruta:', params.keys);
    console.log('ID recibido:', params.get('id'));
    console.log('categoriaId recibido:', params.get('categoriaId'));

    this.categoriaId =
      params.get('id') ??
      params.get('categoriaId') ??
      '';

    console.log('ID utilizado:', this.categoriaId);

    this.cargarCategoria();
  }

  // ==================================================
  // CARGAR CATEGORÍA DESDE EL CATÁLOGO COMPARTIDO
  // ==================================================

  private cargarCategoria(): void {

    const encontrada = CATEGORIAS_MOCK.find(
      categoria => categoria.id === this.categoriaId
    );

    if (encontrada) {
      this.categoria = {
        id: encontrada.id,
        nombre: encontrada.nombre,
        descripcion: encontrada.descripcion ?? ''
      };
    }

    this.cargarCampos();
  }

  // ==================================================
  // CARGAR CAMPOS DINÁMICOS DESDE EL BACKEND
  // ==================================================

  cargarCampos(): void {

    if (!this.categoriaId || this.cargandoCampos) {
      console.warn(
        'No se pueden cargar los campos. ID:',
        this.categoriaId
      );
      return;
    }

    console.log(
      'Consultando campos para categoría:',
      this.categoriaId
    );

    this.cargandoCampos = true;
    this.errorCampos = '';

    this.categoriasApi.listarCampos(this.categoriaId).subscribe({
      next: (data: CategoriaCampoDTO[]) => {

        console.log('Campos recibidos:', data);

        this.campos = data
          .map(campo => this.convertirCampo(campo))
          .sort((a, b) => a.orden - b.orden);

        this.cargandoCampos = false;
      },
      error: err => {

        console.error('Error cargando campos:', err);

        this.errorCampos =
          err?.error?.message ||
          'No fue posible cargar los campos dinámicos.';

        this.cargandoCampos = false;
      }
    });
  }

  // ==================================================
  // CONVERTIR DTO DEL BACKEND A MODELO DE LA VISTA
  // ==================================================

  private convertirCampo(campo: CategoriaCampoDTO): CampoDinamico {
    return {
      id: campo.id,
      codigo: campo.codigo,
      etiqueta: campo.etiqueta,
      tipo: campo.tipoDato,
      obligatorio: campo.obligatorio,
      orden: campo.orden,
      opciones: campo.opciones
    };
  }

  // ==================================================
  // CAMBIO DE PESTAÑA
  // ==================================================

  cambiarPestana(
    pestana: 'general' | 'formulario' | 'requisitos'
  ): void {

    this.pestanaActiva = pestana;

    if (pestana === 'requisitos') {
      this.cargarRequisitos();
    }

    if (pestana === 'formulario' && this.campos.length === 0) {
      this.cargarCampos();
    }
  }

  // ==================================================
  // CARGAR REQUISITOS DOCUMENTALES
  // ==================================================

  cargarRequisitos(): void {

    if (!this.categoriaId || this.cargandoRequisitos) return;

    this.cargandoRequisitos = true;
    this.errorRequisitos = '';

    this.categoriasApi.listarRequisitos(this.categoriaId).subscribe({
      next: data => {
        this.requisitos = data;
        this.cargandoRequisitos = false;
      },
      error: err => {

        this.errorRequisitos =
          err?.error?.message ||
          'No fue posible cargar los requisitos.';

        this.cargandoRequisitos = false;
      }
    });
  }

  // ==================================================
  // GUARDAR REQUISITO DOCUMENTAL
  // ==================================================

  guardarRequisito(): void {

    const codigo = this.nuevoRequisitoCodigo.trim();
    const nombre = this.nuevoRequisitoNombre.trim();

    if (!codigo || !nombre || this.guardandoRequisito) return;

    this.guardandoRequisito = true;

    this.categoriasApi.crearRequisito(this.categoriaId, {
      codigo,
      nombre,
      descripcion: this.nuevoRequisitoDescripcion.trim() || undefined,
      obligatorio: this.nuevoRequisitoObligatorio,
      orden: this.nuevoRequisitoOrden
    }).subscribe({
      next: item => {

        this.requisitos = [...this.requisitos, item]
          .sort((a, b) => a.orden - b.orden);

        this.cancelarEditorRequisito();
        this.guardandoRequisito = false;
      },
      error: err => {

        this.errorRequisitos =
          err?.error?.message ||
          'No fue posible guardar el requisito.';

        this.guardandoRequisito = false;
      }
    });
  }

  // ==================================================
  // CANCELAR EDICIÓN DE REQUISITO
  // ==================================================

  cancelarEditorRequisito(): void {

    this.mostrarEditorRequisito = false;
    this.nuevoRequisitoCodigo = '';
    this.nuevoRequisitoNombre = '';
    this.nuevoRequisitoDescripcion = '';
    this.nuevoRequisitoObligatorio = true;
    this.nuevoRequisitoOrden = 0;
  }

  // ==================================================
  // ABRIR EDITOR DE CAMPOS
  // ==================================================

  abrirEditorCampo(): void {

    this.limpiarEditor();
    this.mostrarEditorCampo = true;
  }

  // ==================================================
  // CANCELAR EDICIÓN DE CAMPO
  // ==================================================

  cancelarEditorCampo(): void {

    this.mostrarEditorCampo = false;
    this.limpiarEditor();
  }

  // ==================================================
  // LIMPIAR DATOS DEL EDITOR
  // ==================================================

  private limpiarEditor(): void {

    this.nuevoCampoEtiqueta = '';
    this.nuevoCampoTipo = 'TEXTO_CORTO';
    this.nuevoCampoObligatorio = false;
    this.campoEnEdicionId = null;
  }

  // ==================================================
  // GENERAR CÓDIGO DEL CAMPO
  // ==================================================

  private generarCodigo(etiqueta: string): string {

    const codigo = etiqueta
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');

    return codigo || 'campo_personalizado';
  }

  // ==================================================
  // GUARDAR CAMPO EN EL BACKEND
  // ==================================================

  guardarCampo(): void {

    const etiqueta = this.nuevoCampoEtiqueta.trim();

    if (!etiqueta || this.guardandoCampo) return;

    const campoExistente = this.campos.find(
      campo => campo.id === this.campoEnEdicionId
    );

    const request: CreateCategoriaCampoRequest = {
      codigo: campoExistente?.codigo ?? this.generarCodigo(etiqueta),
      etiqueta,
      tipoDato: this.nuevoCampoTipo,
      obligatorio: this.nuevoCampoObligatorio,
      orden: campoExistente?.orden ?? this.campos.length,
      opciones: campoExistente?.opciones ?? null
    };

    this.guardandoCampo = true;
    this.errorCampos = '';

    const operacion = this.campoEnEdicionId !== null
      ? this.categoriasApi.actualizarCampo(
          this.categoriaId,
          this.campoEnEdicionId,
          request
        )
      : this.categoriasApi.crearCampo(
          this.categoriaId,
          request
        );

    operacion.subscribe({
      next: campoGuardado => {

        const campo = this.convertirCampo(campoGuardado);

        if (this.campoEnEdicionId !== null) {
          this.campos = this.campos.map(actual =>
            actual.id === campo.id ? campo : actual
          );
        } else {
          this.campos = [...this.campos, campo];
        }

        this.campos.sort((a, b) => a.orden - b.orden);

        this.guardandoCampo = false;
        this.cancelarEditorCampo();
      },
      error: err => {

        console.error('Error guardando campo:', err);

        this.errorCampos =
          err?.error?.message ||
          'No fue posible guardar el campo.';

        this.guardandoCampo = false;
      }
    });
  }

  // ==================================================
  // EDITAR CAMPO EXISTENTE
  // ==================================================

  editarCampo(campo: CampoDinamico): void {

    this.campoEnEdicionId = campo.id;
    this.nuevoCampoEtiqueta = campo.etiqueta;
    this.nuevoCampoTipo = campo.tipo;
    this.nuevoCampoObligatorio = campo.obligatorio;

    this.mostrarEditorCampo = true;
  }

  // ==================================================
  // ELIMINAR CAMPO DESDE EL BACKEND
  // ==================================================

  eliminarCampo(id: string): void {

    if (!this.categoriaId || this.guardandoCampo) return;

    this.errorCampos = '';

    this.categoriasApi.eliminarCampo(
      this.categoriaId,
      id
    ).subscribe({
      next: () => {

        this.campos = this.campos.filter(
          campo => campo.id !== id
        );
      },
      error: err => {

        console.error('Error eliminando campo:', err);

        this.errorCampos =
          err?.error?.message ||
          'No fue posible eliminar el campo.';
      }
    });
  }

  // ==================================================
  // OBTENER NOMBRE VISIBLE DEL TIPO DE DATO
  // ==================================================

  obtenerEtiquetaTipo(tipo: string): string {

    return this.tiposCampo.find(
      elemento => elemento.valor === tipo
    )?.etiqueta ?? tipo;
  }
}
