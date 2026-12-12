import CardDesarrollador from '../componentes/moleculas/CardDesarrollador'
import { desarrolladores } from '../datos/desarrolladores'
import type { Desarrollador } from '../utils/tipos'

function QuienesSomos() {

    const equipo: Desarrollador[] = desarrolladores

    return (
        <div className="container my-5">

            {/* Título Principal */}
            <h1>Quiénes Somos</h1>

            <section className="my-5 bg-white p-4 p-md-5 rounded shadow-sm" aria-label="Nuestra historia">
                <div className="row align-items-center">

                    {/* IMAGEN */}
                    <div className="col-md-5 mb-4 mb-md-0 text-center">
                        <img src="/img/Nosotros.jpg" className="img-blog-fija" alt="El dueño de la ferretería y su hijo dentro del local" />
                    </div>

                    {/* TEXTO */}
                    <div className="col-md-7 ps-md-4">
                        <p>
                            Somos un <strong>negocio familiar</strong> ubicado en La Serena, Región de Coquimbo, con <strong>22 años de trayectoria</strong> en el rubro. Nuestro compromiso es entregar un servicio cercano y de confianza a nuestra comunidad.
                        </p>
                        <p>
                            A diferencia de las grandes cadenas, nos enorgullece brindar una atención personalizada, siendo nuestro local atendido directamente por el dueño, su hijo y nuestro equipo de planta.
                        </p>
                        <p>
                            Nos especializamos en <strong>materiales de construcción, herramientas eléctricas y manuales, gasfitería, electricidad y artículos de ferretería en general</strong>. Contamos con un catálogo que supera las <strong>800 referencias</strong> para cubrir todas tus necesidades.
                        </p>
                        <p>
                            Nuestros productos y servicios están pensados tanto para <strong>particulares</strong> que buscan mejorar sus hogares, como para <strong>contratistas y maestros de obra</strong> que requieren compras en mayores volúmenes y con alta frecuencia.
                        </p>
                    </div>

                </div>
            </section>

            {/* EQUIPO DE DESARROLLO */}
            <section className="my-5">

                <h2 className="mb-3">Desarrolladores</h2>

                <p className="text-muted text-center mb-4">
                    Este sitio es un proyecto de la asignatura Desarrollo Fullstack II de Duoc UC, creado por:
                </p>

                <div className="row row-cols-1 row-cols-md-2 g-4 justify-content-center">
                    {equipo.map(p => <CardDesarrollador key={p.nombre} persona={p} />)}
                </div>

            </section>

        </div>
    )
}

export default QuienesSomos