import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Alerta from '../componentes/atomos/Alerta'
import ResultadoPago from '../componentes/moleculas/ResultadoPago'
import DetallePedido from '../componentes/organismos/DetallePedido'
import { obtenerUltimoPedido } from '../utils/carrito'
import { procesarCompra } from '../utils/compras'
import { mostrarAviso } from '../utils/avisos'
import type { Pedido } from '../utils/tipos'

function PagoError() {

    const navigate = useNavigate()

    const [pedido, setPedido] = useState<Pedido | null>(obtenerUltimoPedido)

    // Respuesta simulada del banco para el nuevo intento
    const [aprobado, setAprobado] = useState(true)
    const [reintentando, setReintentando] = useState(false)
    const [errorSolicitud, setErrorSolicitud] = useState("")

    // Esta pantalla solo se muestra después de un pago fallido
    if (!pedido || pedido.estado !== "error") {
        return <Navigate to="/" replace />
    }

    // Vuelve a intentar el pago con los mismos datos
    const reintentar = async () => {
        if (reintentando) return
        setReintentando(true)
        setErrorSolicitud("")

        try {
            const nuevo: Pedido = await procesarCompra(pedido.cliente, aprobado)
            if (nuevo.estado === "exitoso") {
                navigate("/pago-correcto")
            } else {
                setPedido(nuevo)
                mostrarAviso(nuevo.motivo, false)
            }
        } catch (fallo) {
            setErrorSolicitud(fallo instanceof Error
                ? fallo.message
                : "No se pudo reintentar la compra. Intenta nuevamente.")
        } finally {
            setReintentando(false)
        }
    }

    return (
        <section className="container my-5">
            <div className="row justify-content-center">
                <div className="col-lg-9">

                    <div className="bg-white p-4 rounded shadow-sm border">

                        <h1 className="h4 titulo-seccion fw-bold text-danger">
                            <i className="bi bi-x-circle me-2"></i>
                            No se pudo realizar el pago.
                        </h1>
                        <small className="text-muted d-block mb-3">
                            {pedido.motivo} Tu carrito sigue guardado.
                        </small>

                        <Alerta tipo="danger" mensaje={errorSolicitud} />

                        <ResultadoPago aprobado={aprobado} alCambiar={setAprobado} />

                        <div className="text-center mb-2 d-print-none">
                            <button className="btn btn-success btn-lg" onClick={reintentar} disabled={reintentando}>
                                {reintentando ? "PROCESANDO..." : "VOLVER A REALIZAR EL PAGO"}
                            </button>
                            <div className="mt-2">
                                <Link to="/carrito">Volver al carrito</Link>
                            </div>
                        </div>

                        <DetallePedido pedido={pedido} etiquetaTotal="Total a pagar" />

                    </div>

                </div>
            </div>
        </section>
    )
}

export default PagoError