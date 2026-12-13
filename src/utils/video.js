// Saca el id del video desde cualquier link de YouTube:
//   https://www.youtube.com/watch?v=ID   https://youtu.be/ID
//   https://www.youtube.com/shorts/ID    https://www.youtube.com/embed/ID
// El id siempre tiene 11 caracteres. Devuelve "" si el link no es válido.
export function obtenerIdYoutube(enlace) {
    const encontrado = enlace.match(/(?:[?&]v=|youtu\.be\/|\/(?:embed|shorts|live)\/)([\w-]{11})/)
    return encontrado ? encontrado[1] : ""
}
