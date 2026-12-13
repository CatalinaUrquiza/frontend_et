interface PeticionMensajeContacto {
    nombre: string;
    correo: string;
    comentario: string;
}

interface RespuestaErrorApi {
    status: number;
    errores: Record<string, string>;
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

async function solicitarApi<T>(url: string, opciones: RequestInit = {}): Promise<T> {
    const encabezados = new Headers(opciones.headers);
    encabezados.set("Accept", "application/json");

    if (opciones.body && !encabezados.has("Content-Type")) {
        encabezados.set("Content-Type", "application/json");
    }

    const respuesta = await fetch(url, { ...opciones, headers: encabezados });
    const contenido = await respuesta.text();
    const datos: unknown = contenido
        ? respuesta.headers.get("content-type")?.includes("application/json")
            ? JSON.parse(contenido)
            : contenido
        : undefined;

    if (!respuesta.ok) {
        const cuerpo = esObjeto(datos) ? datos : {};
        const mensaje = typeof cuerpo.mensaje === "string"
            ? cuerpo.mensaje
            : `La solicitud falló (HTTP ${respuesta.status})`;
        const errores = esObjeto(cuerpo.errores)
            ? Object.fromEntries(
                Object.entries(cuerpo.errores)
                    .filter(([, valor]) => typeof valor === "string")
            ) as Record<string, string>
            : {};

        throw new ErrorApi(mensaje, { status: respuesta.status, errores });
    }

    return datos as T;
}

const API_CONTACTO = import.meta.env.VITE_API_CONTACT || "http://localhost:8084";

export function enviarMensajeContacto(mensaje: PeticionMensajeContacto): Promise<void> {
    return solicitarApi<void>(`${API_CONTACTO}/api/v1/mensajes`, {
        method: "POST",
        body: JSON.stringify(mensaje)
    });
}
