import { obtenerIdYoutube } from '../../utils/video'

interface VideoProps {
    enlace: string;   // link normal de YouTube
    titulo: string;
}

// Video de YouTube dentro de la página. Sin un link válido no muestra nada.
function VideoYoutube({ enlace, titulo }: VideoProps) {

    const id: string = obtenerIdYoutube(enlace)

    if (id === "") return null

    return (
        <section className="mt-4">

            <h2 className="h4 titulo-seccion fw-bold mb-3">Míralo en video</h2>

            {/* ratio-16x9 mantiene la proporción del video en cualquier pantalla */}
            <div className="ratio ratio-16x9">
                <iframe
                    src={`https://www.youtube-nocookie.com/embed/${id}`}
                    title={titulo}
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="encrypted-media; picture-in-picture"
                    allowFullScreen
                />
            </div>

            <p className="small text-muted mt-2 mb-0">
                ¿No carga? <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer">Ver en YouTube</a>
            </p>

        </section>
    )
}

export default VideoYoutube
