// Funciones para buscar, filtrar y elegir productos.
// Todas reciben la lista y devuelven una nueva, sin modificar la original.

export function estaEnOferta(p) {
    return Boolean(p.precioOferta) && p.precioOferta < p.precio
}

// Lo que se cobra: el precio de oferta si existe, si no el normal
export function precioFinal(p) {
    return estaEnOferta(p) ? p.precioOferta : p.precio
}

// Llegó al mínimo definido por el administrador. El nivel crítico es opcional:
// si no se definió, la API lo entrega como null y el producto nunca es crítico.
export function esCritico(p) {
    return typeof p.stockCritico === 'number' && p.stock <= p.stockCritico
}

// "Cañería Ñuñoa" -> "caneria nunoa", para buscar sin importar tildes ni mayúsculas
function normalizar(texto) {
    return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

// Cada palabra buscada debe estar en el nombre, marca, subcategoría o código
function coincide(p, busqueda) {
    const texto = normalizar(`${p.nombre} ${p.marca} ${p.subcategoria} ${p.id}`)
    return normalizar(busqueda).split(/\s+/).every(palabra => texto.includes(palabra))
}

const ordenes = {
    'precio-asc': (a, b) => precioFinal(a) - precioFinal(b),
    'precio-desc': (a, b) => precioFinal(b) - precioFinal(a),
    'nombre': (a, b) => a.nombre.localeCompare(b.nombre, 'es')
}

// filtros = { busqueda, categoria, marca, soloOfertas, orden }. Un filtro vacío no se aplica.
export function filtrarProductos(productos, filtros) {
    const lista = productos.filter(p =>
        coincide(p, filtros.busqueda) &&
        (filtros.categoria === '' || p.categoria === filtros.categoria) &&
        (filtros.marca === '' || p.marca === filtros.marca) &&
        (!filtros.soloOfertas || estaEnOferta(p))
    )

    return ordenes[filtros.orden] ? lista.sort(ordenes[filtros.orden]) : lista
}

// Marcas sin repetir y en orden alfabético
export function obtenerMarcas(productos) {
    const marcas = productos.map(p => p.marca).filter(m => m)
    return [...new Set(marcas)].sort((a, b) => a.localeCompare(b, 'es'))
}

// Destacados del inicio: primero las ofertas y luego un producto de cada
// categoría que falte. Solo productos con stock.
export function elegirDestacados(productos, cantidad = 8) {
    const disponibles = productos.filter(p => p.stock > 0)
    const elegidos = disponibles.filter(estaEnOferta)

    disponibles.forEach(p => {
        if (!elegidos.some(e => e.categoria === p.categoria)) elegidos.push(p)
    })

    return elegidos.slice(0, cantidad)
}

// Relacionados: misma categoría, con los de la misma subcategoría primero
export function elegirRelacionados(producto, productos, cantidad = 4) {
    const otros = productos.filter(p => p.categoria === producto.categoria && p.id !== producto.id)
    const cercanos = otros.filter(p => p.subcategoria === producto.subcategoria)
    const resto = otros.filter(p => p.subcategoria !== producto.subcategoria)

    return [...cercanos, ...resto].slice(0, cantidad)
}
