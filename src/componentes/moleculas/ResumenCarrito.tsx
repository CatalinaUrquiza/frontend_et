import CuponDescuento from './CuponDescuento'
import DetalleDescuento from './DetalleDescuento'
import type { ResumenCompra } from '../../utils/tipos'

interface ResumenProps {
    resumen: ResumenCompra;
    alPagar: () => void;
    alLimpiar: () => void;
}

function ResumenCarrito({ resumen, alPagar, alLimpiar }: ResumenProps) {

    const { subtotal, descuento, cupon, motivo, total } = resumen

    return (
        <div className="p-4 bg-white rounded shadow-sm border border-secondary borde-grueso">

            <DetalleDescuento subtotal={subtotal} descuento={descuento} cupon={cupon} />

            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="h5 fw-bold text-uppercase m-0">TOTAL:</h2>
                <span className="fw-bold fs-3 text-success">
                    ${total.toLocaleString('es-CL')}
                </span>
            </div>

            {/* CUPÓN */}
            <CuponDescuento cupon={cupon} motivo={motivo} />

            <hr className="border-secondary mb-4 borde-grueso" />

            {/* BOTÓN DE PAGO */}
            <button
                className="btn btn-success w-100 text-uppercase fw-bold p-3 btn-pagar-verde"
                onClick={alPagar}
            >
                Comprar ahora
            </button>

            <button
                className="btn btn-outline-secondary w-100 mt-2"
                onClick={alLimpiar}
            >
                Limpiar carrito
            </button>

        </div>
    )
}

export default ResumenCarrito