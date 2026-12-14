import { cerrarSesion, iniciarSesion, obtenerSesion } from "./sesion";
import type { RespuestaAutenticacion, UsuarioAutenticadoApi } from "./sesion";
import { rolDesdeBackend, rolHaciaBackend } from "./roles";
import type { Categoria, DatosCliente, DatosUsuario, ItemCarrito, ItemOrden, Orden, Producto } from "./tipos";

interface PeticionMensajeContacto {
    nombre: string;
    correo: string;
    comentario: string;
}

interface RespuestaErrorApi {
    status: number;
    errores: Record<string, string>;
}

interface ItemCompraApi {
    id: string;
    cantidad: number;
}

export interface PeticionCompraApi extends DatosCliente {
    items: ItemCompraApi[];
    cupon: string;
    aprobado: boolean;
}

export interface RespuestaCuponApi {
    valido: boolean;
    codigo: string;
    porcentaje: number;
    motivo: string;
    subtotal: number;
    descuento: number;
    total: number;
}

export interface DetalleBoletaApi extends ItemOrden {
    subtotal: number;
}

export interface BoletaApi extends Orden {
    codigoOrden: string;
    entrega: string;
    direccion: string;
    subtotal: number;
    items: DetalleBoletaApi[];
}

export interface RespuestaPagoApi {
    exitoso: boolean;
    motivo: string;
    boleta: BoletaApi | null;
}

export interface ReporteBoletasApi {
    totalVendido: number;
    cantidadCompras: number;
    promedioPorCompra: number;
    porEstado: Record<string, number>;
    masVendidos: { id: string; nombre: string; unidades: number; ingresos: number }[];
}

export class ErrorApi extends Error {
    status: number;
    errores: Record<string, string>;

    constructor(mensaje: string, detalles: RespuestaErrorApi) {
        super(mensaje);
        this.name = "ErrorApi";
        this.status = detalles.status;
        this.errores = detalles.errores;
    }
}

// Texto para mostrarle al usuario cuando falla una petición. Si el backend indicó
// qué campos están mal, se muestran esos mensajes; si no, el mensaje general.
export function mensajeDeError(fallo: unknown): string {
    if (!(fallo instanceof ErrorApi)) {
        return "No se pudo conectar con el servidor. Verifica que los servicios estén iniciados.";
    }
    const porCampo = Object.values(fallo.errores);
    return porCampo.length > 0 ? porCampo.join(". ") : fallo.message;
}

