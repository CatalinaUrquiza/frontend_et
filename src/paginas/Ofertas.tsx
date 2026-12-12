import ListaProductos from '../componentes/organismos/ListaProductos'
import { obtenerProductos } from '../datos/productos'
import { estaEnOferta } from '../utils/catalogo'

function Ofertas() {

    // Solo los productos que tienen precio de oferta
    const enOferta = obtenerProductos().filter(estaEnOferta)

    return (
        <section className="container mt-4">

            <h2>Ofertas</h2>

            <ListaProductos productos={enOferta} />

        </section>
    )
}

export default Ofertas
