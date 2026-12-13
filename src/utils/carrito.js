// Lógica del carrito de compras. Todo se guarda en localStorage.

import { obtenerProducto, actualizarProducto } from '../datos/productos'
import { proximoNumeroOrden, crearOrden } from '../datos/ordenes'
import { buscarCupon } from '../datos/cupones'

const CLAVE_CARRITO = 'carritoFerreteria'
const CLAVE_CUPON = 'cuponFerreteria'
const CLAVE_PEDIDO = 'ultimoPedidoFerreteria'
const EVENTO = 'carrito-actualizado'

// ---------------------------------------------------------------
// LECTURA / ESCRITURA
// ---------------------------------------------------------------

/** @returns {any[]} */
export function obtenerCarrito() {
    try {
        const guardado = localStorage.getItem(CLAVE_CARRITO)
        return guardado ? JSON.parse(guardado) : []
    } catch {
        return []
    }
}

function guardarCarrito(carrito) {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito))
    // Avisa a otros componentes (por ejemplo, el total que se ve en la Navbar)
    window.dispatchEvent(new Event(EVENTO))
    return carrito
}

// Para que la Navbar se actualice sola. Devuelve la función que cancela la suscripción.
export function suscribirCarrito(callback) {
    window.addEventListener(EVENTO, callback)
    window.addEventListener('storage', callback) // cambios hechos en otra pestaña
    return () => {
        window.removeEventListener(EVENTO, callback)
        window.removeEventListener('storage', callback)
    }
}

// Stock real del producto (lo define el admin). Si no tiene stock definido, no se limita.
function stockDisponible(id) {
    const producto = obtenerProducto(id)
    return producto && typeof producto.stock === 'number' ? producto.stock : Infinity
}

// ---------------------------------------------------------------
// ACCIONES DEL CARRITO
// ---------------------------------------------------------------

// Añade un producto. No deja superar el stock.
// Devuelve { ok, mensaje, carrito } para poder avisarle al usuario.
export function agregarProducto(producto, cantidad = 1) {
    const carrito = obtenerCarrito()
    const existente = carrito.find(p => p.id === producto.id)
    const enCarrito = existente ? existente.cantidad : 0
    const stock = stockDisponible(producto.id)

    if (stock <= 0) {
        return { ok: false, mensaje: 'Este producto no tiene stock disponible.', carrito }
    }

    if (enCarrito + cantidad > stock) {
        return {
            ok: false,
            mensaje: `No hay stock suficiente. Disponible: ${stock}. Ya tienes ${enCarrito} en tu carrito.`,
            carrito
        }
    }

    if (existente) {
        existente.cantidad += cantidad
    } else {
        const enOferta = producto.precioOferta !== undefined && producto.precioOferta < producto.precio
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: enOferta ? producto.precioOferta : producto.precio,
            precioOriginal: enOferta ? producto.precio : undefined,
            cantidad: cantidad,
            imagen: producto.imagen
        })
    }

    guardarCarrito(carrito)
    return { ok: true, mensaje: 'Producto añadido al carrito', carrito }
}

// Botones - y +. Si la cantidad llega a 0 el producto se elimina.
// Al sumar no pasa del stock disponible.
export function cambiarCantidad(id, cambio) {
    const stock = stockDisponible(id)

    const carrito = obtenerCarrito()
        .map(p => {
            const nueva = p.cantidad + cambio
            if (p.id !== id) return p
            if (cambio > 0 && nueva > stock) return p
            return { ...p, cantidad: nueva }
        })
        .filter(p => p.cantidad > 0)

    return guardarCarrito(carrito)
}

// Botón "Eliminar"
export function quitarProducto(id) {
    return guardarCarrito(obtenerCarrito().filter(p => p.id !== id))
}

// Botón "Limpiar" (también olvida el cupón)
export function vaciarCarrito() {
    localStorage.removeItem(CLAVE_CUPON)
    return guardarCarrito([])
}

// ---------------------------------------------------------------
// CUPÓN DE DESCUENTO
// ---------------------------------------------------------------

