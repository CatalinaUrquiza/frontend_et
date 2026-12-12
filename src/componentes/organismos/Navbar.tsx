import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { obtenerCarrito, calcularTotal, suscribirCarrito } from '../../utils/carrito'
import { obtenerSesion, cerrarSesion, rutaInicio } from '../../utils/sesion'

const enlaces = [
    { texto: 'Inicio', ruta: '/' },
    { texto: 'Productos', ruta: '/productos' },
    { texto: 'Ofertas', ruta: '/ofertas' },
    { texto: 'Quiénes Somos', ruta: '/quienesSomos' },
    { texto: 'Blogs', ruta: '/blogs' },
    { texto: 'Contacto', ruta: '/contacto' }
]

function Navbar() {

    const navigate = useNavigate()

    // Menú desplegado o no (solo se nota en pantallas chicas)
    const [abierto, setAbierto] = useState(false)
    const cerrarMenu = () => setAbierto(false)

    // Total del carrito; se actualiza solo cuando se añade, quita o cambia un producto
    const [total, setTotal] = useState(() => calcularTotal(obtenerCarrito()))

    useEffect(() => {
        return suscribirCarrito(() => setTotal(calcularTotal(obtenerCarrito())))
    }, [])

    // Quién tiene la sesión iniciada (se vuelve a leer cada vez que cambia la página)
    const usuario = obtenerSesion()

    // Administrador y vendedor tienen un panel; el cliente solo usa la tienda
    const rutaPanel = usuario ? rutaInicio(usuario.rol) : "/"

    // Solo el primer nombre, para que no ocupe tanto espacio
    const primerNombre = usuario
        ? (usuario.nombre ? usuario.nombre.trim().split(' ')[0] : usuario.correo)
        : ""

    const salir = () => {
        cerrarSesion()
        cerrarMenu()
        navigate('/login')
    }

    return (
        <header>

            {/* navbar-expand-xl: bajo 1200px el menú se guarda en el botón hamburguesa */}
            <nav className="navbar navbar-expand-xl navbar-dark bg-dark" aria-label="Menú principal">
                <div className="container">

                    <Link className="navbar-brand d-flex align-items-center" to="/" onClick={cerrarMenu}>
                        <img
                            src="/img/Solo_Logo_Barra.png"
                            className="img-logo-barra me-2"
                            alt=""
                        />
                        <span className="navbar-nombre">Ferretería Los Maestros</span>
                    </Link>

                    {/* El carrito queda siempre visible, fuera del menú desplegable */}
                    <Link
                        className="nav-link text-white d-flex align-items-center gap-2 ms-auto me-3 ms-xl-3 me-xl-0 order-xl-last"
                        to="/carrito"
                        onClick={cerrarMenu}
                    >
                        <img src="/img/Carrito_Icono.png" className="img-carrito" alt="Carrito" />
                        {total > 0 && (
                            <span className="badge bg-success">
                                ${total.toLocaleString('es-CL')}
                            </span>
                        )}
                    </Link>

                    <button
                        className="navbar-toggler"
                        type="button"
                        aria-label="Abrir o cerrar el menú"
                        aria-controls="menuPrincipal"
                        aria-expanded={abierto}
                        onClick={() => setAbierto(!abierto)}
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div id="menuPrincipal" className={`collapse navbar-collapse ${abierto ? "show" : ""}`}>

                        {/* NavLink agrega solo la clase "active" a la página actual */}
                        <ul className="navbar-nav ms-auto">
                            {/* "end" solo en Inicio: así Blogs sigue marcado dentro de /blogs/1 */}
                            {enlaces.map(e => (
                                <li className="nav-item" key={e.ruta}>
                                    <NavLink className="nav-link" to={e.ruta} end={e.ruta === '/'} onClick={cerrarMenu}>
                                        {e.texto}
                                    </NavLink>
                                </li>
                            ))}

                            {/* Sin sesión: ingresar o crear cuenta */}
                            {usuario === null && (
                                <>
                                    <li className="nav-item">
                                        <NavLink className="nav-link" to="/login" onClick={cerrarMenu}>Iniciar sesión</NavLink>
                                    </li>
                                    <li className="nav-item">
                                        <NavLink className="nav-link" to="/registro" onClick={cerrarMenu}>Registrarse</NavLink>
                                    </li>
                                </>
                            )}
                        </ul>

                        {/* Con sesión: nombre, panel (según el rol) y salir */}
                        {usuario !== null && (
                            <div className="d-flex align-items-center gap-2 ms-xl-3 py-2 py-xl-0">

                                <span className="text-white-50 small">
                                    Hola, {primerNombre}
                                </span>

                                {rutaPanel !== "/" && (
                                    <Link className="btn btn-sm btn-panel" to={rutaPanel}>
                                        Mi panel
                                    </Link>
                                )}

                                <button type="button" className="btn btn-sm btn-outline-light" onClick={salir}>
                                    Salir
                                </button>

                            </div>
                        )}

                    </div>

                </div>
            </nav>

        </header>
    )
}

export default Navbar
