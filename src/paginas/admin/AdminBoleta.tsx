import { Link, useParams } from 'react-router-dom'
import DetalleDescuento from '../../componentes/moleculas/DetalleDescuento'
import { obtenerOrden } from '../../datos/ordenes'
import type { ItemOrden } from '../../utils/tipos'

function AdminBoleta() {

    const { numero } = useParams()
    const orden = obtenerOrden(Number(numero))

    if (!orden) {
        return (
            <div>
                <h1>Boleta no encontrada</h1>
                <Link to="/admin/ordenes" className="btn btn-outline-dark mt-3">Volver</Link>
            </div>
        )
    }

    // Las órdenes antiguas no tienen descuento
    const descuento = orden.descuento ?? 0

    // El total ya incluye IVA (19%)
    const neto = Math.round(orden.total / 1.19)
    const iva = orden.total - neto

    return (
        <div className="row justify-content-center">
            <div className="col-12 col-lg-8">

                <div className="d-flex justify-content-between align-items-center mb-4 d-print-none">
                    <Link to="/admin/ordenes" className="btn btn-outline-secondary">← Volver</Link>
                    <button className="btn btn-dark" onClick={() => window.print()}>Imprimir boleta</button>
                </div>

                <div className="card shadow-sm p-4">

                    <div className="d-flex justify-content-between mb-4">
                        <div>
                            <h1 className="mb-0">Ferretería Los Maestros</h1>
                            <small className="text-muted">Boleta electrónica</small>
                        </div>
                        <div className="text-end">
                            <p className="h5 mb-0">N° {orden.numero}</p>
                            <small className="text-muted">{new Date(orden.fecha).toLocaleString('es-CL')}</small>
                        </div>
                    </div>

                    <p className="mb-1"><strong>Cliente:</strong> {orden.nombre || "—"}</p>
                    <p className="mb-1"><strong>Correo:</strong> {orden.correo}</p>
                    <p className="mb-1">
                        <strong>Entrega:</strong> {orden.entrega === 'retiro' ? "Retiro en tienda" : `Despacho a ${orden.direccion || "domicilio"}`}
                    </p>
                    <p className="mb-4"><strong>Estado:</strong> {orden.estado}</p>

                    <div className="table-responsive">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Código</th>
                                    <th>Producto</th>
                                    <th className="text-end">Precio</th>
                                    <th className="text-end">Cant.</th>
                                    <th className="text-end">Subtotal</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orden.items.map((i: ItemOrden) => (
                                    <tr key={i.id}>
                                        <td>{i.id}</td>
                                        <td>{i.nombre}</td>
                                        <td className="text-end">${i.precio.toLocaleString('es-CL')}</td>
                                        <td className="text-end">{i.cantidad}</td>
                                        <td className="text-end">${(i.precio * i.cantidad).toLocaleString('es-CL')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="text-end">
                        <DetalleDescuento subtotal={orden.total + descuento} descuento={descuento} cupon={orden.cupon} />
                        <p className="mb-1">Neto: ${neto.toLocaleString('es-CL')}</p>
                        <p className="mb-1">IVA (19%): ${iva.toLocaleString('es-CL')}</p>
                        <p className="h5">Total: ${orden.total.toLocaleString('es-CL')}</p>
                    </div>

                </div>
            </div>
        </div>
    )
}

export default AdminBoleta