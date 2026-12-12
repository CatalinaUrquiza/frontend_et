import { useState } from "react";
import CampoFormulario from "../moleculas/CampoFormulario";
import CampoTexto from "../moleculas/CampoTexto";
import Alerta from "../atomos/Alerta";
import useFormulario from "../../hooks/useFormulario";
import { validarContacto, sugerirCorreos } from "../../utils/validaciones";

function FormularioContacto(){

    const { valores, campo, enviar, reiniciar } = useFormulario(
        { nombre: "", correo: "", mensaje: "" },
        validarContacto
    );

    const [aviso, setAviso] = useState("");

    // Solo se ejecuta si todos los campos son válidos.
    // Por ahora es una simulación: el mensaje se enviará al backend.
    const enviarMensaje = () => {
        setAviso(`¡Gracias, ${valores.nombre.trim()}! Recibimos tu mensaje.`);
        reiniciar();
    };

    return(
        <form onSubmit={enviar(enviarMensaje)} noValidate>

            <Alerta tipo="success" mensaje={aviso} />

            <CampoFormulario
                etiqueta="Nombre completo *"
                tipo="text"
                autoCompletar="name"
                {...campo("nombre")}
            />

            <CampoFormulario
                etiqueta="Correo electrónico *"
                tipo="email"
                placeholder="nombre@gmail.com"
                ayuda="Se aceptan @duoc.cl, @profesor.duoc.cl y @gmail.com"
                autoCompletar="email"
                sugerencias={sugerirCorreos(valores.correo)}
                {...campo("correo")}
            />

            <CampoTexto
                etiqueta="Mensaje *"
                maximo={500}
                placeholder="Cuéntanos qué necesitas"
                {...campo("mensaje")}
            />

            <button type="submit" className="btn btn-primary">
                Enviar Mensaje
            </button>

        </form>
    );
}

export default FormularioContacto;
