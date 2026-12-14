import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Alerta from '../../componentes/atomos/Alerta'
import CampoSelect from '../../componentes/moleculas/CampoSelect'
import CamposUsuario from '../../componentes/organismos/CamposUsuario'
import useFormulario from '../../hooks/useFormulario'
import useApiData from '../../hooks/useApiData'
import { guardarUsuarioApi, mensajeDeError, obtenerUsuarioApi } from '../../utils/api'
import { roles } from '../../utils/roles'
import { actualizarSesion, obtenerSesion, type UsuarioAutenticadoApi } from '../../utils/sesion'
import { validarClaves, validarDatosUsuario } from '../../utils/validaciones'
import type { DatosUsuario } from '../../utils/tipos'

// Busca los datos y después muestra el formulario, para que parta con los campos llenos
function AdminUsuarioForm() {

    // Si la URL trae un id, estamos editando; si no, creando
    const { id } = useParams()
    const consultar = useCallback(
        () => id ? obtenerUsuarioApi(id) : Promise.resolve(null),
        [id]
    )
    const { datos: usuario, cargando, error } = useApiData<UsuarioAutenticadoApi | null>(consultar, null)

    if (cargando) return <p role="status">Cargando formulario...</p>

    if (id && !usuario) {
        return (
            <div>
                <h1>Usuario no encontrado</h1>
                <Alerta tipo="danger" mensaje={error} />
                <Link to="/admin/usuarios" className="btn btn-outline-dark">Volver</Link>
            </div>
        )
    }

    return <FormularioUsuario existente={usuario} />
}

function FormularioUsuario({ existente }: { existente: UsuarioAutenticadoApi | null }) {

    const navigate = useNavigate()
    const [error, setError] = useState("")
    const [guardando, setGuardando] = useState(false)

    const validar = (v: DatosUsuario) => {
        const errores: { [campo: string]: string } = { ...validarDatosUsuario(v) }

        if (existente) {
            // El correo no se puede cambiar al editar, así que no se valida
            delete errores.correo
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

    const guardar = async () => {
        setError("")
        setGuardando(true)

        try {
            const guardado = await guardarUsuarioApi(valores, existente?.id)

            // Si el administrador se editó a sí mismo, también cambia el nombre que se ve arriba
            if (guardado.id === obtenerSesion()?.id) {
                actualizarSesion({ ...guardado, rol: valores.rol })
            }

            navigate(existente ? `/admin/usuarios/${existente.id}` : '/admin/usuarios')
        } catch (fallo) {
            setError(mensajeDeError(fallo))
        } finally {
            setGuardando(false)
        }
    }

    return (
        <div className="row justify-content-center">
            <div className="col-12 col-lg-8">

                <h1 className="mb-4">{existente ? "Editar usuario" : "Nuevo usuario"}</h1>

                <div className="card shadow-sm p-4">

                    <form onSubmit={enviar(guardar)} noValidate>

                        <CamposUsuario formulario={formulario} editando={existente !== null} />

                        <CampoSelect
                            etiqueta="Tipo de usuario *"
                            opciones={roles}
                            textoInicial="Seleccione un rol"
                            {...campo("rol")}
                        />

                        <Alerta tipo="danger" mensaje={error} />

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-dark" disabled={guardando}>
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
