import { Link } from 'react-router-dom'
import type { Noticia } from '../../utils/tipos'

interface NoticiaProps {
    noticia: Noticia;
}

// Resumen de una noticia en la lista de blogs; la historia completa está en /blogs/:id
function NoticiaBlog({ noticia }: NoticiaProps) {

    return (
        <article className="bg-white p-4 p-md-5 rounded shadow-sm mb-5 border">

            <div className="row align-items-center">

                {/* Textos a la izquierda */}
                <div className="col-md-6 order-2 order-md-1 mt-4 mt-md-0">

                    <h2 className="h3 titulo-seccion fw-bold text-uppercase">
                        {noticia.titulo}
                    </h2>

                    <p className="text-muted">
                        {noticia.resumen}
                    </p>

                    {/* aria-label: así cada enlace dice a qué noticia lleva */}
                    <Link
                        to={`/blogs/${noticia.id}`}
                        className="btn btn-outline-dark text-uppercase mt-3 fw-bold rounded-0 border-2"
                        aria-label={`Ver caso: ${noticia.titulo}`}
                    >
                        Ver caso
                    </Link>

                </div>

                {/* Imagen a la derecha */}
                <div className="col-md-6 order-1 order-md-2">
                    <img
                        src={noticia.imagen}
                        className="img-blog-fija"
                        alt={noticia.textoImagen}
                    />
                </div>

            </div>

        </article>
    )
}

export default NoticiaBlog
