import { useState } from 'react'
import { Link } from 'react-router-dom'
import Alerta from '../../componentes/atomos/Alerta'
import { ingresoItem, estadosOrden } from '../../datos/ordenes'
import { obtenerProductos } from '../../datos/productos'
import { obtenerCategorias } from '../../datos/categorias'
import { obtenerBoletasApi, type BoletaApi } from '../../utils/api'
import useApiData from '../../hooks/useApiData'

// Tipos de los datos (los archivos de datos son JS, por eso se declaran aquí)
interface ItemOrden {
    id: string
    nombre: string
    precio: number
    cantidad: number
}

interface Orden {
    numero: number
    fecha: string
    nombre?: string
    correo: string
    total: number
    estado: string
    items: ItemOrden[]
}

interface Producto {
    id: string
    nombre: string
    categoria: string
    stock: number
    stockCritico: number
}

interface Categoria {
    id: string
    nombre: string
}

interface Vendido {
    id: string
    nombre: string
    cantidad: number
    ingresos: number
}

interface FilaEstado {
    estado: string
    cantidad: number
    total: number
}

const dinero = (n: number) => '$' + n.toLocaleString('es-CL')

function AdminReportes() {

    const [periodo, setPeriodo] = useState("todo")

    const { datos: boletas, cargando, error } = useApiData<BoletaApi[]>(obtenerBoletasApi, [])
    const ordenes: Orden[] = boletas
    const productos = obtenerProductos() as Producto[]
    const categorias = obtenerCategorias() as Categoria[]
    const estados = estadosOrden as string[]

    // Filtro por período
    const dias = periodo === "7" ? 7 : periodo === "30" ? 30 : 0
    const [ahora] = useState(() => Date.now())   // se calcula una sola vez, al abrir la página
    const filtradas: Orden[] = dias === 0
        ? ordenes
        : ordenes.filter((o: Orden) => ahora - new Date(o.fecha).getTime() <= dias * 24 * 60 * 60 * 1000)

    // Las órdenes canceladas no cuentan como venta
    const validas: Orden[] = filtradas.filter((o: Orden) => o.estado !== 'Cancelada')
    const totalVendido: number = validas.reduce((suma: number, o: Orden) => suma + o.total, 0)
    const ticketPromedio: number = validas.length > 0 ? Math.round(totalVendido / validas.length) : 0
    const canceladas: number = filtradas.length - validas.length

    // Ventas por estado
    const porEstado: FilaEstado[] = estados.map((est: string) => {
        const lista = filtradas.filter((o: Orden) => o.estado === est)
        return {
            estado: est,
            cantidad: lista.length,
            total: lista.reduce((suma: number, o: Orden) => suma + o.total, 0)
        }
    })

    // Productos más vendidos
    const vendidos: Record<string, Vendido> = {}
    validas.forEach((o: Orden) => {
        o.items.forEach((i: ItemOrden) => {
            if (!vendidos[i.id]) {
                vendidos[i.id] = { id: i.id, nombre: i.nombre, cantidad: 0, ingresos: 0 }
            }
            vendidos[i.id].cantidad += i.cantidad
            vendidos[i.id].ingresos += ingresoItem(o, i)
        })
    })
    const masVendidos: Vendido[] = Object.values(vendidos)
        .sort((a: Vendido, b: Vendido) => b.cantidad - a.cantidad)
        .slice(0, 5)

    // Ventas por categoría
    const porCategoria: Record<string, number> = {}
    validas.forEach((o: Orden) => {
        o.items.forEach((i: ItemOrden) => {
            const producto = productos.find((p: Producto) => p.id === i.id)
            const idCat = producto ? producto.categoria : "sin-categoria"
            const cat = categorias.find((c: Categoria) => c.id === idCat)
            const nombreCat = cat ? cat.nombre : "Sin categoría"
            porCategoria[nombreCat] = (porCategoria[nombreCat] ?? 0) + ingresoItem(o, i)
        })
    })
    const listaCategorias: [string, number][] = Object.entries(porCategoria)
        .sort((a: [string, number], b: [string, number]) => b[1] - a[1])
    const maxCategoria: number = listaCategorias.length > 0 ? listaCategorias[0][1] : 0

    // Stock crítico
    const criticos: Producto[] = productos.filter((p: Producto) => p.stock <= p.stockCritico)

    // Últimas órdenes
    const recientes: Orden[] = filtradas.slice(0, 5)

    return (
        <div>

            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
                <div>
                    <h1>Reportes</h1>
                    <p className="text-muted mb-0">Resumen de ventas e inventario</p>
                </div>
                <div className="d-flex align-items-center gap-2">
                    <label htmlFor="periodo">Período</label>
                    <select
                        id="periodo"
                        className="form-select"
                        value={periodo}
                        onChange={(e) => setPeriodo(e.target.value)}
                    >
                        <option value="todo">Todo el historial</option>
                        <option value="7">Últimos 7 días</option>
                        <option value="30">Últimos 30 días</option>
                    </select>
                </div>
            </div>

            <Alerta tipo="danger" mensaje={error} />
            {cargando && <p role="status">Cargando boletas para los reportes...</p>}

            {/* Resumen */}
            <div className="row g-4 mb-4">

                <div className="col-12 col-lg-4">
                    <div className="card border-0 h-100" style={{ background: '#0f2240', color: 'white' }}>
                        <div className="card-body">
                            <small className="text-uppercase" style={{ opacity: 0.7 }}>Total vendido</small>
                            <p className="fs-3 fw-bold my-2">{dinero(totalVendido)}</p>
                            <p className="mb-0" style={{ opacity: 0.8 }}>
                                Suma de las órdenes no canceladas del período.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-lg-8">
                    <div className="row g-4 h-100">
                        <div className="col-12 col-sm-4">
                            <div className="card shadow-sm dash-card h-100">
                                <div className="card-body">
                                    <small className="text-muted">Órdenes</small>
                                    <p className="h3 mb-0">{filtradas.length}</p>
                                    <small className="text-muted">{canceladas} canceladas</small>
                                </div>
                            </div>
                        </div>
                        <div className="col-12 col-sm-4">
                            <div className="card shadow-sm dash-card h-100">
                                <div className="card-body">
                                    <small className="text-muted">Ticket promedio</small>
                                    <p className="h3 mb-0">{dinero(ticketPromedio)}</p>
                                    <small className="text-muted">por orden válida</small>
                                </div>
                            </div>
                        </div>
                        <div className="col-12 col-sm-4">
                            <div className="card shadow-sm dash-card h-100">
                                <div className="card-body">
                                    <small className="text-muted">Stock crítico</small>
                                    <p className="h3 mb-0">{criticos.length}</p>
                                    <small className="text-muted">de {productos.length} productos</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            <div className="row g-4 mb-4">

                {/* Ventas por estado */}
                <div className="col-12 col-lg-6">
                    <div className="card shadow-sm dash-card h-100">
                        <div className="card-body">
                            <h2 className="h5 mb-3">Ventas por estado</h2>
                            <div className="table-responsive">
                                <table className="table align-middle mb-0">
                                    <thead>
                                        <tr>
                                            <th>Estado</th>
                                            <th className="text-end">Órdenes</th>
                                            <th className="text-end">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {porEstado.map((e: FilaEstado) => (
                                            <tr key={e.estado}>
                                                <td>{e.estado}</td>
                                                <td className="text-end">{e.cantidad}</td>
                                                <td className="text-end">{dinero(e.total)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Ventas por categoría */}
                <div className="col-12 col-lg-6">
                    <div className="card shadow-sm dash-card h-100">
                        <div className="card-body">
                            <h2 className="h5 mb-3">Ventas por categoría</h2>

                            {listaCategorias.length === 0 && (
                                <p className="text-muted mb-0">Aún no hay ventas en este período.</p>
                            )}

                            {listaCategorias.map(([nombre, total]: [string, number]) => (
                                <div className="mb-3" key={nombre}>
                                    <div className="d-flex justify-content-between">
                                        <span>{nombre}</span>
                                        <strong>{dinero(total)}</strong>
                                    </div>
                                    <div className="progress" style={{ height: '8px' }}>
                                        <div
                                            className="progress-bar bg-dark"
                                            style={{ width: `${(total / maxCategoria) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>

            {/* Más vendidos */}
            <div className="card shadow-sm dash-card mb-4">
                <div className="card-body">
                    <h2 className="h5 mb-3">Productos más vendidos</h2>

                    {masVendidos.length === 0 && (
                        <p className="text-muted mb-0">Aún no hay ventas en este período.</p>
                    )}

                    {masVendidos.length > 0 && (
                        <div className="table-responsive">
                            <table className="table align-middle mb-0">
                                <thead>
                                    <tr>
                                        <th>Código</th>
                                        <th>Producto</th>
                                        <th className="text-end">Unidades</th>
                                        <th className="text-end">Ingresos</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {masVendidos.map((p: Vendido) => (
                                        <tr key={p.id}>
                                            <td>{p.id}</td>
                                            <td>{p.nombre}</td>
                                            <td className="text-end">{p.cantidad}</td>
                                            <td className="text-end">{dinero(p.ingresos)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Stock crítico */}
            <div className="card shadow-sm dash-card mb-4">
                <div className="card-body">

                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h2 className="h5 mb-0">Listado de productos críticos</h2>
                        <Link to="/admin/productos" className="btn btn-sm btn-outline-dark">Ir a productos</Link>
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
                                        <th className="text-end">Stock</th>
                                        <th className="text-end">Nivel crítico</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {criticos.map((p: Producto) => (
                                        <tr key={p.id}>
                                            <td>{p.id}</td>
                                            <td>{p.nombre}</td>
                                            <td className="text-end"><span className="badge bg-danger">{p.stock}</span></td>
                                            <td className="text-end">{p.stockCritico}</td>
                                            <td className="text-end">
                                                <Link to={`/admin/productos/editar/${p.id}`} className="btn btn-sm btn-outline-dark">
                                                    Reponer
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Actividad reciente */}
            <div className="card shadow-sm dash-card">
                <div className="card-body">
                    <h2 className="h5 mb-3">Órdenes recientes</h2>

                    {recientes.length === 0 && (
                        <p className="text-muted mb-0">Aún no hay órdenes en este período.</p>
                    )}

                    {recientes.length > 0 && (
                        <div className="table-responsive">
                            <table className="table align-middle mb-0">
                                <thead>
                                    <tr>
                                        <th>N°</th>
                                        <th>Fecha</th>
                                        <th>Cliente</th>
                                        <th className="text-end">Total</th>
                                        <th>Estado</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recientes.map((o: Orden) => (
                                        <tr key={o.numero}>
                                            <td>#{o.numero}</td>
                                            <td>{new Date(o.fecha).toLocaleDateString('es-CL')}</td>
                                            <td>{o.nombre || o.correo}</td>
                                            <td className="text-end">{dinero(o.total)}</td>
                                            <td>{o.estado}</td>
                                            <td className="text-end">
                                                <Link to={`/admin/ordenes/${o.numero}`} className="btn btn-sm btn-outline-dark">
                                                    Ver boleta
                                                </Link>
                                            </td>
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

export default AdminReportes