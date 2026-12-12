import { useState } from 'react'
import { Link } from 'react-router-dom'
import { obtenerProductos, eliminarProducto } from '../../datos/productos'
import { precioFinal } from '../../utils/catalogo'
import { esAdministrador } from '../../utils/sesion'
import type { Producto } from '../../utils/tipos'

function AdminProductos() {

    const [productos, setProductos] = useState<Producto[]>(obtenerProductos())
    const [soloCriticos, setSoloCriticos] = useState(false)

    // El vendedor ve la lista, pero no puede modificarla
    const puedeEditar = esAdministrador()

    const esCritico = (p: Producto) => p.stockCritico !== undefined && p.stock <= p.stockCritico

    // Si está activado el filtro, solo muestra los de stock crítico
    const lista = soloCriticos
        ? productos.filter(esCritico)
        : productos

    const eliminar = (id: string) => {
        if (confirm(`¿Eliminar el producto ${id}?`)) {
            eliminarProducto(id)
            setProductos(obtenerProductos())
        }
    }

    return (
        <div>

            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2>Productos</h2>
                    <p className="text-muted mb-0">{lista.length} productos</p>
                </div>

                <div className="d-flex gap-2">
                    <button
                        className={soloCriticos ? "btn btn-danger" : "btn btn-outline-danger"}
                        onClick={() => setSoloCriticos(!soloCriticos)}
                    >
                        Productos críticos
                    </button>
                    {puedeEditar && (
                        <Link to="/admin/productos/nuevo" className="btn btn-dark">+ Nuevo producto</Link>
                    )}
                </div>
            </div>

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
            </div>

        </div>
    )
}

export default AdminProductos