import { Link } from 'react-router-dom'

interface BotonVolverProps {
    ruta?: string;
    texto?: string;
}

// Sin props vuelve al catálogo
function BotonVolver({ ruta = "/productos", texto = "Volver a Productos" }: BotonVolverProps){

    return (
        <Link
            to = {ruta}
            className = "btn btn-primary"
        >
            {texto}
        </Link>
    )
}

export default BotonVolver
