import NoticiaBlog from '../componentes/moleculas/NoticiaBlog'
import { obtenerBlogs } from '../datos/blogs'
import type { Noticia } from '../utils/tipos'

function Blogs() {

    const noticias: Noticia[] = obtenerBlogs()

    return (
        <section className="container my-5">

            {/* Título Principal */}
            <h1 className="mb-5">Noticias Importantes</h1>

            {noticias.map(n => <NoticiaBlog key={n.id} noticia={n} />)}

        </section>
    )
}

export default Blogs
