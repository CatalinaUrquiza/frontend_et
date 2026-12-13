import { Link } from 'react-router-dom'
import Alerta from '../atomos/Alerta'
import { obtenerCategoriasApi } from '../../utils/api'
import useApiData from '../../hooks/useApiData'
import type { Categoria } from '../../utils/tipos'

const enlaces = [
    { texto: 'Productos', ruta: '/productos' },
    { texto: 'Ofertas', ruta: '/ofertas' },
    { texto: 'Quiénes Somos', ruta: '/quienesSomos' },
    { texto: 'Blogs', ruta: '/blogs' },
    { texto: 'Contacto', ruta: '/contacto' }
]

function Footer() {

    const { datos: categorias, error } = useApiData<Categoria[]>(obtenerCategoriasApi, [])

    return (
        <footer className="footer bg-dark text-white mt-5 pt-5 pb-3 d-print-none">
            <div className="container">

                <div className="row g-4">

                    {/* La tienda */}
                    <div className="col-12 col-lg-4">
                        <p className="fw-bold fs-5 mb-2">Ferretería Los Maestros</p>
                        <p className="text-white-50">
                            Negocio familiar con 22 años de trayectoria, atendido por sus dueños.
                        </p>
                        <address className="text-white-50 mb-0">
                            <i className="bi bi-geo-alt me-2"></i>
                            La Serena, Región de Coquimbo
                        </address>
                    </div>

                    {/* Navegación */}
                    <nav className="col-6 col-lg-3" aria-label="Enlaces del pie de página">
                        <p className="fw-bold mb-2">Navegación</p>
                        <ul className="list-unstyled mb-0">
                            {enlaces.map(e => (
                                <li key={e.ruta}><Link to={e.ruta}>{e.texto}</Link></li>
                            ))}
                        </ul>
                    </nav>

                    {/* Categorías: salen de los datos, así se actualizan con el panel admin */}
                    <nav className="col-6 col-lg-5" aria-label="Categorías de productos">
                        <p className="fw-bold mb-2">Categorías</p>
                        <Alerta tipo="danger" mensaje={error} />
                        <ul className="list-unstyled mb-0 footer-categorias">
                            {categorias.map(c => (
                                <li key={c.id}><Link to={`/productos?cat=${c.id}`}>{c.nombre}</Link></li>
                            ))}
                        </ul>
                    </nav>

                </div>

                <hr />

                <p className="text-white-50 small text-center mb-0">
                    © {new Date().getFullYear()} Ferretería Los Maestros
                </p>

            </div>
        </footer>
    )
}

export default Footer
