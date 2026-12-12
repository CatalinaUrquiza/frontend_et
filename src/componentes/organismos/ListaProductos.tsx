import CardProducto from '../moleculas/CardProducto'
import type { Producto } from '../../utils/tipos'

interface ListaProps {
    productos: Producto[];
}

// Grilla de tarjetas: 4 columnas en PC, 2 en tablets y 1 en celulares.
// La usan Inicio, Productos, Ofertas y los relacionados del detalle.
function ListaProductos({ productos }: ListaProps) {

    return (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4">
            {productos.map(p => <CardProducto key={p.id} producto={p} />)}
        </div>
    )
}

export default ListaProductos
