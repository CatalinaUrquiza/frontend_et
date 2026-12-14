import { rolDesdeBackend } from "./roles";

export interface UsuarioAutenticadoApi {
    id: number;
    run: string;
    nombre: string;
    apellidos: string;
    correo: string;
    fechaNacimiento: string | null;
    region: string;
    comuna: string;
    direccion: string;
    rol: string;
    activo: boolean;
}

export interface RespuestaAutenticacion {
    token: string;
    refresco: string;
    tipo: string;
    expiraEn: number;
    usuario: UsuarioAutenticadoApi;
}

export interface UsuarioSesion extends UsuarioAutenticadoApi {
    rol: string;
    token: string;
    refresco: string;
    tipo: string;
    expiraEn: number;
}

const CLAVE_SESION = "usuarioActivo";

function esSesionUsuario(valor: unknown): valor is UsuarioSesion {
    if (typeof valor !== "object" || valor === null) return false;
    const sesion = valor as Record<string, unknown>;
    return typeof sesion.token === "string"
        && typeof sesion.refresco === "string"
        && typeof sesion.correo === "string"
        && typeof sesion.rol === "string";
}

export function obtenerSesion(): UsuarioSesion | null {
    try {
        const guardado: unknown = JSON.parse(localStorage.getItem(CLAVE_SESION) || "null");
        if (guardado === null) return null;
        if (!esSesionUsuario(guardado)) {
            // Descarta sesiones antiguas que guardaban la clave en texto plano.
            localStorage.removeItem(CLAVE_SESION);
            return null;
        }
        return guardado;
    } catch {
        localStorage.removeItem(CLAVE_SESION);
        return null;
    }
}

export function iniciarSesion(respuesta: RespuestaAutenticacion): UsuarioSesion {
    if (!respuesta.token || !respuesta.refresco || !respuesta.usuario) {
        throw new Error("La respuesta de autenticación está incompleta.");
    }

    const usuario = respuesta.usuario;
    const sesion: UsuarioSesion = {
        id: usuario.id,
        run: usuario.run,
        nombre: usuario.nombre,
        apellidos: usuario.apellidos,
        correo: usuario.correo,
        fechaNacimiento: usuario.fechaNacimiento,
        region: usuario.region,
        comuna: usuario.comuna,
        direccion: usuario.direccion,
        rol: rolDesdeBackend(usuario.rol),
        activo: usuario.activo,
        token: respuesta.token,
        refresco: respuesta.refresco,
        tipo: respuesta.tipo,
        expiraEn: respuesta.expiraEn
    };

    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    return sesion;
}

// Después de editar el perfil: cambian los datos, pero se conservan los tokens
export function actualizarSesion(usuario: UsuarioAutenticadoApi): void {
    const sesion = obtenerSesion();
    if (sesion) localStorage.setItem(CLAVE_SESION, JSON.stringify({ ...sesion, ...usuario }));
}

export function cerrarSesion(): void {
    localStorage.removeItem(CLAVE_SESION);
}

export function esAdministrador(): boolean {
    return obtenerSesion()?.rol === "Administrador";
}

export function rutaInicio(rol: string | undefined): string {
    if (rol === "Administrador") return "/admin";
    if (rol === "Vendedor") return "/admin/productos";
    return "/";
}
