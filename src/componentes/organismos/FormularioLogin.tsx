import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CampoFormulario from "../moleculas/CampoFormulario";
import Alerta from "../atomos/Alerta";
import useFormulario from "../../hooks/useFormulario";
import { iniciarSesion, rutaInicio } from "../../utils/sesion";
import { validarLogin, sugerirCorreos } from "../../utils/validaciones";
import { autenticarUsuario, ErrorApi } from "../../utils/api";

function FormularioLogin(){

    const navigate = useNavigate();

    // Mensaje que deja el registro al crear una cuenta
    const { state } = useLocation();

    const { valores, campo, enviar } = useFormulario(
        { correo: "", clave: "" },
        validarLogin
    );

    const [errorIngreso, setErrorIngreso] = useState("");
    const [ingresando, setIngresando] = useState(false);

    const ingresar = async () => {
        setErrorIngreso("");
        setIngresando(true);

        try {
            const respuesta = await autenticarUsuario(valores.correo.trim(), valores.clave);
            const usuario = iniciarSesion(respuesta);
            navigate(rutaInicio(usuario.rol));
        } catch (error) {
            if (error instanceof ErrorApi) {
                setErrorIngreso(error.message);
            } else {
                setErrorIngreso("No se pudo iniciar sesión. Verifica que el servicio esté disponible.");
            }
        } finally {
            setIngresando(false);
        }
    };

    return(
        <form onSubmit={enviar(ingresar)} noValidate>

            <Alerta tipo="success" mensaje={errorIngreso === "" ? state?.mensaje ?? "" : ""} />
            <Alerta tipo="danger" mensaje={errorIngreso} />

            <CampoFormulario
                etiqueta="Correo electrónico"
                tipo="email"
                placeholder="nombre@gmail.com"
                autoCompletar="username"
                sugerencias={sugerirCorreos(valores.correo)}
                {...campo("correo")}
            />

            <CampoFormulario
                etiqueta="Contraseña"
                tipo="password"
                autoCompletar="current-password"
                {...campo("clave")}
            />

            <button type="submit" className="btn btn-primary" disabled={ingresando}>
                {ingresando ? "Ingresando..." : "Ingresar"}
            </button>

        </form>
    );
}

export default FormularioLogin;
