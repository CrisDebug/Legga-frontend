import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Subscription } from 'rxjs';

import { DocumentoService } from '../../../features/documentos/services/documento.service';

@Component({
  selector: 'app-visor-documental',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './visor-documental.component.html',
  styleUrl: './visor-documental.component.css'
})
export class VisorDocumentalComponent implements OnChanges, OnDestroy {

  @Input() documentoId = '';
  @Input() nombreArchivo = 'Documento';
  @Input() tipoMime = '';

  @Output() cerrado = new EventEmitter<void>();

  private readonly documentoService = inject(DocumentoService);
  private readonly sanitizer = inject(DomSanitizer);

  private descargaSubscription?: Subscription;

  urlDescarga = '';
  urlPdf: SafeResourceUrl | null = null;

  cargando = false;
  error = '';

  zoom = 1;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['documentoId'] && this.documentoId) {
      this.cargarDocumento();
    }
  }

  ngOnDestroy(): void {
    this.descargaSubscription?.unsubscribe();
  }

  cargarDocumento(): void {
    this.descargaSubscription?.unsubscribe();

    this.cargando = true;
    this.error = '';
    this.urlDescarga = '';
    this.urlPdf = null;
    this.zoom = 1;

    this.descargaSubscription = this.documentoService
      .generarEnlaceDescarga(this.documentoId)
      .subscribe({
        next: (respuesta) => {
          this.urlDescarga = respuesta.urlDescarga;

          if (this.esPdf) {
            this.urlPdf = this.sanitizer
              .bypassSecurityTrustResourceUrl(this.urlDescarga);
          }

          this.cargando = false;
        },
        error: () => {
          this.error = 'No fue posible cargar el documento.';
          this.cargando = false;
        }
      });
  }

  get esPdf(): boolean {
    return this.tipoMime === 'application/pdf' ||
      this.nombreArchivo.toLowerCase().endsWith('.pdf');
  }

  get esImagen(): boolean {
  return this.tipoMime.startsWith('image/') ||
    /\.(jpg|jpeg|png)$/i.test(this.nombreArchivo);
}

  aumentarZoom(): void {
    this.zoom = Math.min(this.zoom + 0.1, 2.5);
  }

  disminuirZoom(): void {
    this.zoom = Math.max(this.zoom - 0.1, 0.5);
  }

  restablecerZoom(): void {
    this.zoom = 1;
  }

  cerrar(): void {
    this.cerrado.emit();
  }
}