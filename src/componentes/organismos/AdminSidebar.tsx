import { Link, NavLink, useNavigate } from 'react-router-dom'
import { cerrarSesion, obtenerSesion, rutaInicio } from '../../utils/sesion'

// vendedor: true indica que el vendedor también ve ese enlace
const enlaces = [
    { texto: 'Dashboard', ruta: '/admin', icono: 'bi-speedometer2', exacto: true },
    { texto: 'Órdenes', ruta: '/admin/ordenes', icono: 'bi-cart3', vendedor: true },
    { texto: 'Productos', ruta: '/admin/productos', icono: 'bi-box-seam', vendedor: true, exacto: true },
    { texto: 'Stock crítico', ruta: '/admin/productos/criticos', icono: 'bi-exclamation-triangle', vendedor: true },
    { texto: 'Categorías', ruta: '/admin/categorias', icono: 'bi-tags' },
    { texto: 'Usuarios', ruta: '/admin/usuarios', icono: 'bi-people' },
    { texto: 'Reportes', ruta: '/admin/reportes', icono: 'bi-bar-chart-line' },
    { texto: 'Perfil', ruta: '/admin/perfil', icono: 'bi-person' }
]

function AdminSidebar() {

    const navigate = useNavigate()

    const rol = obtenerSesion()?.rol
    const visibles = enlaces.filter(e => rol === 'Administrador' || e.vendedor)

    const salir = () => {
        cerrarSesion()
        navigate('/login')
    }

    return (
        <aside className="admin-sidebar">

            {/* Logo + nombre, igual que en la Navbar de la tienda */}
            <Link to={rutaInicio(rol)} className="d-flex align-items-center text-white text-decoration-none mb-4">
                <img src="/img/Solo_Logo_Barra.png" className="img-logo-barra me-2" alt="Logo Ferretería" />
                <span className="fw-bold">Los Maestros</span>
            </Link>

            {/* NavLink agrega solo la clase "active" a la página actual */}
            <nav className="nav flex-md-column gap-1">
                {visibles.map(e => (
                    <NavLink key={e.ruta} to={e.ruta} end={e.exacto} className="nav-link">
                        <i className={`bi ${e.icono}`}></i>
                        {e.texto}
                    </NavLink>
                ))}
            </nav>

            <div className="mt-3 mt-md-auto d-flex flex-md-column gap-2">
                <Link to="/" className="btn btn-outline-light">Tienda</Link>
                <button className="btn btn-danger" onClick={salir}>Cerrar sesión</button>
            </div>

        </aside>
    )
}

export default AdminSidebar