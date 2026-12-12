// Avisos breves que aparecen en una esquina de la pantalla (reemplazan a alert).
// Cualquier componente puede lanzar uno; el componente Avisos los muestra.

const EVENTO = 'aviso'

export function mostrarAviso(mensaje, ok = true) {
    window.dispatchEvent(new CustomEvent(EVENTO, { detail: { mensaje, ok } }))
}

// Devuelve la función que cancela la suscripción
export function suscribirAvisos(callback) {
    const escuchar = (e) => callback(e.detail)
    window.addEventListener(EVENTO, escuchar)
    return () => window.removeEventListener(EVENTO, escuchar)
}
