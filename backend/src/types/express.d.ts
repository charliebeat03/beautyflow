export {};

declare global {
  namespace Express {
    interface AuthenticatedUser {
      id: string; rol_id: string | null; rol_nombre: string | null;
      nombre: string | null; apellido: string | null; email: string;
      telefono: string | null; foto_perfil: string | null; activo: boolean;
      perfil_id: string | null; es_tester: boolean;
    }
    interface Request { user?: AuthenticatedUser; }
  }
}