// Regla de la tienda: no hay descuento sobre descuento. Si algún producto del
// carrito está en oferta, no se puede usar cupón.
// Devuelve el motivo por el que no se puede usar, o '' si se puede.
export function motivoSinCupon(carrito) {
    if (carrito.length === 0) return 'Añade productos antes de usar un cupón.'

    const enOferta = carrito.filter(p => p.precioOriginal)
    if (enOferta.length > 0) {
        return `El cupón no se puede usar junto con productos en oferta: ${enOferta.map(p => p.nombre).join(', ')}.`
    }

    return ''
}

// Botón "Aplicar". Devuelve el mensaje de error, o '' si quedó aplicado.
export function aplicarCupon(codigo, carrito = obtenerCarrito()) {
    if (codigo.trim() === '') return 'Ingresa un cupón.'

    const cupon = buscarCupon(codigo)
    if (!cupon) return 'Este cupón no existe.'

    const motivo = motivoSinCupon(carrito)
    if (motivo !== '') return motivo

    localStorage.setItem(CLAVE_CUPON, cupon.codigo)
    window.dispatchEvent(new Event(EVENTO))
    return ''
}

export function quitarCupon() {
    localStorage.removeItem(CLAVE_CUPON)
    window.dispatchEvent(new Event(EVENTO))
}

// ---------------------------------------------------------------
// CÁLCULOS
// ---------------------------------------------------------------

export function calcularSubtotal(item) {
    return item.precio * item.cantidad
}

// Suma de los productos, sin cupón
export function calcularTotal(carrito = obtenerCarrito()) {
    return carrito.reduce((suma, p) => suma + calcularSubtotal(p), 0)
}

// Lo que realmente se paga. La regla del cupón se revisa cada vez que se calcula:
// si después de aplicarlo se añade un producto en oferta, deja de descontar.
/** @returns {import('./tipos').ResumenCompra} */
export function calcularResumen(carrito = obtenerCarrito()) {
    const subtotal = calcularTotal(carrito)
    const cupon = buscarCupon(localStorage.getItem(CLAVE_CUPON) ?? '')
    const motivo = cupon ? motivoSinCupon(carrito) : ''
    const descuento = cupon && motivo === '' ? Math.round(subtotal * cupon.porcentaje / 100) : 0

    return { subtotal, cupon: cupon?.codigo ?? '', motivo, descuento, total: subtotal - descuento }
}

export function contarUnidades(carrito = obtenerCarrito()) {
    return carrito.reduce((suma, p) => suma + p.cantidad, 0)
}

// ---------------------------------------------------------------
// DATOS DEL CLIENTE
// ---------------------------------------------------------------

// Si hay una sesión iniciada, el formulario de compra parte con sus datos.
export function datosClienteInicial() {
    let usuario = null
    try {
        usuario = JSON.parse(localStorage.getItem('usuarioActivo') || 'null')
    } catch {
        usuario = null
    }

    return {
        nombre: usuario?.nombre ?? '',
        apellidos: usuario?.apellidos ?? '',
        correo: usuario?.correo ?? '',
        entrega: 'despacho',
        calle: usuario?.direccion ?? '',
        departamento: '',
        region: usuario?.region ?? '',
        comuna: usuario?.comuna ?? '',
        indicaciones: ''
    }
}

// Devuelve un objeto con los errores. Si está vacío, el formulario es válido.
/** @returns {{ [campo: string]: string }} */
export function validarCliente(c) {
    const errores = {}
    if (c.nombre.trim() === '') errores.nombre = 'Debe ingresar su nombre'
    if (c.apellidos.trim() === '') errores.apellidos = 'Debe ingresar sus apellidos'
    if (c.correo.trim() === '') errores.correo = 'Debe ingresar su correo'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.correo)) errores.correo = 'El correo no es válido'

    // Largos máximos, los mismos que pide el anexo para los datos del usuario
    const maximos = { nombre: 50, apellidos: 100, correo: 100 }

    // La dirección solo se revisa si hay que despachar
    if (c.entrega === 'despacho') {
        if (c.calle.trim() === '') errores.calle = 'Debe ingresar la calle'
        if (c.region === '') errores.region = 'Debe seleccionar una región'
        if (c.comuna === '') errores.comuna = 'Debe seleccionar una comuna'
        maximos.calle = 300
        maximos.indicaciones = 300
    }

    Object.entries(maximos).forEach(([campo, maximo]) => {
        if (c[campo].length > maximo) errores[campo] = `Máximo ${maximo} caracteres`
    })

    return errores
}

