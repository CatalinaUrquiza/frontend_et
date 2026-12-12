import { Link, useNavigate, useParams } from 'react-router-dom'
import CampoSelect from '../../componentes/moleculas/CampoSelect'
import CamposUsuario from '../../componentes/organismos/CamposUsuario'
import useFormulario from '../../hooks/useFormulario'
import { buscarUsuario, guardarUsuario, actualizarUsuario, esDePrueba, roles } from '../../datos/usuarios'
import { validarClaves, validarDatosUsuario } from '../../utils/validaciones'
import type { DatosUsuario, Usuario } from '../../utils/tipos'

function AdminUsuarioForm() {

    const navigate = useNavigate()

    // Si la URL trae un correo, estamos editando; si no, creando
    const { correo: correoUrl } = useParams()
    const existente: Usuario | undefined = correoUrl ? buscarUsuario(correoUrl) : undefined

    const validar = (v: DatosUsuario) => {
        const errores: { [campo: string]: string } = { ...validarDatosUsuario(v) }

        if (existente) {
            // El correo no se puede cambiar al editar, así que no se valida
            delete errores.correo
        } else if (!errores.correo && buscarUsuario(v.correo.trim())) {
            errores.correo = "Ya existe un usuario con ese correo"
        }

        // Al editar, dejar la contraseña vacía significa mantener la anterior
        if (!existente || v.clave !== "" || v.confirmarClave !== "") {
            Object.assign(errores, validarClaves(v.clave, v.confirmarClave))
        }

        if (v.rol === "") errores.rol = "Debe seleccionar un rol"

        return errores
    }

    const formulario = useFormulario<DatosUsuario>({
        run: existente?.run ?? "",
        nombre: existente?.nombre ?? "",
        apellidos: existente?.apellidos ?? "",
        correo: existente?.correo ?? "",
        clave: "",
        confirmarClave: "",
        fechaNacimiento: existente?.fechaNacimiento ?? "",
        region: existente?.region ?? "",
        comuna: existente?.comuna ?? "",
        direccion: existente?.direccion ?? "",
        rol: existente?.rol ?? ""
    }, validar)

    const { valores, campo, enviar } = formulario

    // Los usuarios de prueba no se pueden editar
    if (existente && esDePrueba(existente.correo)) {
        return (
            <div>
                <h2>Usuario de prueba</h2>
                <p className="text-muted">Este usuario viene predefinido y no se puede editar.</p>
                <Link to="/admin/usuarios" className="btn btn-outline-dark">Volver</Link>
            </div>
        )
    }

    const guardar = () => {
        const datos = {
            run: valores.run.trim().toUpperCase(),
            nombre: valores.nombre.trim(),
            apellidos: valores.apellidos.trim(),
            fechaNacimiento: valores.fechaNacimiento,
            region: valores.region,
            comuna: valores.comuna,
            direccion: valores.direccion.trim(),
            rol: valores.rol,
            // La contraseña solo se incluye si escribió una
            ...(valores.clave !== "" ? { clave: valores.clave } : {})
        }

        if (existente) {
            actualizarUsuario(existente.correo, datos)
            navigate(`/admin/usuarios/${encodeURIComponent(existente.correo)}`)
        } else {
            guardarUsuario({ correo: valores.correo.trim(), ...datos })
            navigate('/admin/usuarios')
        }
    }

    return (
        <div className="row justify-content-center">
            <div className="col-12 col-lg-8">

                <h2 className="mb-4">{existente ? "Editar usuario" : "Nuevo usuario"}</h2>

                <div className="card shadow-sm p-4">

                    <form onSubmit={enviar(guardar)} noValidate>

                        <CamposUsuario formulario={formulario} editando={existente !== undefined} />

                        <CampoSelect
                            etiqueta="Tipo de usuario *"
                            opciones={roles}
                            textoInicial="Seleccione un rol"
                            {...campo("rol")}
                        />

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-dark">
                                {existente ? "Guardar cambios" : "Crear usuario"}
                            </button>
                            <Link to="/admin/usuarios" className="btn btn-outline-secondary">Cancelar</Link>
                        </div>

                    </form>

                </div>
            </div>
        </div>
    )
}

export default AdminUsuarioForm
