import { useState } from 'react'
import { Link } from 'react-router-dom'
import Alerta from '../../componentes/atomos/Alerta'
import { estadosOrden } from '../../datos/ordenes'
import { cambiarEstadoBoletaApi, obtenerBoletasApi, type BoletaApi } from '../../utils/api'
import { esAdministrador } from '../../utils/sesion'
import useApiData from '../../hooks/useApiData'

function AdminOrdenes() {

    const { datos: ordenes, cargando, error, recargar } = useApiData<BoletaApi[]>(obtenerBoletasApi, [])
    const [cambiandoNumero, setCambiandoNumero] = useState<number | null>(null)
    const [errorCambio, setErrorCambio] = useState("")

    // El vendedor ve el estado, pero no puede cambiarlo
    const puedeEditar = esAdministrador()

    const cambiarEstado = async (numero: number, estado: string) => {
        setCambiandoNumero(numero)
        setErrorCambio("")

        try {
            await cambiarEstadoBoletaApi(numero, estado)
            recargar()
        } catch (fallo) {
            setErrorCambio(fallo instanceof Error
                ? fallo.message
                : "No se pudo actualizar el estado de la boleta.")
        } finally {
            setCambiandoNumero(null)
        }
    }

    return (
        <div>

            <div className="mb-4">
                <h1>Órdenes</h1>
                <p className="text-muted mb-0">
                    {cargando ? "Cargando..." : `${ordenes.length} órdenes`}
                </p>
            </div>

            <Alerta tipo="danger" mensaje={error} />
            <Alerta tipo="danger" mensaje={errorCambio} />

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

                            {cargando && (
                                <tr>
                                    <td colSpan={6} className="text-center text-muted py-4" role="status">
                                        Cargando boletas...
                                    </td>
                                </tr>
                            )}

                            {!cargando && !error && ordenes.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="text-center text-muted py-4">
                                        Aún no hay órdenes registradas.
                                    </td>
                                </tr>
                            )}

                            {ordenes.map(o => (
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
                                                disabled={cambiandoNumero === o.numero || o.estado === 'Entregada'}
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