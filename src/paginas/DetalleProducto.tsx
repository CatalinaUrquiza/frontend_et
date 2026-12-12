import { useParams } from 'react-router-dom'
import BotonVolver from '../componentes/atomos/BotonVolver'
import FichaProducto from '../componentes/organismos/FichaProducto'
import ListaProductos from '../componentes/organismos/ListaProductos'
import NoEncontrada from './NoEncontrada'
import { obtenerProductos } from '../datos/productos'
import { elegirRelacionados } from '../utils/catalogo'
import type { Producto } from '../utils/tipos'

function DetalleProducto() {

    const productos: Producto[] = obtenerProductos()

    // Buscamos el producto que corresponde al ID que viene de la URL
    const { id } = useParams()
    const producto = productos.find(p => p.id === id)

    // Si el ID no existe, mostramos un aviso
    if (!producto) {
        return (
            <NoEncontrada
                titulo="Producto no encontrado"
                mensaje="El producto que buscas no existe o ya no está disponible."
                ruta="/productos"
                textoEnlace="Ver todos los productos"
            />
        )
    }

    const relacionados: Producto[] = elegirRelacionados(producto, productos)

    return (
        <div className="container my-5">

            {/* La key reinicia la cantidad al pasar de un producto a otro */}
            <FichaProducto key={producto.id} producto={producto} />

            <div className="mt-4">
                <BotonVolver />
            </div>

            {relacionados.length > 0 && (
                <section className="mt-5">
                    <h2>Productos relacionados</h2>
                    <ListaProductos productos={relacionados} />
                </section>
            )}

        </div>
    )
}

export default DetalleProducto
