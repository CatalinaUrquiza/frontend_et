import { useState } from 'react'
import { Link } from 'react-router-dom'
import { obtenerOrdenes, cambiarEstadoOrden, estadosOrden } from '../../datos/ordenes'
import { esAdministrador } from '../../utils/sesion'
import type { Orden } from '../../utils/tipos'

function AdminOrdenes() {

    const [ordenes, setOrdenes] = useState<Orden[]>(obtenerOrdenes())

    // El vendedor ve el estado, pero no puede cambiarlo
    const puedeEditar = esAdministrador()

    const cambiarEstado = (numero: number, estado: string) => {
        cambiarEstadoOrden(numero, estado)
        setOrdenes(obtenerOrdenes())
    }

    return (
        <div>

            <div className="mb-4">
                <h1>Órdenes</h1>
                <p className="text-muted mb-0">{ordenes.length} órdenes</p>
            </div>

            <div className="card shadow-sm">
                <div className="table-responsive">
                    <table className="table align-middle mb-0">
                        <thead>
                            <tr>
                                <th>N°</th>
                                <th>Fecha</th>
                                <th>Cliente</th>
                                <th>Total</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>

                            {ordenes.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="text-center text-muted py-4">
                                        Aún no hay órdenes registradas.
                                    </td>
                                </tr>
                            )}

                            {[...ordenes].reverse().map(o => (
                                <tr key={o.numero}>
                                    <td>#{o.numero}</td>
                                    <td>{new Date(o.fecha).toLocaleDateString('es-CL')}</td>
                                    <td>{o.nombre || o.correo}</td>
                                    <td>${o.total.toLocaleString('es-CL')}</td>
                                    <td>
                                        {puedeEditar ? (
                                            <select
                                                className="form-select form-select-sm"
                                                aria-label={`Estado de la orden ${o.numero}`}
                                                value={o.estado}
                                                onChange={(e) => cambiarEstado(o.numero, e.target.value)}
                                            >
                                                {estadosOrden.map(est => <option key={est} value={est}>{est}</option>)}
                                            </select>
                                        ) : (
                                            <span className="badge bg-secondary">{o.estado}</span>
                                        )}
                                    </td>
                                    <td>
                                        <Link to={`/admin/ordenes/${o.numero}`} className="btn btn-sm btn-outline-dark">
                                            Ver boleta
                                        </Link>
                                    </td>
                                </tr>
                            ))}

                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    )
}

export default AdminOrdenes