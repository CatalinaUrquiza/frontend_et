import { Link } from 'react-router-dom'
import CardCategoria from '../componentes/moleculas/CardCategoria'
import ListaProductos from '../componentes/organismos/ListaProductos'
import Alerta from '../componentes/atomos/Alerta'
import { obtenerProductosApi } from '../utils/api'
import { elegirDestacados } from '../utils/catalogo'
import useApiData from '../hooks/useApiData'
import type { Producto } from '../utils/tipos'

function Inicio() {

    const { datos: productos, cargando, error } = useApiData<Producto[]>(obtenerProductosApi, [])
    const destacados = elegirDestacados(productos)

    return (
        <>

            {/* Título de la página: no se ve porque el nombre ya está en el menú,
                pero lo usan los buscadores y los lectores de pantalla */}
            <h1 className="visually-hidden">Ferretería Los Maestros, tu ferretería en La Serena</h1>

            {/* CARRUSEL DE IMAGENES */}
            <section className="container my-4 carrusel-contenedor" aria-label="Información destacada">

                <div id="carruselPrincipal" className="carousel slide rounded overflow-hidden" data-bs-ride="carousel">

                    <div className="carousel-indicators">
                        <button type="button" data-bs-target="#carruselPrincipal" data-bs-slide-to="0" className="active" aria-current="true" aria-label="Imagen 1"></button>
                        <button type="button" data-bs-target="#carruselPrincipal" data-bs-slide-to="1" aria-label="Imagen 2"></button>
                        <button type="button" data-bs-target="#carruselPrincipal" data-bs-slide-to="2" aria-label="Imagen 3"></button>
                    </div>

                    <div className="carousel-inner">

                        <div className="carousel-item active">
                            <img src="/img/carrusel/carrusel1.jpg" className="d-block w-100" alt="Envío gratuito a todo Chile" />
                        </div>

                        <div className="carousel-item">
                            <img src="/img/carrusel/carrusel2.jpg" className="d-block w-100" alt="Si eres mayorista o empresa, consulta por precios especiales" />
                        </div>

                        <div className="carousel-item">
                            <img src="/img/carrusel/carrusel3.jpg" className="d-block w-100" alt="Atención personalizada, productos con garantía de 1 año, despachos a todo Chile y distintos métodos de pago" />
                        </div>

                    </div>

                    <button className="carousel-control-prev" type="button" data-bs-target="#carruselPrincipal" data-bs-slide="prev">
                        <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                        <span className="visually-hidden">Anterior</span>
                    </button>

                    <button className="carousel-control-next" type="button" data-bs-target="#carruselPrincipal" data-bs-slide="next">
                        <span className="carousel-control-next-icon" aria-hidden="true"></span>
                        <span className="visually-hidden">Siguiente</span>
                    </button>

                </div>

            </section>

            {/* PRODUCTOS DESTACADOS */}
            <section className="container my-5">

                <div className="text-center mb-4">
                    <h2>Productos destacados</h2>
                    <p className="text-muted">Nuestras ofertas y lo mejor de cada categoría</p>
                </div>

                {cargando && <p role="status">Cargando productos...</p>}
                <Alerta tipo="danger" mensaje={error} />
                {!cargando && !error && <ListaProductos productos={destacados} />}

                <div className="text-center mt-4">
                    <Link to="/productos" className="btn btn-outline-dark">Ver todos los productos</Link>
                </div>

            </section>

            {/* TARJETAS DE CATEGORÍAS */}
            <section className="container mb-5">

                <div className="text-center mb-5">
                    <h2>Explora Nuestras Categorías</h2>
                    <p className="text-muted">Encuentra todo lo que necesitas para tus proyectos</p>
                </div>

                {/* 3 columnas en PC, 2 en tablets, 1 en celulares */}
                <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">

                    <CardCategoria
                        titulo = "Mat. Construcción"
                        imagen = "/img/img-categorias/materiales_construccion.jpg"
                        categoria = "construccion"
                    />

                    <CardCategoria
                        titulo = "Pinturas"
                        imagen = "/img/img-categorias/pinturas.jpg"
                        categoria = "pinturas"
                    />

                    <CardCategoria
                        titulo = "Herramientas"
                        imagen = "/img/img-categorias/herramientas.webp"
                        categoria = "herramientas"
                    />

                    <CardCategoria
                        titulo = "Gasfitería"
                        imagen = "/img/img-categorias/gasfiteria.jpg"
                        categoria = "gasfiteria"
                    />

                    <CardCategoria
                        titulo = "Electricidad"
                        imagen = "/img/img-categorias/electricidad.webp"
                        categoria = "electricidad"
                    />

                    <CardCategoria
                        titulo = "Tornillería"
                        imagen = "/img/img-categorias/tornilleria.webp"
                        categoria = "tornilleria"
                    />

                    <CardCategoria
                        titulo = "Madera"
                        imagen = "/img/img-categorias/madera.jpg"
                        categoria = "madera"
                    />

                    <CardCategoria
                        titulo = "Seguridad"
                        imagen = "/img/img-categorias/seguridad.webp"
                        categoria = "seguridad"
                    />

                    <CardCategoria
                        titulo = "Jardín"
                        imagen = "/img/img-categorias/jardin.webp"
                        categoria = "jardin"
                    />

                </div>
            </section>

        </>
    )
}

export default Inicio