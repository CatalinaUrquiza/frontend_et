import { useState } from "react";
import CampoFormulario from "../moleculas/CampoFormulario";
import CampoTexto from "../moleculas/CampoTexto";
import Alerta from "../atomos/Alerta";
import useFormulario from "../../hooks/useFormulario";
import { validarContacto, sugerirCorreos } from "../../utils/validaciones";
import { ErrorApi, enviarMensajeContacto } from "../../utils/api";

function FormularioContacto(){

    const { valores, campo, enviar, reiniciar } = useFormulario(
        { nombre: "", correo: "", mensaje: "" },
        validarContacto
    );

    const [aviso, setAviso] = useState("");
    const [errorEnvio, setErrorEnvio] = useState("");
    const [erroresServidor, setErroresServidor] = useState<Record<string, string>>({});
    const [enviando, setEnviando] = useState(false);

    const limpiarErrorServidor = (nombre: string, cambiar: (valor: string) => void) =>
        (valor: string) => {
            cambiar(valor);
            setErroresServidor(anteriores => {
                if (!anteriores[nombre]) return anteriores;
                const nuevos = { ...anteriores };
                delete nuevos[nombre];
                return nuevos;
            });
        };

    const campoNombre = campo("nombre");
    const campoCorreo = campo("correo");
    const campoMensaje = campo("mensaje");

    const enviarMensaje = async () => {
        setAviso("");
        setErrorEnvio("");
        setErroresServidor({});
        setEnviando(true);

        try {
            await enviarMensajeContacto({
                nombre: valores.nombre,
                correo: valores.correo,
                comentario: valores.mensaje
            });
            setAviso(`¡Gracias, ${valores.nombre.trim()}! Recibimos tu mensaje.`);
            reiniciar();
        } catch (error) {
            if (error instanceof ErrorApi) {
                setErrorEnvio(error.message);
                setErroresServidor(error.errores);
            } else {
                setErrorEnvio("No se pudo conectar con el servicio. Verifica que esté iniciado e inténtalo otra vez.");
            }
        } finally {
            setEnviando(false);
        }
    };

    return(
        <form onSubmit={enviar(enviarMensaje)} noValidate>

            <Alerta tipo="success" mensaje={aviso} />
            <Alerta tipo="danger" mensaje={errorEnvio} />

            <CampoFormulario
                etiqueta="Nombre completo *"
                tipo="text"
                autoCompletar="name"
                {...campoNombre}
                error={erroresServidor.nombre ?? campoNombre.error}
                alCambiar={limpiarErrorServidor("nombre", campoNombre.alCambiar)}
            />

            <CampoFormulario
                etiqueta="Correo electrónico *"
                tipo="email"
                placeholder="nombre@gmail.com"
                ayuda="Se aceptan @duoc.cl, @profesor.duoc.cl y @gmail.com"
                autoCompletar="email"
                sugerencias={sugerirCorreos(valores.correo)}
                {...campoCorreo}
                error={erroresServidor.correo ?? campoCorreo.error}
                alCambiar={limpiarErrorServidor("correo", campoCorreo.alCambiar)}
            />

            <CampoTexto
                etiqueta="Mensaje *"
                maximo={500}
                placeholder="Cuéntanos qué necesitas"
                {...campoMensaje}
                error={erroresServidor.comentario ?? campoMensaje.error}
                alCambiar={limpiarErrorServidor("comentario", campoMensaje.alCambiar)}
            />

            <button type="submit" className="btn btn-primary" disabled={enviando}>
                {enviando ? "Enviando..." : "Enviar Mensaje"}
            </button>

        </form>
    );
}

export default FormularioContacto;
