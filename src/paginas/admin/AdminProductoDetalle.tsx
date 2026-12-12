import { Link, useParams } from 'react-router-dom'
import { obtenerProducto } from '../../datos/productos'
import { obtenerCategoria } from '../../datos/categorias'
import { estaEnOferta } from '../../utils/catalogo'
import { esAdministrador } from '../../utils/sesion'
import type { Producto } from '../../utils/tipos'

// Detalle de un producto, solo lectura. Lo ven el administrador y el vendedor.
function AdminProductoDetalle() {

    const { id } = useParams()
    const producto: Producto | undefined = obtenerProducto(id)

    if (!producto) {
        return (
            <div>
                <h2>Producto no encontrado</h2>
                <Link to="/admin/productos" className="btn btn-outline-dark mt-3">Volver</Link>
            </div>
        )
    }

    const critico = producto.stockCritico !== undefined && producto.stock <= producto.stockCritico

    return (
        <div>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                <div>
                    <h2>{producto.nombre}</h2>
                    <p className="text-muted mb-0">Código: {producto.id}</p>
                </div>
                <div className="d-flex gap-2">
                    <Link to="/admin/productos" className="btn btn-outline-secondary">← Volver</Link>
                    {esAdministrador() && (
                        <Link to={`/admin/productos/editar/${producto.id}`} className="btn btn-dark">Editar</Link>
                    )}
                </div>
            </div>

            <div className="card shadow-sm dash-card">
                <div className="card-body row g-4 align-items-center">

                    <div className="col-12 col-md-4 text-center">
                        <img src={producto.imagen} alt={producto.nombre} className="img-detalle-producto" />
                    </div>

                    <div className="col-12 col-md-8">

                        <p>{producto.descripcion || "Sin descripción."}</p>

                        {/* dl: lista de datos con su nombre y su valor */}
                        <dl className="row mb-0">
                            <dt className="col-5">Precio</dt>
                            <dd className="col-7">${producto.precio.toLocaleString('es-CL')}</dd>

                            <dt className="col-5">Precio de oferta</dt>
                            <dd className="col-7">
                                {estaEnOferta(producto) ? `$${producto.precioOferta!.toLocaleString('es-CL')}` : "Sin oferta"}
                            </dd>

                            <dt className="col-5">Stock</dt>
                            <dd className="col-7">
                                <span className={`badge ${critico ? "bg-danger" : "bg-success"}`}>{producto.stock}</span>
                                {critico && <span className="text-danger ms-2">Stock crítico</span>}
                            </dd>

                            <dt className="col-5">Nivel crítico</dt>
                            <dd className="col-7">{producto.stockCritico ?? "No definido"}</dd>

                            <dt className="col-5">Categoría</dt>
                            <dd className="col-7">{obtenerCategoria(producto.categoria)?.nombre ?? producto.categoria}</dd>

                            <dt className="col-5">Subcategoría</dt>
                            <dd className="col-7">{producto.subcategoria || "—"}</dd>

                            <dt className="col-5">Marca</dt>
                            <dd className="col-7">{producto.marca || "—"}</dd>

                            <dt className="col-5">Unidad de venta</dt>
                            <dd className="col-7">{producto.unidad || "—"}</dd>
                        </dl>

                    </div>

                </div>
            </div>

        </div>
    )
}

export default AdminProductoDetalle
