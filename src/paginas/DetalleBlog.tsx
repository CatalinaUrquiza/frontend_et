import { Link, useParams } from 'react-router-dom'
import BotonVolver from '../componentes/atomos/BotonVolver'
import VideoYoutube from '../componentes/moleculas/VideoYoutube'
import NoEncontrada from './NoEncontrada'
import { buscarBlog, obtenerBlogs } from '../datos/blogs'
import type { Noticia } from '../utils/tipos'

function DetalleBlog() {

    // Buscamos la noticia que corresponde al ID que viene de la URL
    const { id } = useParams()
    const noticia: Noticia | undefined = buscarBlog(id)

    if (!noticia) {
        return (
            <NoEncontrada
                titulo="Noticia no encontrada"
                mensaje="La noticia que buscas no existe o ya no está disponible."
                ruta="/blogs"
                textoEnlace="Ver todas las noticias"
            />
        )
    }

    const otras: Noticia[] = obtenerBlogs().filter(b => b.id !== noticia.id)

    return (
        <div className="container my-5">
            <div className="row justify-content-center">
                <div className="col-lg-9">

                    <article className="bg-white p-4 p-md-5 rounded shadow-sm border">

                        <header className="mb-4">
                            <h1 className="mb-3">{noticia.titulo}</h1>
                            <p className="lead text-muted text-center mb-0">{noticia.resumen}</p>
                        </header>

                        <img src={noticia.imagen} className="img-blog-detalle mb-4" alt={noticia.textoImagen} />

                        <h2 className="h4 titulo-seccion fw-bold mb-3">{noticia.tituloDetalle}</h2>

                        {noticia.parrafos.map(parrafo => <p key={parrafo}>{parrafo}</p>)}

                        {noticia.pasos && (
                            <>
                                <h2 className="h4 titulo-seccion fw-bold mt-4 mb-3">Paso a paso</h2>
                                <ol>
                                    {noticia.pasos.map(paso => <li key={paso} className="mb-2">{paso}</li>)}
                                </ol>
                            </>
                        )}

                        {noticia.video && (
                            <VideoYoutube enlace={noticia.video.enlace} titulo={noticia.video.titulo} />
                        )}

                    </article>

                    <div className="mt-4">
                        <BotonVolver ruta="/blogs" texto="Volver a Blogs" />
                    </div>

                    <section className="mt-5">

                        <h2>Otras noticias</h2>

                        <div className="row row-cols-1 row-cols-md-3 g-4">
                            {otras.map(n => (
                                <div className="col" key={n.id}>
                                    <article className="card h-100 position-relative">
                                        <img src={n.imagen} className="card-img-top img-blog-mini" alt="" />
                                        <div className="card-body">
                                            <h3 className="h6 fw-bold mb-0">
                                                <Link to={`/blogs/${n.id}`} className="stretched-link text-reset text-decoration-none">
                                                    {n.titulo}
                                                </Link>
                                            </h3>
                                        </div>
                                    </article>
                                </div>
                            ))}
                        </div>

                    </section>

                </div>
            </div>
        </div>
    )
}

export default DetalleBlog
