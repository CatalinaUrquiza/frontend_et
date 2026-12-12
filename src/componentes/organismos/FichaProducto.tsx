import { useState } from 'react'
import BotonAgregar from '../atomos/BotonAgregar'
import { agregarProducto } from '../../utils/carrito'
import { mostrarAviso } from '../../utils/avisos'
import { estaEnOferta, precioFinal } from '../../utils/catalogo'
import type { Producto } from '../../utils/tipos'

interface FichaProps {
    producto: Producto;
}

// Imagen, precio, descripción y especificaciones, con la opción de añadir al carrito
function FichaProducto({ producto }: FichaProps) {

    // Cantidad que el usuario quiere agregar
    const [cantidad, setCantidad] = useState(1)

    const precio = precioFinal(producto)

    // Guarda el producto en el carrito (respeta el stock disponible)
    const agregarAlCarrito = () => {
        const resultado = agregarProducto(producto, cantidad)
        mostrarAviso(resultado.mensaje, resultado.ok)
    }

    return (
        <article className="bg-white p-4 p-md-5 rounded shadow-sm">

            <div className="row align-items-center">

                {/* Imagen a la izquierda */}
                <div className="col-md-6 text-center mb-4 mb-md-0">
                    <img
                        src={producto.imagen}
                        alt={producto.nombre}
                        className="img-detalle-producto"
                    />
                </div>

                {/* Información a la derecha */}
                <div className="col-md-6">

                    <p className="text-muted mb-1">Código: {producto.id}</p>

                    <h1 className="detalle-titulo">{producto.nombre}</h1>

                    {/* Si hay oferta, muestra el precio anterior tachado */}
                    {estaEnOferta(producto) && (
                        <p className="text-muted text-decoration-line-through mb-0">
                            ${producto.precio.toLocaleString('es-CL')}
                        </p>
                    )}
                    <p className="precio-detalle">
                        {precio === 0 ? "Gratis" : `$${precio.toLocaleString('es-CL')}`}
                    </p>

                    {producto.descripcion && <p>{producto.descripcion}</p>}

                    <hr />

                    <h2 className="h5 titulo-seccion titulo-especificaciones">Especificaciones Técnicas:</h2>
                    <ul>
                        <li>Marca: {producto.marca}</li>
                        <li>Subcategoría: {producto.subcategoria}</li>
                        <li>Unidad de venta: {producto.unidad}</li>
                        <li>Stock disponible: {producto.stock}</li>
                    </ul>

                    {/* Cantidad */}
                    <div className="d-flex align-items-center gap-3 my-4">
                        <label htmlFor="cantidad" className="fw-bold">Cantidad</label>
                        <input
                            type="number"
                            id="cantidad"
                            className="form-control ancho-cantidad-detalle"
                            min="1"
                            value={cantidad}
                            onChange={(e) => setCantidad(Math.max(1, Math.floor(Number(e.target.value))))}
                        />
                    </div>

                    <BotonAgregar alClick={agregarAlCarrito} sinStock={producto.stock <= 0} grande />

                </div>

            </div>

        </article>
    )
}

export default FichaProducto