function esObjeto(valor: unknown): valor is Record<string, unknown> {
    return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function crearErrorApi(status: number, datos: unknown): ErrorApi {
    const cuerpo = esObjeto(datos) ? datos : {};
    const mensaje = typeof cuerpo.mensaje === "string"
        ? cuerpo.mensaje
        : `La solicitud falló (HTTP ${status})`;
    const errores = esObjeto(cuerpo.errores)
        ? Object.fromEntries(
            Object.entries(cuerpo.errores)
                .filter(([, valor]) => typeof valor === "string")
        ) as Record<string, string>
        : {};

    return new ErrorApi(mensaje, { status, errores });
}

async function leerRespuesta<T>(respuesta: Response): Promise<T> {
    const contenido = await respuesta.text();
    const datos: unknown = contenido
        ? respuesta.headers.get("content-type")?.includes("application/json")
            ? JSON.parse(contenido)
            : contenido
        : undefined;

    if (!respuesta.ok) throw crearErrorApi(respuesta.status, datos);
    return datos as T;
}

async function enviarPeticion(
    url: string,
    opciones: RequestInit,
    token?: string
): Promise<Response> {
    const encabezados = new Headers(opciones.headers);
    encabezados.set("Accept", "application/json");

    if (opciones.body && !encabezados.has("Content-Type")) {
        encabezados.set("Content-Type", "application/json");
    }
    if (token) encabezados.set("Authorization", `Bearer ${token}`);

    return fetch(url, { ...opciones, headers: encabezados });
}

const API_AUTH = import.meta.env.VITE_API_AUTH || "http://localhost:8081";
const API_CATALOGO = import.meta.env.VITE_API_CATALOG || "http://localhost:8082";
const API_CONTACTO = import.meta.env.VITE_API_CONTACT || "http://localhost:8084";
const API_ORDENES = import.meta.env.VITE_API_ORDER || "http://localhost:8083";

async function renovarSesion(): Promise<void> {
    const sesion = obtenerSesion();
    if (!sesion?.refresco) {
        cerrarSesion();
        throw new ErrorApi("La sesión venció. Inicia sesión nuevamente.", {
            status: 401,
            errores: {}
        });
    }

    const respuesta = await enviarPeticion(
        `${API_AUTH}/api/v1/auth/refrescar`,
        {
            method: "POST",
            body: JSON.stringify({ refresco: sesion.refresco })
        }
    );

    try {
        iniciarSesion(await leerRespuesta<RespuestaAutenticacion>(respuesta));
    } catch (error) {
        if (error instanceof ErrorApi && (error.status === 401 || error.status === 403)) {
            cerrarSesion();
        }
        throw error;
    }
}

async function solicitarApi<T>(
    url: string,
    opciones: RequestInit = {},
    autenticada = true
): Promise<T> {
    const sesion = autenticada ? obtenerSesion() : null;
    let respuesta = await enviarPeticion(url, opciones, sesion?.token);

    if (autenticada && sesion?.token && respuesta.status === 401) {
        await renovarSesion();
        respuesta = await enviarPeticion(url, opciones, obtenerSesion()?.token);
    }

    return leerRespuesta<T>(respuesta);
}

export function autenticarUsuario(correo: string, clave: string): Promise<RespuestaAutenticacion> {
    return solicitarApi<RespuestaAutenticacion>(
        `${API_AUTH}/api/v1/auth/login`,
        {
            method: "POST",
            body: JSON.stringify({ correo, clave })
        },
        false
    );
}

// ---------- Usuarios ----------

// Datos personales como los recibe el backend. La fecha es opcional: vacía se envía como null.
function datosPersonales(v: DatosUsuario) {
    return {
        run: v.run.trim().toUpperCase(),
        nombre: v.nombre.trim(),
        apellidos: v.apellidos.trim(),
        correo: v.correo.trim(),
        fechaNacimiento: v.fechaNacimiento || null,
        region: v.region,
        comuna: v.comuna,
        direccion: v.direccion.trim()
    };
}

// El backend llama distinto a los roles (ADMIN en vez de Administrador)
function conRolTraducido(usuario: UsuarioAutenticadoApi): UsuarioAutenticadoApi {
    return { ...usuario, rol: rolDesdeBackend(usuario.rol) };
}

// Registro desde la tienda: el backend siempre lo crea como cliente
export function registrarClienteApi(valores: DatosUsuario): Promise<RespuestaAutenticacion> {
    return solicitarApi<RespuestaAutenticacion>(
        `${API_AUTH}/api/v1/auth/registro`,
        {
            method: "POST",
            body: JSON.stringify({ ...datosPersonales(valores), clave: valores.clave })
        },
        false
    );
}

export async function obtenerUsuariosApi(): Promise<UsuarioAutenticadoApi[]> {
    const usuarios = await solicitarApi<UsuarioAutenticadoApi[]>(`${API_AUTH}/api/v1/usuarios`);
    return usuarios.map(conRolTraducido);
}

export async function obtenerUsuarioApi(id: string): Promise<UsuarioAutenticadoApi> {
    return conRolTraducido(
        await solicitarApi<UsuarioAutenticadoApi>(`${API_AUTH}/api/v1/usuarios/${encodeURIComponent(id)}`)
    );
}

export function contarUsuariosApi(): Promise<number> {
    return solicitarApi<number>(`${API_AUTH}/api/v1/usuarios/total`);
}

// Crea un usuario, o lo edita si se indica su id.
// Al editar, la clave vacía se envía como null y el backend conserva la actual.
export function guardarUsuarioApi(valores: DatosUsuario, id?: number): Promise<UsuarioAutenticadoApi> {
    const direccion = `${API_AUTH}/api/v1/usuarios`;
    return solicitarApi<UsuarioAutenticadoApi>(id === undefined ? direccion : `${direccion}/${id}`, {
        method: id === undefined ? "POST" : "PUT",
        body: JSON.stringify({
            ...datosPersonales(valores),
            clave: valores.clave || null,
            rol: rolHaciaBackend(valores.rol)
        })
    });
}

export function eliminarUsuarioApi(id: number): Promise<void> {
    return solicitarApi<void>(`${API_AUTH}/api/v1/usuarios/${id}`, { method: "DELETE" });
}

// ---------- Perfil propio: el backend sabe de quién es por el token ----------

// El backend pide todos los datos personales, así que los que no cambian se envían iguales
export async function cambiarMiNombreApi(nombre: string): Promise<UsuarioAutenticadoApi> {
    const actual = await solicitarApi<UsuarioAutenticadoApi>(`${API_AUTH}/api/v1/auth/yo`);
    const guardado = await solicitarApi<UsuarioAutenticadoApi>(`${API_AUTH}/api/v1/auth/yo`, {
        method: "PUT",
        body: JSON.stringify({
            nombre,
            apellidos: actual.apellidos,
            fechaNacimiento: actual.fechaNacimiento,
            region: actual.region,
            comuna: actual.comuna,
            direccion: actual.direccion
        })
    });
    return conRolTraducido(guardado);
}

export function cambiarMiClaveApi(claveActual: string, claveNueva: string): Promise<void> {
    return solicitarApi<void>(`${API_AUTH}/api/v1/auth/yo/clave`, {
        method: "PUT",
        body: JSON.stringify({ claveActual, claveNueva })
    });
}

// ---------- Productos y categorías ----------

export function obtenerProductosApi(): Promise<Producto[]> {
    return solicitarApi<Producto[]>(`${API_CATALOGO}/api/v1/productos`);
}

export function obtenerProductoApi(id: string): Promise<Producto> {
    return solicitarApi<Producto>(`${API_CATALOGO}/api/v1/productos/${encodeURIComponent(id)}`);
}

export function crearProductoApi(producto: Producto): Promise<Producto> {
    return solicitarApi<Producto>(`${API_CATALOGO}/api/v1/productos`, {
        method: "POST",
        body: JSON.stringify(producto)
    });
}

export function editarProductoApi(producto: Producto): Promise<Producto> {
    return solicitarApi<Producto>(
        `${API_CATALOGO}/api/v1/productos/${encodeURIComponent(producto.id)}`,
        { method: "PUT", body: JSON.stringify(producto) }
    );
}

export function eliminarProductoApi(id: string): Promise<void> {
    return solicitarApi<void>(
        `${API_CATALOGO}/api/v1/productos/${encodeURIComponent(id)}`,
        { method: "DELETE" }
    );
}

export function obtenerCategoriasApi(): Promise<Categoria[]> {
    return solicitarApi<Categoria[]>(`${API_CATALOGO}/api/v1/categorias`);
}

export function obtenerCategoriaApi(id: string): Promise<Categoria> {
    return solicitarApi<Categoria>(`${API_CATALOGO}/api/v1/categorias/${encodeURIComponent(id)}`);
}

// Al crear no se envía el identificador: el backend lo arma con el nombre
export function crearCategoriaApi(nombre: string): Promise<Categoria> {
    return solicitarApi<Categoria>(`${API_CATALOGO}/api/v1/categorias`, {
        method: "POST",
        body: JSON.stringify({ nombre })
    });
}

export function editarCategoriaApi(id: string, nombre: string): Promise<Categoria> {
    return solicitarApi<Categoria>(`${API_CATALOGO}/api/v1/categorias/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: JSON.stringify({ nombre })
    });
}

export function eliminarCategoriaApi(id: string): Promise<void> {
    return solicitarApi<void>(
        `${API_CATALOGO}/api/v1/categorias/${encodeURIComponent(id)}`,
        { method: "DELETE" }
    );
}

// ---------- Compras y boletas ----------

export function revisarCuponApi(codigo: string, items: ItemCarrito[]): Promise<RespuestaCuponApi> {
    return solicitarApi<RespuestaCuponApi>(`${API_ORDENES}/api/v1/compras/cupon`, {
        method: "POST",
        body: JSON.stringify({
            codigo,
            items: items.map(({ id, cantidad }) => ({ id, cantidad }))
        })
    });
}

export function pagarCompraApi(peticion: PeticionCompraApi): Promise<RespuestaPagoApi> {
    return solicitarApi<RespuestaPagoApi>(`${API_ORDENES}/api/v1/compras`, {
        method: "POST",
        body: JSON.stringify(peticion)
    });
}

export function obtenerBoletasApi(): Promise<BoletaApi[]> {
    return solicitarApi<BoletaApi[]>(`${API_ORDENES}/api/v1/boletas`);
}

export function obtenerBoletaApi(numero: number): Promise<BoletaApi> {
    return solicitarApi<BoletaApi>(`${API_ORDENES}/api/v1/boletas/${numero}`);
}

export function obtenerBoletasClienteApi(correo: string): Promise<BoletaApi[]> {
    return solicitarApi<BoletaApi[]>(
        `${API_ORDENES}/api/v1/boletas/cliente/${encodeURIComponent(correo)}`
    );
}

export function cambiarEstadoBoletaApi(numero: number, estado: string): Promise<BoletaApi> {
    return solicitarApi<BoletaApi>(`${API_ORDENES}/api/v1/boletas/${numero}/estado`, {
        method: "PATCH",
        body: JSON.stringify({ estado })
    });
}

export function obtenerReporteBoletasApi(): Promise<ReporteBoletasApi> {
    return solicitarApi<ReporteBoletasApi>(`${API_ORDENES}/api/v1/boletas/reportes`);
}

export function enviarMensajeContacto(mensaje: PeticionMensajeContacto): Promise<void> {
    return solicitarApi<void>(`${API_CONTACTO}/api/v1/mensajes`, {
        method: "POST",
        body: JSON.stringify(mensaje)
    });
}
