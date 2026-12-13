import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Alerta from '../componentes/atomos/Alerta'
import CampoFormulario from '../componentes/moleculas/CampoFormulario'
import CampoTexto from '../componentes/moleculas/CampoTexto'
import CamposRegionComuna from '../componentes/moleculas/CamposRegionComuna'
import OpcionesEntrega from '../componentes/moleculas/OpcionesEntrega'
import DetalleDescuento from '../componentes/moleculas/DetalleDescuento'
import ResultadoPago from '../componentes/moleculas/ResultadoPago'
import useFormulario from '../hooks/useFormulario'
import { obtenerCarrito, calcularResumen, datosClienteInicial, validarCliente } from '../utils/carrito'
import { procesarCompra } from '../utils/compras'
import type { ItemCarrito, DatosCliente } from '../utils/tipos'

function Checkout() {

    const navigate = useNavigate()

    // Productos que se van a comprar
    const carrito: ItemCarrito[] = obtenerCarrito()
    const { subtotal, descuento, cupon, total } = calcularResumen(carrito)

    // Respuesta simulada del banco
    const [aprobado, setAprobado] = useState(true)
    const [procesando, setProcesando] = useState(false)
    const [errorPago, setErrorPago] = useState("")

    // Si hay sesión iniciada, los datos del cliente vienen completos
    const { valores: cliente, campo, cambiar, enviar } = useFormulario<DatosCliente>(datosClienteInicial, validarCliente)

    // Simula el pago y muestra la pantalla según el resultado
    const pagar = async () => {
        if (procesando) return
        setProcesando(true)
        setErrorPago("")

        try {
            const pedido = await procesarCompra(cliente, aprobado)
            navigate(pedido.estado === "exitoso" ? "/pago-correcto" : "/pago-error")
        } catch (fallo) {
            setErrorPago(fallo instanceof Error
                ? fallo.message
                : "No se pudo procesar la compra. Intenta nuevamente.")
        } finally {
            setProcesando(false)
        }
    }

    // No tiene sentido comprar con el carrito vacío
    if (carrito.length === 0) {
        return (
            <section className="container my-5 text-center">
                <h1 className="h4 titulo-seccion text-center text-muted fw-bold">Tu carrito está vacío</h1>
                <p className="text-muted mb-4">Añade productos antes de continuar con la compra.</p>
                <Link to="/productos" className="btn btn-dark fw-bold">Ir al Catálogo</Link>
            </section>
        )
    }

    return (
        <section className="container my-5">

            <h1>Finalizar compra</h1>

            <div className="row justify-content-center">
                <div className="col-lg-9">

                    <form onSubmit={enviar(pagar)} noValidate className="bg-white p-4 rounded shadow-sm border">

                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                            <div>
                                <h2 className="h4 titulo-seccion fw-bold mb-0">Carrito de compra</h2>
                                <small className="text-muted">Completa la siguiente información</small>
                            </div>
                            <span className="badge bg-primary fs-6 p-3">
                                Total a pagar: ${total.toLocaleString('es-CL')}
                            </span>
                        </div>

                        {/* PRODUCTOS */}
                        <div className="table-responsive mb-4">
                            <table className="table align-middle">
                                <thead>
                                    <tr>
                                        <th>Imagen</th>
                                        <th>Nombre</th>
                                        <th className="text-end">Precio</th>
                                        <th className="text-end">Cantidad</th>
                                        <th className="text-end">Subtotal</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {carrito.map(p => (
                                        <tr key={p.id}>
                                            <td><img src={p.imagen} alt={p.nombre} className="img-tabla-producto" /></td>
                                            <td>{p.nombre}</td>
                                            <td className="text-end">${p.precio.toLocaleString('es-CL')}</td>
                                            <td className="text-end">{p.cantidad}</td>
                                            <td className="text-end">${(p.precio * p.cantidad).toLocaleString('es-CL')}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <div className="text-end">
                                <DetalleDescuento subtotal={subtotal} descuento={descuento} cupon={cupon} />
                            </div>
                        </div>

                        {/* DATOS DEL CLIENTE */}
                        <h2 className="h5 titulo-seccion fw-bold">Información del cliente</h2>
                        <small className="text-muted d-block mb-3">
                            Si iniciaste sesión, tus datos se completan automáticamente.
                        </small>

                        <div className="row">
                            <div className="col-md-6">
                                <CampoFormulario
                                    etiqueta="Nombre *"
                                    tipo="text"
                                    autoCompletar="given-name"
                                    {...campo("nombre")}
                                />
                            </div>
                            <div className="col-md-6">
                                <CampoFormulario
                                    etiqueta="Apellidos *"
                                    tipo="text"
                                    autoCompletar="family-name"
                                    {...campo("apellidos")}
                                />
                            </div>
                            <div className="col-md-6">
                                <CampoFormulario
                                    etiqueta="Correo *"
                                    tipo="email"
                                    autoCompletar="email"
                                    {...campo("correo")}
                                />
                            </div>
                        </div>

                        {/* ENTREGA */}
                        <OpcionesEntrega valor={cliente.entrega} alCambiar={(entrega) => cambiar({ entrega })} />

                        {/* La dirección solo se pide si hay que despachar */}
                        {cliente.entrega === 'despacho' && (
                            <>
                                <h2 className="h5 titulo-seccion fw-bold mt-2">Dirección de entrega de los productos</h2>
                                <small className="text-muted d-block mb-3">Ingrese la dirección de forma detallada</small>

                                <div className="row">
                                    <div className="col-md-6">
                                        <CampoFormulario
                                            etiqueta="Calle *"
                                            tipo="text"
                                            autoCompletar="street-address"
                                            {...campo("calle")}
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <CampoFormulario
                                            etiqueta="Departamento (opcional)"
                                            tipo="text"
                                            autoCompletar="address-line2"
                                            {...campo("departamento")}
                                        />
                                    </div>
                                </div>

                                <CamposRegionComuna
                                    region={campo("region")}
                                    comuna={campo("comuna")}
                                    alCambiarRegion={(region) => cambiar({ region, comuna: "" })}
                                />

                                <CampoTexto
                                    etiqueta="Indicaciones para la entrega (opcional)"
                                    maximo={300}
                                    placeholder="Ej: Entre calles, color del edificio, no tiene timbre."
                                    {...campo("indicaciones")}
                                />
                            </>
                        )}

                        <ResultadoPago aprobado={aprobado} alCambiar={setAprobado} />

                        <Alerta tipo="danger" mensaje={errorPago} />

                        <div className="d-flex justify-content-between flex-wrap gap-2">
                            <Link to="/carrito" className="btn btn-outline-secondary">Volver al carrito</Link>
                            <button type="submit" className="btn btn-success fw-bold" disabled={procesando}>
                                {procesando ? "Procesando compra..." : `Pagar ahora $${total.toLocaleString('es-CL')}`}
                            </button>
                        </div>

                    </form>

                </div>
            </div>

        </section>
    )
}

export default Checkout