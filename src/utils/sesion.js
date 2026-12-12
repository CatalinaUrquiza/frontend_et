// Sesión del usuario y qué puede hacer cada rol.
// Nota: esto solo decide qué se MUESTRA. La seguridad real la debe dar el backend.

const CLAVE_SESION = 'usuarioActivo'

/** @returns {any} el usuario con la sesión iniciada, o null */
export function obtenerSesion() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_SESION) || 'null')
    } catch {
        return null
    }
}

export function iniciarSesion(usuario) {
    localStorage.setItem(CLAVE_SESION, JSON.stringify(usuario))
}

export function cerrarSesion() {
    localStorage.removeItem(CLAVE_SESION)
}

// Solo el administrador crea, edita y elimina. El vendedor solo mira.
export function esAdministrador() {
    return obtenerSesion()?.rol === 'Administrador'
}

// Página a la que llega cada rol después de iniciar sesión
export function rutaInicio(rol) {
    if (rol === 'Administrador') return '/admin'
    if (rol === 'Vendedor') return '/admin/productos'
    return '/'
}
