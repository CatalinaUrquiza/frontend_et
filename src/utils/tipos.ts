// Tipos compartidos del carrito y la compra

export interface ItemCarrito {
    id: string;
    nombre: string;
    precio: number;            // precio que se cobra (ya con oferta si corresponde)
    precioOriginal?: number;   // precio sin oferta (solo si hay oferta)
    cantidad: number;
    imagen: string;
}

export interface DatosCliente {
    nombre: string;
    apellidos: string;
    correo: string;
    entrega: string;           // 'despacho' o 'retiro' (ver datos/entregas.js)
    calle: string;
    departamento: string;
    region: string;
    comuna: string;
    indicaciones: string;
}

export interface Pedido {
    numero: number;
    codigoOrden: string;
    fecha: string;
    cliente: DatosCliente;
    items: ItemCarrito[];
    subtotal?: number;         // opcionales: los pedidos antiguos no los tienen
    descuento?: number;
    cupon?: string;
    total: number;
    estado: 'exitoso' | 'error';
    motivo: string;            // por qué falló el pago (vacío si salió bien)
}

// Montos del carrito
export interface ResumenCompra {
    subtotal: number;
    cupon: string;             // código ingresado (vacío si no hay)
    motivo: string;            // por qué el cupón no descuenta (vacío si está todo bien)
    descuento: number;
    total: number;
}

export interface Producto {
    id: string;
    nombre: string;
    descripcion?: string;
    precio: number;
    precioOferta?: number | null; // la API devuelve null cuando no hay oferta
    marca: string;
    categoria: string;
    subcategoria: string;
    unidad: string;
    imagen: string;
    stock: number;
    stockCritico?: number;
}

// Filtros de la página de productos (vacío = no se aplica)
export interface Filtros {
    busqueda: string;
    categoria: string;
    marca: string;
    orden: string;
    soloOfertas: boolean;
}

// Noticia del blog
export interface Noticia {
    id: number;
    titulo: string;
    resumen: string;
    imagen: string;
    textoImagen: string;       // describe la imagen para lectores de pantalla
    tituloDetalle: string;
    parrafos: string[];
    pasos?: string[];          // lista numerada
    video?: VideoNoticia;
}

export interface VideoNoticia {
    enlace: string;            // link normal de YouTube (vacío = no se muestra)
    titulo: string;            // describe el video para lectores de pantalla
}

// Integrante del equipo que hizo el sitio
export interface Desarrollador {
    nombre: string;
    rol: string;
    foto: string;              // ruta dentro de public
}

// Tipos de los datos del panel de administración

export interface Usuario {
    correo: string;
    clave: string;
    rol: string;
    nombre?: string;
    run?: string;
    apellidos?: string;
    fechaNacimiento?: string;
    region?: string;
    comuna?: string;
    direccion?: string;
}

// Campos del formulario de registro y de usuarios (todo es texto mientras se escribe)
export interface DatosUsuario {
    run: string;
    nombre: string;
    apellidos: string;
    correo: string;
    clave: string;
    confirmarClave: string;
    fechaNacimiento: string;
    region: string;
    comuna: string;
    direccion: string;
    rol: string;
}

export interface Categoria {
    id: string;
    nombre: string;
}

export interface ItemOrden {
    id: string;
    nombre: string;
    precio: number;
    cantidad: number;
}

export interface Orden {
    numero: number;
    codigoOrden?: string;
    fecha: string;
    correo: string;
    nombre?: string;
    entrega?: string;
    direccion?: string;        // vacía si se retira en tienda
    items: ItemOrden[];
    subtotal?: number;
    descuento?: number;
    cupon?: string;
    total: number;
    estado: string;
}
