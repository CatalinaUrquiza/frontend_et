const CLAVE = 'ordenesFerreteria'

// Estados posibles de una orden
export const estadosOrden = ['Pendiente', 'Enviada', 'Entregada', 'Cancelada']

export function obtenerOrdenes() {
    const guardado = localStorage.getItem(CLAVE)
    return guardado ? JSON.parse(guardado) : []
}

export function obtenerOrden(numero) {
    return obtenerOrdenes().find(o => o.numero === numero)
}

function sumarItems(items) {
    return items.reduce((suma, i) => suma + i.precio * i.cantidad, 0)
}

// Lo que se pagó por un producto de la orden, con el descuento del cupón repartido
// en proporción. Así los reportes por producto y categoría suman lo realmente vendido.
export function ingresoItem(orden, item) {
    const subtotal = sumarItems(orden.items)
    const bruto = item.precio * item.cantidad
    return subtotal === 0 ? 0 : Math.round(bruto * orden.total / subtotal)
}

// Número que tendrá la próxima orden (empieza en 1001)
export function proximoNumeroOrden() {
    const ordenes = obtenerOrdenes()
    return ordenes.length > 0 ? Math.max(...ordenes.map(o => o.numero)) + 1 : 1001
}

// Se llama al finalizar la compra
// datos = { correo, nombre, entrega, direccion, items: [{ id, nombre, precio, cantidad }], descuento, cupon }
export function crearOrden(datos) {
    const ordenes = obtenerOrdenes()
    const numero = proximoNumeroOrden()

    const subtotal = sumarItems(datos.items)
    const descuento = datos.descuento || 0

    const orden = {
        numero,
        fecha: new Date().toISOString(),
        correo: datos.correo,
        nombre: datos.nombre,
        entrega: datos.entrega || 'despacho',
        direccion: datos.direccion || '',
        items: datos.items,
        descuento,
        cupon: datos.cupon || '',
        total: subtotal - descuento,
        estado: 'Pendiente'
    }

    ordenes.push(orden)
    localStorage.setItem(CLAVE, JSON.stringify(ordenes))
    return orden
}

export function cambiarEstadoOrden(numero, estado) {
    const ordenes = obtenerOrdenes()
    const orden = ordenes.find(o => o.numero === numero)
    if (orden) {
        orden.estado = estado
        localStorage.setItem(CLAVE, JSON.stringify(ordenes))
    }
}