import type { Desarrollador } from '../../utils/tipos'

interface CardDesarrolladorProps {
    persona: Desarrollador;
}

// Tarjeta de un integrante del equipo
function CardDesarrollador({ persona }: CardDesarrolladorProps) {

    const { nombre, rol, foto } = persona

    return (
        <div className="col">
            <article className="card h-100 text-center p-4">

                <img src={foto} alt={`Foto de ${nombre}`} className="foto-desarrollador mx-auto mb-3" />

                <h3 className="h5 fw-bold mb-1">{nombre}</h3>

                <p className="text-muted mb-0">{rol}</p>

            </article>
        </div>
    )
}

export default CardDesarrollador
