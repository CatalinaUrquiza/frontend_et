import { Link } from 'react-router-dom'
import Alerta from '../../componentes/atomos/Alerta'
import useApiData from '../../hooks/useApiData'
import { eliminarCategoriaApi, mensajeDeError, obtenerCategoriasApi, obtenerProductosApi } from '../../utils/api'
import { mostrarAviso } from '../../utils/avisos'
import type { Categoria, Producto } from '../../utils/tipos'

function AdminCategorias() {

    const { datos: categorias, cargando, error, recargar } =
        useApiData<Categoria[]>(obtenerCategoriasApi, [])
    const { datos: productos } = useApiData<Producto[]>(obtenerProductosApi, [])

    // Cuántos productos tiene cada categoría
    const contar = (id: string) => productos.filter(p => p.categoria === id).length

    const eliminar = async (categoria: Categoria) => {
        if (contar(categoria.id) > 0) {
            mostrarAviso("No se puede eliminar: hay productos en esta categoría", false)
            return
        }
        if (!confirm(`¿Eliminar la categoría ${categoria.nombre}?`)) return

        try {
            await eliminarCategoriaApi(categoria.id)
            recargar()
        } catch (fallo) {
            mostrarAviso(mensajeDeError(fallo), false)
        }
    }

    return (
        <div>

            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h1>Categorías</h1>
                    <p className="text-muted mb-0">{cargando ? "Cargando..." : `${categorias.length} categorías`}</p>
                </div>
                <Link to="/admin/categorias/nueva" className="btn btn-dark">+ Nueva categoría</Link>
            </div>

            <Alerta tipo="danger" mensaje={error} />

            <div className="card shadow-sm">
                <div className="table-responsive">
                    <table className="table align-middle mb-0">
                        <thead>
                            <tr>
                                <th>Identificador</th>
                                <th>Nombre</th>
                                <th>Productos</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>

                            {categorias.map(c => (
                                <tr key={c.id}>
                                    <td>{c.id}</td>
                                    <td>{c.nombre}</td>
                                    <td><span className="badge bg-secondary">{contar(c.id)}</span></td>
                                    <td>
                                        <Link to={`/admin/categorias/editar/${c.id}`} className="btn btn-sm btn-outline-dark me-2">
                                            Editar
                                        </Link>
                                        <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(c)}>
                                            Eliminar
                                        </button>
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

export default AdminCategorias