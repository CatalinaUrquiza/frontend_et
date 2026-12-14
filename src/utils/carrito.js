// Lógica del carrito de compras. Todo se guarda en localStorage.

import { obtenerProducto } from '../datos/productos'
import { buscarCupon } from '../datos/cupones'

const CLAVE_CARRITO = 'carritoFerreteria'
const CLAVE_CUPON = 'cuponFerreteria'
const CLAVE_PORCENTAJE_CUPON = 'porcentajeCuponFerreteria'
const CLAVE_PEDIDO = 'ultimoPedidoFerreteria'
const EVENTO = 'carrito-actualizado'

// ---------------------------------------------------------------
// LECTURA / ESCRITURA
// ---------------------------------------------------------------

/** @returns {any[]} */
export function obtenerCarrito() {
    try {
        const guardado = localStorage.getItem(CLAVE_CARRITO)
        const carrito = guardado ? JSON.parse(guardado) : []
        let reparado = false
        const normalizado = carrito.map(item => {
            if (typeof item.precio === 'number' && Number.isFinite(item.precio)) return item

            const producto = typeof item.id === 'string' ? obtenerProducto(item.id) : null
            const precio = typeof item.precioOriginal === 'number'
                ? item.precioOriginal
                : producto?.precio

            if (typeof precio !== 'number' || !Number.isFinite(precio)) return item

            reparado = true
            return { ...item, precio, precioOriginal: undefined }
        })

        if (reparado) localStorage.setItem(CLAVE_CARRITO, JSON.stringify(normalizado))
        return normalizado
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
        const enOferta = typeof producto.precioOferta === 'number'
            && producto.precioOferta < producto.precio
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
    localStorage.removeItem(CLAVE_PORCENTAJE_CUPON)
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
export function aplicarCupon(codigo, porcentaje, carrito = obtenerCarrito()) {
    if (codigo.trim() === '') return 'Ingresa un cupón.'
    const motivo = motivoSinCupon(carrito)
    if (motivo !== '') return motivo
    if (!Number.isInteger(porcentaje) || porcentaje < 1 || porcentaje > 100) {
        return 'El servidor devolvió un porcentaje de cupón no válido.'
    }

    localStorage.setItem(CLAVE_CUPON, codigo.trim().toUpperCase())
    localStorage.setItem(CLAVE_PORCENTAJE_CUPON, String(porcentaje))
    window.dispatchEvent(new Event(EVENTO))
    return ''
}

export function quitarCupon() {
    localStorage.removeItem(CLAVE_CUPON)
    localStorage.removeItem(CLAVE_PORCENTAJE_CUPON)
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
    const codigo = localStorage.getItem(CLAVE_CUPON) ?? ''
    const porcentajeGuardado = Number(localStorage.getItem(CLAVE_PORCENTAJE_CUPON))
    const porcentaje = porcentajeGuardado > 0
        ? porcentajeGuardado
        : buscarCupon(codigo)?.porcentaje ?? 0
    const motivo = codigo !== '' && porcentaje > 0 ? motivoSinCupon(carrito) : ''
    const descuento = codigo !== '' && porcentaje > 0 && motivo === ''
        ? Math.round(subtotal * porcentaje / 100)
        : 0

    return { subtotal, cupon: codigo, motivo, descuento, total: subtotal - descuento }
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

/** @param {import('./tipos').Pedido} pedido */
export function guardarUltimoPedido(pedido) {
    localStorage.setItem(CLAVE_PEDIDO, JSON.stringify(pedido))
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