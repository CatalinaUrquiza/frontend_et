// Reglas de validación de los formularios (las define el cliente en el anexo).
// Cada función "validar..." de un formulario recibe sus valores y devuelve un
// objeto con los errores: { campo: 'mensaje' }. Si está vacío, es válido.

const DOMINIOS = ['@duoc.cl', '@profesor.duoc.cl', '@gmail.com']

// Solo se permiten los dominios de la lista (y la cuenta de administración)
export function validarCorreo(correo) {
    if (correo === 'admin@admin.com') return true

    const formatoValido = /^[^\s@]+@[^\s@]+$/.test(correo)
    return formatoValido && DOMINIOS.some(d => correo.toLowerCase().endsWith(d))
}

// Sugerencias para autocompletar: "cata" -> ["cata@duoc.cl", "cata@gmail.com", ...]
export function sugerirCorreos(texto) {
    const usuario = texto.trim().split('@')[0]
    return usuario === '' ? [] : DOMINIOS.map(d => usuario + d)
}

// Valida un RUN chileno sin puntos ni guión, de 7 a 9 caracteres
export function validarRut(rutCompleto) {
    if (!/^[0-9]{6,8}[0-9Kk]$/.test(rutCompleto)) {
        return false
    }

    const rut = rutCompleto.slice(0, -1)
    const dvIngresado = rutCompleto.slice(-1).toUpperCase()

    let suma = 0
    let multiplo = 2

    for (let i = rut.length - 1; i >= 0; i--) {
        suma += parseInt(rut.charAt(i)) * multiplo
        multiplo = multiplo < 7 ? multiplo + 1 : 2
    }

    let dvEsperado = 11 - (suma % 11)
    dvEsperado = dvEsperado === 11 ? 0 : (dvEsperado === 10 ? "K" : dvEsperado)

    return dvEsperado.toString() === dvIngresado
}

// ---------------------------------------------------------------
// REGLAS QUE SE REPITEN (devuelven el mensaje de error, o '' si está bien)
// ---------------------------------------------------------------

function errorTexto(valor, nombreCampo, maximo) {
    if (valor.trim() === '') return `Debe ingresar ${nombreCampo}`
    if (valor.trim().length > maximo) return `Máximo ${maximo} caracteres (lleva ${valor.trim().length})`
    return ''
}

function errorCorreo(valor) {
    const error = errorTexto(valor, 'el correo', 100)
    if (error !== '') return error
    return validarCorreo(valor.trim()) ? '' : 'Solo se permiten correos @duoc.cl, @profesor.duoc.cl o @gmail.com'
}

function errorClave(valor) {
    if (valor === '') return 'Debe ingresar una contraseña'
    if (valor.length < 4 || valor.length > 10) return 'La contraseña debe tener entre 4 y 10 caracteres'
    return ''
}

// Stock y stock crítico: enteros desde 0
function errorEntero(valor) {
    return /^\d+$/.test(valor) ? '' : 'Debe ser un número entero, desde 0'
}

// Quita los campos que quedaron sin error
function soloErrores(errores) {
    return Object.fromEntries(Object.entries(errores).filter(([, mensaje]) => mensaje !== ''))
}

// ---------------------------------------------------------------
// FORMULARIOS DE LA TIENDA
// ---------------------------------------------------------------

export function validarContacto(v) {
    return soloErrores({
        nombre: errorTexto(v.nombre, 'su nombre', 100),
        correo: errorCorreo(v.correo),
        mensaje: errorTexto(v.mensaje, 'un mensaje', 500)
    })
}

export function validarLogin(v) {
    return soloErrores({
        correo: errorCorreo(v.correo),
        clave: errorClave(v.clave)
    })
}

// Datos personales: los comparten el registro y el formulario de usuarios del admin
export function validarDatosUsuario(v) {
    const hoy = new Date().toISOString().slice(0, 10)

    let run = ''
    if (v.run.trim() === '') run = 'Debe ingresar el RUN'
    else if (/[.\-\s]/.test(v.run.trim())) run = 'Escriba el RUN sin puntos, guión ni espacios'
    else if (!validarRut(v.run.trim())) run = 'El RUN no es válido, revise los números y el dígito verificador'

    return soloErrores({
        run,
        nombre: errorTexto(v.nombre, 'el nombre', 50),
        apellidos: errorTexto(v.apellidos, 'los apellidos', 100),
        correo: errorCorreo(v.correo),
        fechaNacimiento: v.fechaNacimiento > hoy ? 'La fecha no puede ser futura' : '',
        region: v.region === '' ? 'Debe seleccionar una región' : '',
        comuna: v.comuna === '' ? 'Debe seleccionar una comuna' : '',
        direccion: errorTexto(v.direccion, 'la dirección', 300)
    })
}

// Contraseña nueva y su confirmación
export function validarClaves(clave, confirmarClave) {
    return soloErrores({
        clave: errorClave(clave),
        confirmarClave: clave !== confirmarClave ? 'Las contraseñas no coinciden' : ''
    })
}

// ---------------------------------------------------------------
// FORMULARIOS DEL PANEL DE ADMINISTRACIÓN
// ---------------------------------------------------------------

export function validarProducto(v) {
    let precio = ''
    if (v.precio === '') precio = 'Debe ingresar el precio'
    else if (!(Number(v.precio) >= 0)) precio = 'El precio no puede ser negativo'

    let precioOferta = ''
    if (v.precioOferta !== '') {
        if (!(Number(v.precioOferta) > 0)) precioOferta = 'La oferta debe ser mayor a 0'
        else if (Number(v.precioOferta) >= Number(v.precio)) precioOferta = 'La oferta debe ser menor al precio normal'
    }

    return soloErrores({
        codigo: v.codigo.trim().length < 3 ? 'El código debe tener al menos 3 caracteres' : '',
        nombre: errorTexto(v.nombre, 'el nombre', 100),
        descripcion: v.descripcion.length > 500 ? `Máximo 500 caracteres (lleva ${v.descripcion.length})` : '',
        precio,
        precioOferta,
        categoria: v.categoria === '' ? 'Debe seleccionar una categoría' : '',
        stock: errorEntero(v.stock),
        stockCritico: v.stockCritico === '' ? '' : errorEntero(v.stockCritico)
    })
}

export function validarCategoria(v) {
    return soloErrores({
        nombre: errorTexto(v.nombre, 'el nombre de la categoría', 100)
    })
}

// La contraseña solo se valida si escribió algo en alguno de los tres campos
export function validarPerfil(v) {
    const cambiaClave = v.claveActual !== '' || v.clave !== '' || v.confirmarClave !== ''

    return {
        ...soloErrores({
            nombre: errorTexto(v.nombre, 'su nombre', 50),
            claveActual: cambiaClave && v.claveActual === '' ? 'Debe ingresar su contraseña actual' : ''
        }),
        ...(cambiaClave ? validarClaves(v.clave, v.confirmarClave) : {})
    }
}
