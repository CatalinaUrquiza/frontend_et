import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CardCarrito from '../componentes/moleculas/CardCarrito'
import ResumenCarrito from '../componentes/moleculas/ResumenCarrito'
import { obtenerCarrito, cambiarCantidad, quitarProducto, vaciarCarrito, calcularResumen, suscribirCarrito } from '../utils/carrito'
import { mostrarAviso } from '../utils/avisos'
import type { ItemCarrito } from '../utils/tipos'

function Carrito() {

    const navigate = useNavigate()

    // Carga el carrito desde la memoria del navegador
    const [carrito, setCarrito] = useState<ItemCarrito[]>(obtenerCarrito)

    // Vuelve a leerlo cuando cambia el carrito o el cupón
    useEffect(() => {
        return suscribirCarrito(() => setCarrito(obtenerCarrito()))
    }, [])

    // Calcula el subtotal, el descuento y el total
    const resumen = calcularResumen(carrito)

    // Vacía todo el carrito (pide confirmación)
    const limpiar = () => {
        if (carrito.length === 0) return
        if (confirm("¿Quieres vaciar el carrito?")) {
            setCarrito(vaciarCarrito())
        }
    }

    // Lleva a la pantalla de compra
    const comprar = () => {
        if (carrito.length === 0) {
            mostrarAviso("No tienes productos en el carrito para pagar.", false)
            return
        }
        navigate("/checkout")
    }

    return (
        <div className="container my-5">

            <h1>Mi carrito de compras</h1>

            <div className="row gy-5 gx-4 gx-lg-5">

                {/* COLUMNA IZQUIERDA: LISTA DE PRODUCTOS */}
                <section className="col-lg-8" aria-label="Productos del carrito">
                    <div className="d-flex flex-column gap-3">

                        {carrito.length === 0 && (
                            <div className="text-center py-5 bg-white rounded shadow-sm border">
                                <h2 className="h4 titulo-seccion text-center text-muted fw-bold">Tu carrito está vacío</h2>
                                <p className="text-muted mb-4">¡Explora nuestro catálogo y añade lo que necesites para tus proyectos!</p>
                                <Link to="/productos" className="btn btn-dark fw-bold">Ir al Catálogo</Link>
                            </div>
                        )}

                        {carrito.map((p) => (
                            <CardCarrito
                                key = {p.id}
                                id = {p.id}
                                nombre = {p.nombre}
                                precio = {p.precio}
                                precioOriginal = {p.precioOriginal}
                                cantidad = {p.cantidad}
                                imagen = {p.imagen}
                                alSumar = {() => setCarrito(cambiarCantidad(p.id, 1))}
                                alRestar = {() => setCarrito(cambiarCantidad(p.id, -1))}
                                alEliminar = {() => setCarrito(quitarProducto(p.id))}
                            />
                        ))}

                    </div>
                </section>

                {/* COLUMNA DERECHA: RESUMEN Y PAGO */}
                <aside className="col-lg-4" aria-label="Resumen de la compra">
                    <ResumenCarrito resumen={resumen} alPagar={comprar} alLimpiar={limpiar} />
                </aside>

            </div>
        </div>
    )
}

export default Carrito