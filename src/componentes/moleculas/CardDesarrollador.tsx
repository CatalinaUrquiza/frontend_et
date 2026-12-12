import type { Desarrollador } from '../../utils/tipos'

interface CardDesarrolladorProps {
    persona: Desarrollador;
}

// Tarjeta de un integrante del equipo. Los datos opcionales solo aparecen si existen.
function CardDesarrollador({ persona }: CardDesarrolladorProps) {

    const { nombre, rol, descripcion, foto, github } = persona

    // Sin foto se muestran las iniciales: "Catalina Urquiza Olivero" -> "CU"
    const iniciales = nombre.split(' ').slice(0, 2).map(palabra => palabra[0]).join('')

    return (
        <div className="col">
            <article className="card h-100 text-center p-4">

                {foto ? (
                    <img src={foto} alt={`Foto de ${nombre}`} className="avatar-desarrollador mx-auto mb-3" />
                ) : (
                    <div className="avatar-desarrollador mx-auto mb-3" aria-hidden="true">{iniciales}</div>
                )}

                <h3 className="h5 fw-bold mb-1">{nombre}</h3>

                {rol && <p className="text-muted mb-0">{rol}</p>}

                {descripcion && <p className="mt-3 mb-0">{descripcion}</p>}

                {github && (
                    <p className="mt-3 mb-0">
                        <a href={github} target="_blank" rel="noreferrer" aria-label={`GitHub de ${nombre}`}>
                            <i className="bi bi-github me-2"></i>GitHub
                        </a>
                    </p>
                )}

            </article>
        </div>
    )
}

export default CardDesarrollador
