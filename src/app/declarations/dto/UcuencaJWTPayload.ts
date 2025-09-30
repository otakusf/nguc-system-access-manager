export interface Permiso {
  id: number;
  nombre: string;
}

export interface UsuarioData {
  email: string;
  username: string;
  permisos: Permiso[];
}

export interface UcuencaJwtPayload {
  sub: string;
  usuarioData: UsuarioData;
  created: number; // Timestamp in milliseconds
  cedula: string;
  exp: number; // Expiration time (Unix timestamp)
}
