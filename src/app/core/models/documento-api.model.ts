
export type DocumentoEstado = 'ASOCIADO' | 'DESVINCULADO';

export interface DocumentoApiDTO {
  id: string;
  legajoId: string;
  institucionId: string;
  requisitoIds: string[];

  nombreOriginal: string;
  nombreVisible: string;
  tipoMime: string;
  tamanoBytes: number;

  estado: DocumentoEstado;

  uploadedBy: string;
  createdAt: string;
  updatedAt: string;

  fechaVencimiento?: string | null;
  desvinculadoEn?: string | null;
  motivoDesvinculacion?: string | null;
}

export interface DownloadAccessDTO {
  url: string;
  expiresAt: string;
  fileName: string;
  contentType: string;
}

export interface UploadDocumentoMetadata {
  nombreVisible?: string;
  fechaVencimiento?: string | null;
  requisitoIds?: string[];
}

export interface CambiarNombreDocumentoRequest {
  nombreVisible: string;
}

export interface DesvincularDocumentoRequest {
  motivo: string;
}
