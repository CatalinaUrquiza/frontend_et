import { cerrarSesion, iniciarSesion, obtenerSesion } from "./sesion";
import type { RespuestaAutenticacion } from "./sesion";
import type { Categoria, DatosCliente, ItemCarrito, ItemOrden, Orden, Producto } from "./tipos";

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

export function obtenerProductosApi(): Promise<Producto[]> {
    return solicitarApi<Producto[]>(`${API_CATALOGO}/api/v1/productos`);
}

export function obtenerCategoriasApi(): Promise<Categoria[]> {
    return solicitarApi<Categoria[]>(`${API_CATALOGO}/api/v1/categorias`);
}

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
