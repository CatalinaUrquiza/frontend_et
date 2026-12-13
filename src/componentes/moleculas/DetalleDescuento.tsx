interface DetalleDescuentoProps {
    subtotal: number;
    descuento: number;
    cupon: string;
}

// Subtotal y descuento del cupón, para mostrar sobre el total.
// Si no hay descuento no muestra nada.
function DetalleDescuento({ subtotal, descuento, cupon }: DetalleDescuentoProps) {

    if (descuento === 0) return null

    return (
        <>
            <p className="mb-1">Subtotal: ${subtotal.toLocaleString('es-CL')}</p>
            <p className="mb-1 text-success">
                Cupón {cupon}: -${descuento.toLocaleString('es-CL')}
            </p>
        </>
    )
}

export default DetalleDescuento
