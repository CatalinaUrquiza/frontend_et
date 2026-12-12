interface BotonAgregarProps {
    alClick: () => void;
    sinStock?: boolean;
    grande?: boolean;   // versión ancha, para la página de detalle
}

function BotonAgregar({ alClick, sinStock = false, grande = false }: BotonAgregarProps) {

    const texto = grande ? "Añadir al carrito" : "Añadir"

    return (
        <button
            type = "button"
            className = {grande ? "btn btn-dark w-100 btn-lg" : "btn btn-dark"}
            onClick = {alClick}
            disabled = {sinStock}
        >
            {sinStock ? "Sin stock" : texto}
        </button>
    )
}

export default BotonAgregar
