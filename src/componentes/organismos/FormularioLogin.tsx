import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CampoFormulario from "../moleculas/CampoFormulario";
import Alerta from "../atomos/Alerta";
import useFormulario from "../../hooks/useFormulario";
import { obtenerUsuarios } from "../../datos/usuarios";
import { iniciarSesion, rutaInicio } from "../../utils/sesion";
import { validarLogin, sugerirCorreos } from "../../utils/validaciones";

function FormularioLogin(){

    const navigate = useNavigate();

    // Mensaje que deja el registro al crear una cuenta
    const { state } = useLocation();

    const { valores, campo, enviar } = useFormulario(
        { correo: "", clave: "" },
        validarLogin
    );

    const [errorIngreso, setErrorIngreso] = useState("");

    const ingresar = () => {

        // Busca al usuario en la base de datos (prueba + registrados)
        const usuario = obtenerUsuarios().find(
            u => u.correo === valores.correo.trim() && u.clave === valores.clave
        );

        if (!usuario) {
            setErrorIngreso("Correo o contraseña incorrectos");
            return;
        }

        // Guarda quién inició sesión
        iniciarSesion(usuario);

        // Administrador y vendedor van a su panel; el cliente, a la tienda
        navigate(rutaInicio(usuario.rol));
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

            <button type="submit" className="btn btn-primary">
                Ingresar
            </button>

        </form>
    );
}

export default FormularioLogin;
