export interface Permiso {
  nombre: string;
}

export interface UsuarioData {
  username: string;
  permisos: Permiso[];
}

export interface UcuencaJwtPayload {
  usuarioData: UsuarioData;
  created: number; // Timestamp in milliseconds
  cedula: string;
  exp: number; // Expiration time (Unix timestamp)
}