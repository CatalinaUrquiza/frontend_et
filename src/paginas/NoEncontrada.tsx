import { Link } from 'react-router-dom'

interface NoEncontradaProps {
    titulo?: string;
    mensaje?: string;
    ruta?: string;          // a dónde lleva el botón
    textoEnlace?: string;
}

// Página 404. Sin props sirve para cualquier dirección que no existe;
// con props la reutilizan el detalle de producto y el de blog.
function NoEncontrada({
    titulo = "Página no encontrada",
    mensaje = "La dirección que escribiste no existe o cambió de lugar.",
    ruta = "/",
    textoEnlace = "Volver al inicio"
}: NoEncontradaProps) {

    return (
        <section className="container my-5 py-5 text-center">

            <p className="codigo-404" aria-hidden="true">404</p>

            <h1 className="text-center mb-3">{titulo}</h1>

            <p className="text-muted mb-4">{mensaje}</p>

            <Link to={ruta} className="btn btn-dark fw-bold">{textoEnlace}</Link>

        </section>
    )
}

export default NoEncontrada
