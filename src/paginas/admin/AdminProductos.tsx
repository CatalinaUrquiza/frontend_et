import { Link } from 'react-router-dom'
import Alerta from '../../componentes/atomos/Alerta'
import useApiData from '../../hooks/useApiData'
import { eliminarProductoApi, mensajeDeError, obtenerProductosApi } from '../../utils/api'
import { mostrarAviso } from '../../utils/avisos'
import { esCritico, precioFinal } from '../../utils/catalogo'
import { esAdministrador } from '../../utils/sesion'
import type { Producto } from '../../utils/tipos'

// soloCriticos lo entrega la ruta, no un botón: así el listado de productos
// críticos tiene su propia dirección (/admin/productos/criticos) y se puede
// compartir o recargar. Es la vista "LISTADO PRODUCTOS CRITICOS" del flujo
// del panel. La tabla es la misma, por eso se reutiliza este componente en
// vez de duplicarla.
type Props = {
    soloCriticos?: boolean
}

function AdminProductos({ soloCriticos = false }: Props) {

    const { datos: productos, cargando, error, recargar } =
        useApiData<Producto[]>(obtenerProductosApi, [])

    // El vendedor ve la lista, pero no puede modificarla
    const puedeEditar = esAdministrador()

    const lista = soloCriticos
        ? productos.filter(esCritico)
        : productos

    const eliminar = async (id: string) => {
        if (!confirm(`¿Eliminar el producto ${id}?`)) return

        try {
            await eliminarProductoApi(id)
            recargar()
        } catch (fallo) {
            mostrarAviso(mensajeDeError(fallo), false)
        }
    }

    return (
        <div>

            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h1>{soloCriticos ? "Productos con stock crítico" : "Productos"}</h1>
                    <p className="text-muted mb-0">
                        {cargando
                            ? "Cargando..."
                            : soloCriticos
                                ? `${lista.length} productos necesitan reposición`
                                : `${lista.length} productos`}
                    </p>
                </div>

                <div className="d-flex gap-2">
                    {soloCriticos ? (
                        <Link to="/admin/productos" className="btn btn-outline-dark">
                            Ver todos los productos
                        </Link>
                    ) : (
                        <Link to="/admin/productos/criticos" className="btn btn-outline-danger">
                            Stock crítico
                        </Link>
                    )}

                    {puedeEditar && !soloCriticos && (
                        <Link to="/admin/productos/nuevo" className="btn btn-dark">+ Nuevo producto</Link>
                    )}
                </div>
            </div>

            <Alerta tipo="danger" mensaje={error} />

            <div className="card shadow-sm">
                <div className="table-responsive">
                    <table className="table align-middle mb-0">
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Producto</th>
                                <th>Categoría</th>
                                <th>Precio</th>
                                <th>Stock</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>

                            {lista.map(p => (
                                <tr key={p.id}>
                                    <td>{p.id}</td>
                                    <td>{p.nombre}</td>
                                    <td>{p.categoria}</td>
                                    <td>${precioFinal(p).toLocaleString('es-CL')}</td>
                                    <td>
                                        <span className={esCritico(p) ? "badge bg-danger" : "badge bg-success"}>
                                            {p.stock}
                                        </span>
                                    </td>
                                    <td>
                                        <Link to={`/admin/productos/${p.id}`} className="btn btn-sm btn-outline-dark me-2">
                                            Ver
                                        </Link>

                                        {puedeEditar && (
                                            <>
                                                <Link to={`/admin/productos/editar/${p.id}`} className="btn btn-sm btn-outline-secondary me-2">
                                                    Editar
                                                </Link>
                                                <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(p.id)}>
                                                    Eliminar
                                                </button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))}

                        </tbody>
                    </table>
                </div>

                {!cargando && !error && lista.length === 0 && (
                    <p className="text-muted text-center py-4 mb-0">
                        {soloCriticos
                            ? "Ningún producto está en stock crítico."
                            : "No hay productos registrados."}
                    </p>
                )}
            </div>

        </div>
    )
}

export default AdminProductos