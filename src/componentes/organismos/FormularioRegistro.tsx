import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CamposUsuario from "./CamposUsuario";
import Alerta from "../atomos/Alerta";
import useFormulario from "../../hooks/useFormulario";
import { mensajeDeError, registrarClienteApi } from "../../utils/api";
import { validarClaves, validarDatosUsuario } from "../../utils/validaciones";
import type { DatosUsuario } from "../../utils/tipos";

const vacio: DatosUsuario = {
    run: "", nombre: "", apellidos: "", correo: "", clave: "", confirmarClave: "",
    fechaNacimiento: "", region: "", comuna: "", direccion: "", rol: "Cliente"
};

// Reglas del registro: datos personales + contraseñas.
// Que el correo y el RUN no estén repetidos lo revisa el backend al guardar.
function validar(v: DatosUsuario): { [campo: string]: string } {
    return {
        ...validarDatosUsuario(v),
        ...validarClaves(v.clave, v.confirmarClave)
    };
}

function FormularioRegistro(){

    const navigate = useNavigate();

    const formulario = useFormulario<DatosUsuario>(vacio, validar);
    const { valores, enviar } = formulario;

    const [error, setError] = useState("");
    const [guardando, setGuardando] = useState(false);

    const registrar = async () => {
        setError("");
        setGuardando(true);

        try {
            await registrarClienteApi(valores);
            navigate("/login", { state: { mensaje: "¡Cuenta creada con éxito! Ya puedes iniciar sesión." } });
        } catch (fallo) {
            setError(mensajeDeError(fallo));
        } finally {
            setGuardando(false);
        }
    };

    return(
        <form onSubmit={enviar(registrar)} noValidate>

            <CamposUsuario formulario={formulario} />

            <Alerta tipo="danger" mensaje={error} />

            <button type="submit" className="btn btn-primary" disabled={guardando}>
                {guardando ? "Registrando..." : "Registrarme"}
            </button>

        </form>
    );
}

export default FormularioRegistro;