// ---------------------------------------------------------------
// PAGO (simulado: no hay pasarela de pago real)
// ---------------------------------------------------------------

// Intenta pagar lo que hay en el carrito y guarda el resultado en 'ultimoPedidoFerreteria'.
// - Pago correcto: crea la orden (la ve el admin), descuenta el stock y vacía el carrito.
// - Pago con error: el carrito se conserva para poder reintentar.
// "aprobado" es la respuesta del banco. Como no hay uno real, se elige en la pantalla de
// pago. Aunque esté aprobado, la compra falla si no hay stock suficiente.
/**
 * @param {import('./tipos').DatosCliente} cliente
 * @param {boolean} aprobado
 * @returns {import('./tipos').Pedido}
 */
export function procesarPago(cliente, aprobado) {
    const items = obtenerCarrito()
    const { subtotal, descuento, cupon, total } = calcularResumen(items)
    const numero = proximoNumeroOrden()

    /** @type {import('./tipos').Pedido} */
    const pedido = {
        numero: numero,
        codigoOrden: 'ORDER' + numero,
        fecha: new Date().toISOString(),
        cliente: cliente,
        items: items,
        subtotal: subtotal,
        descuento: descuento,
        cupon: descuento > 0 ? cupon : '',
        total: total,
        estado: 'error',
        motivo: ''
    }

    const sinStock = items.find(i => i.cantidad > stockDisponible(i.id))

    if (items.length === 0) {
        pedido.motivo = 'El carrito está vacío.'
    } else if (sinStock) {
        pedido.motivo = `No hay stock suficiente de "${sinStock.nombre}".`
    } else if (!aprobado) {
        pedido.motivo = 'El medio de pago rechazó la transacción.'
    }

    if (pedido.motivo === '') {
        // Si se retira en tienda, la orden no lleva dirección
        const direccion = cliente.entrega === 'retiro' ? '' : [
            cliente.calle,
            cliente.departamento ? `Depto ${cliente.departamento}` : '',
            cliente.comuna,
            cliente.region
        ].filter(texto => texto !== '').join(', ')

        // Esta es la orden que aparece en el panel de administración
        const orden = crearOrden({
            correo: cliente.correo,
            nombre: `${cliente.nombre} ${cliente.apellidos}`,
            entrega: cliente.entrega,
            direccion: direccion,
            items: items.map(i => ({ id: i.id, nombre: i.nombre, precio: i.precio, cantidad: i.cantidad })),
            descuento: pedido.descuento,
            cupon: pedido.cupon
        })

        // Descuenta lo vendido del stock
        items.forEach(i => {
            const producto = obtenerProducto(i.id)
            if (producto && typeof producto.stock === 'number') {
                actualizarProducto(i.id, { stock: Math.max(0, producto.stock - i.cantidad) })
            }
        })

        vaciarCarrito()
        pedido.numero = orden.numero
        pedido.codigoOrden = 'ORDER' + orden.numero
        pedido.estado = 'exitoso'
    }

    localStorage.setItem(CLAVE_PEDIDO, JSON.stringify(pedido))
    return pedido
}

// Último pedido (correcto o con error), para mostrarlo en las pantallas de resultado.
export function obtenerUltimoPedido() {
    try {
        const guardado = localStorage.getItem(CLAVE_PEDIDO)
        return guardado ? JSON.parse(guardado) : null
    } catch {
        return null
    }
}