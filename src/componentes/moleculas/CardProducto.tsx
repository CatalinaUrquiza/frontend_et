import { Link } from 'react-router-dom'
import Boton from '../atomos/Boton'
import BotonAgregar from '../atomos/BotonAgregar'
import { agregarProducto } from '../../utils/carrito'
import { mostrarAviso } from '../../utils/avisos'
import { estaEnOferta } from '../../utils/catalogo'
import type { Producto } from '../../utils/tipos'

interface CardProps {
    producto: Producto;
}

function CardProducto({ producto }: CardProps) {

    const { id, nombre, precio, precioOferta, imagen, stock } = producto

    // Porcentaje de descuento (solo si hay oferta)
    const enOferta = estaEnOferta(producto)
    const descuento = enOferta ? Math.round((1 - precioOferta! / precio) * 100) : 0

    // Añade una unidad y avisa el resultado (puede fallar por falta de stock)
    const agregar = () => {
        const resultado = agregarProducto(producto)
        mostrarAviso(resultado.ok ? `${nombre}: añadido al carrito` : resultado.mensaje, resultado.ok)
    }

    return (
        <div className="col">

            <article className="card h-100 text-center position-relative">

                {/* Insignia de descuento, solo si está en oferta */}
                {enOferta && (
                    <span className="badge bg-danger position-absolute top-0 start-0 m-2 fs-6">
                        -{descuento}%
                    </span>
                )}

                <img
                    src={imagen}
                    className="card-img-top p-2 img-card-producto"
                    alt={nombre}
                    loading="lazy"
                />

                <div className="card-body d-flex flex-column">

                    {/* stretched-link hace que toda la tarjeta lleve al detalle */}
                    <h3 className="card-title h5 titulo-card-producto">
                        <Link to={`/producto/${id}`} className="stretched-link text-reset text-decoration-none">
                            {nombre}
                        </Link>
                    </h3>

                    {enOferta ? (
                        <>
                            <p className="card-text mb-1">
                                <span className="text-muted text-decoration-line-through">
                                    ${precio.toLocaleString('es-CL')}
                                </span>
                            </p>
                            <p className="card-text fw-bold fs-5 text-danger">
                                ${precioOferta!.toLocaleString('es-CL')}
                            </p>
                        </>
                    ) : (
                        <p className="card-text fs-5">
                            {precio === 0 ? "Gratis" : `$${precio.toLocaleString('es-CL')}`}
                        </p>
                    )}

                    {/* mt-auto empuja los botones hacia abajo para que queden alineados.
                        z-2 los deja por encima del enlace que cubre la tarjeta. */}
                    <div className="mt-auto d-flex flex-wrap justify-content-center gap-2 position-relative z-2">
                        <Boton id={id} />
                        <BotonAgregar alClick={agregar} sinStock={stock <= 0} />
                    </div>

                </div>

            </article>

        </div>
    )
}

export default CardProducto
