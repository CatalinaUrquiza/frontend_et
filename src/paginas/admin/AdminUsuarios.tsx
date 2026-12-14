import { Link } from 'react-router-dom'
import Alerta from '../../componentes/atomos/Alerta'
import useApiData from '../../hooks/useApiData'
import { eliminarUsuarioApi, mensajeDeError, obtenerUsuariosApi } from '../../utils/api'
import { mostrarAviso } from '../../utils/avisos'
import { obtenerSesion, type UsuarioAutenticadoApi } from '../../utils/sesion'

function AdminUsuarios() {

    const { datos: usuarios, cargando, error, recargar } =
        useApiData<UsuarioAutenticadoApi[]>(obtenerUsuariosApi, [])

    // Para no poder eliminar tu propia cuenta
    const activo = obtenerSesion()

    const eliminar = async (usuario: UsuarioAutenticadoApi) => {
        if (usuario.correo === activo?.correo) {
            mostrarAviso("No puedes eliminar tu propia cuenta", false)
            return
        }
        if (!confirm(`¿Eliminar al usuario ${usuario.correo}?`)) return

        try {
            await eliminarUsuarioApi(usuario.id)
            recargar()
        } catch (fallo) {
            mostrarAviso(mensajeDeError(fallo), false)
        }
    }

    const colorRol = (rol: string) => {
        if (rol === 'Administrador') return 'bg-danger'
        if (rol === 'Vendedor') return 'bg-primary'
        return 'bg-secondary'
    }

    return (
        <div>

            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h1>Usuarios</h1>
                    <p className="text-muted mb-0">{cargando ? "Cargando..." : `${usuarios.length} usuarios`}</p>
                </div>
                <Link to="/admin/usuarios/nuevo" className="btn btn-dark">+ Nuevo usuario</Link>
            </div>

            <Alerta tipo="danger" mensaje={error} />

            <div className="card shadow-sm">
                <div className="table-responsive">
                    <table className="table align-middle mb-0">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Correo</th>
                                <th>Rol</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>

                            {usuarios.map(u => (
                                <tr key={u.id}>
                                    <td>{u.nombre || "—"}</td>
                                    <td>{u.correo}</td>
                                    <td><span className={`badge ${colorRol(u.rol)}`}>{u.rol}</span></td>
                                    <td>
                                        <Link to={`/admin/usuarios/${u.id}`} className="btn btn-sm btn-outline-dark me-2">
                                            Ver
                                        </Link>
                                        <Link to={`/admin/usuarios/editar/${u.id}`} className="btn btn-sm btn-outline-secondary me-2">
                                            Editar
                                        </Link>
                                        <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(u)}>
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

export default AdminUsuarios