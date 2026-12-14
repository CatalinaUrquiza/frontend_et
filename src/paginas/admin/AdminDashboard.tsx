import { Link } from 'react-router-dom'
import Alerta from '../../componentes/atomos/Alerta'
import CardEstadistica from '../../componentes/moleculas/CardEstadistica'
import { contarUsuariosApi, obtenerProductosApi, obtenerReporteBoletasApi, type ReporteBoletasApi } from '../../utils/api'
import { esCritico } from '../../utils/catalogo'
import useApiData from '../../hooks/useApiData'
import type { Producto } from '../../utils/tipos'

const accesos = [
    { titulo: 'Órdenes', texto: 'Gestión y seguimiento de todas las órdenes de compra realizadas.', icono: 'bi-cart3', ruta: '/admin/ordenes' },
    { titulo: 'Productos', texto: 'Administrar inventario y detalles de los productos disponibles.', icono: 'bi-box-seam', ruta: '/admin/productos' },
    { titulo: 'Categorías', texto: 'Organizar productos en categorías para facilitar su navegación.', icono: 'bi-tags', ruta: '/admin/categorias' },
    { titulo: 'Usuarios', texto: 'Gestión de cuentas de usuario y sus roles dentro del sistema.', icono: 'bi-people', ruta: '/admin/usuarios' },
    { titulo: 'Reportes', texto: 'Generación de informes detallados sobre las operaciones del sistema.', icono: 'bi-bar-chart-line', ruta: '/admin/reportes' },
    { titulo: 'Perfil', texto: 'Administración de la información personal y configuraciones de cuenta.', icono: 'bi-person', ruta: '/admin/perfil' },
    { titulo: 'Stock crítico', texto: 'Revisa los productos que necesitan reposición urgente.', icono: 'bi-exclamation-triangle', ruta: '/admin/productos' },
    { titulo: 'Tienda', texto: 'Visualiza tu tienda en tiempo real tal como la ven los clientes.', icono: 'bi-shop', ruta: '/' }
]

function AdminDashboard() {

    // Cada dato viene de un servicio distinto: si uno falla, los demás igual se muestran
    const { datos: productos, error: errorProductos } = useApiData<Producto[]>(obtenerProductosApi, [])
    const { datos: totalUsuarios, error: errorUsuarios } = useApiData<number>(contarUsuariosApi, 0)
    const { datos: reporte, cargando, error } = useApiData<ReporteBoletasApi | null>(
        obtenerReporteBoletasApi,
        null
    )

    // Productos cuyo stock llegó al nivel crítico
    const criticos = productos.filter(esCritico)

    // Total vendido (sin contar órdenes canceladas)
    const cantidadOrdenes = reporte
        ? Object.values(reporte.porEstado).reduce((suma, cantidad) => suma + cantidad, 0)
        : 0
    const totalVendido = reporte?.totalVendido ?? 0

    return (
        <div>

            <h1>Dashboard</h1>
            <p className="text-muted mb-4">Resumen de las actividades diarias</p>
            <Alerta tipo="danger" mensaje={error || errorProductos || errorUsuarios} />

            {/* Tarjetas de métricas */}
            <div className="row row-cols-1 row-cols-md-3 g-4 mb-4">

                <CardEstadistica
                    titulo="Compras"
                    valor={cantidadOrdenes}
                    detalle={cargando
                        ? "Cargando boletas..."
                        : `Total vendido: $${totalVendido.toLocaleString('es-CL')}`}
                    icono="bi-cart3"
                    color="azul"
                />

                <CardEstadistica
                    titulo="Productos"
                    valor={productos.length}
                    detalle={`${criticos.length} con stock crítico`}
                    icono="bi-box-seam"
                    color="verde"
                />

                <CardEstadistica
                    titulo="Usuarios"
                    valor={totalUsuarios}
                    detalle="Cuentas registradas"
                    icono="bi-people-fill"
                    color="amarillo"
                />

            </div>

            {/* Accesos rápidos */}
            <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-4 mb-4">
                {accesos.map(a => (
                    <div className="col" key={a.titulo}>
                        <Link to={a.ruta} className="dash-acceso">
                            <i className={`bi ${a.icono}`}></i>
                            <h2 className="h6">{a.titulo}</h2>
                            <p>{a.texto}</p>
                        </Link>
                    </div>
                ))}
            </div>

            {/* Stock crítico */}
            <div className="card shadow-sm dash-card">
                <div className="card-body">

                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h2 className="h5 mb-0">Productos con stock crítico</h2>
                        {/* El dashboard solo muestra los 5 primeros; el listado completo
                            vive en su propia vista */}
                        <Link to="/admin/productos/criticos" className="btn btn-sm btn-outline-dark">
                            Ver todos
                        </Link>
                    </div>

                    {criticos.length === 0 && (
                        <p className="text-muted mb-0">No hay productos con stock crítico.</p>
                    )}

                    {criticos.length > 0 && (
                        <div className="table-responsive">
                            <table className="table align-middle mb-0">
                                <thead>
                                    <tr>
                                        <th>Código</th>
                                        <th>Producto</th>
                                        <th>Stock</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {criticos.slice(0, 5).map(p => (
                                        <tr key={p.id}>
                                            <td>{p.id}</td>
                                            <td>{p.nombre}</td>
                                            <td><span className="badge bg-danger">{p.stock}</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                </div>
            </div>

        </div>
    )
}

export default AdminDashboard