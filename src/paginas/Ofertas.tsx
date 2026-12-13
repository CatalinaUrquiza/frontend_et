import ListaProductos from '../componentes/organismos/ListaProductos'
import Alerta from '../componentes/atomos/Alerta'
import { obtenerProductosApi } from '../utils/api'
import { estaEnOferta } from '../utils/catalogo'
import useApiData from '../hooks/useApiData'
import type { Producto } from '../utils/tipos'

function Ofertas() {

    const { datos: productos, cargando, error } = useApiData<Producto[]>(obtenerProductosApi, [])
    const enOferta = productos.filter(estaEnOferta)

    return (
        <section className="container mt-4">

            <h1>Ofertas</h1>

            <h2 className="visually-hidden">Productos en oferta</h2>

            {cargando && <p role="status">Cargando ofertas...</p>}
            <Alerta tipo="danger" mensaje={error} />
            {!cargando && !error && <ListaProductos productos={enOferta} />}

        </section>
    )
}

export default Ofertas
