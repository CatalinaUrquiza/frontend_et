import { useNavigate } from "react-router-dom";
import CamposUsuario from "./CamposUsuario";
import useFormulario from "../../hooks/useFormulario";
import { buscarUsuario, guardarUsuario } from "../../datos/usuarios";
import { validarClaves, validarDatosUsuario } from "../../utils/validaciones";
import type { DatosUsuario } from "../../utils/tipos";

const vacio: DatosUsuario = {
    run: "", nombre: "", apellidos: "", correo: "", clave: "", confirmarClave: "",
    fechaNacimiento: "", region: "", comuna: "", direccion: "", rol: "Cliente"
};

// Reglas del registro: datos personales + contraseñas + correo no repetido
function validar(v: DatosUsuario) {
    const errores: { [campo: string]: string } = {
        ...validarDatosUsuario(v),
        ...validarClaves(v.clave, v.confirmarClave)
    };

    if (!errores.correo && buscarUsuario(v.correo.trim())) {
        errores.correo = "Ya existe una cuenta con ese correo";
    }

    return errores;
}

function FormularioRegistro(){

    const navigate = useNavigate();

    const formulario = useFormulario<DatosUsuario>(vacio, validar);
    const { valores, enviar } = formulario;

    const registrar = () => {
        guardarUsuario({
            run: valores.run.trim().toUpperCase(),
            nombre: valores.nombre.trim(),
            apellidos: valores.apellidos.trim(),
            correo: valores.correo.trim(),
            clave: valores.clave,
            fechaNacimiento: valores.fechaNacimiento,
            region: valores.region,
            comuna: valores.comuna,
            direccion: valores.direccion.trim(),
            rol: "Cliente"
        });

        navigate("/login", { state: { mensaje: "¡Cuenta creada con éxito! Ya puedes iniciar sesión." } });
    };

    return(
        <form onSubmit={enviar(registrar)} noValidate>

            <CamposUsuario formulario={formulario} />

            <button type="submit" className="btn btn-primary">
                Registrarme
            </button>

        </form>
    );
}

export default FormularioRegistro;
