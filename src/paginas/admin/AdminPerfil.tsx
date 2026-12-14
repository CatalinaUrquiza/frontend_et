import { useState } from 'react'
import { Link } from 'react-router-dom'
import CampoFormulario from '../../componentes/moleculas/CampoFormulario'
import Alerta from '../../componentes/atomos/Alerta'
import useFormulario from '../../hooks/useFormulario'
import { validarPerfil } from '../../utils/validaciones'
import { cambiarMiClaveApi, cambiarMiNombreApi, mensajeDeError } from '../../utils/api'
import { actualizarSesion, obtenerSesion } from '../../utils/sesion'

function AdminPerfil() {

    // Quién tiene la sesión iniciada
    const activo = obtenerSesion()

    const { valores, campo, enviar, reiniciar } = useFormulario(
        { nombre: activo?.nombre ?? "", claveActual: "", clave: "", confirmarClave: "" },
        validarPerfil
    )

    const [aviso, setAviso] = useState("")
    const [error, setError] = useState("")
    const [guardando, setGuardando] = useState(false)

    if (!activo) {
        return (
            <div>
                <h1>Perfil</h1>
                <p className="text-muted">No hay una sesión activa.</p>
                <Link to="/login" className="btn btn-outline-dark">Iniciar sesión</Link>
            </div>
        )
    }

    const guardar = async () => {
        setAviso("")
        setError("")
        setGuardando(true)

        try {
            // Solo se cambia la contraseña si escribió una nueva. Va primero: si la actual
            // no es correcta, el backend la rechaza y no se guarda nada.
            if (valores.clave !== "") {
                await cambiarMiClaveApi(valores.claveActual, valores.clave)
            }

            const usuario = await cambiarMiNombreApi(valores.nombre.trim())

            // Se actualiza también la sesión, para que el menú muestre el nombre nuevo
            actualizarSesion(usuario)

            reiniciar({ nombre: usuario.nombre, claveActual: "", clave: "", confirmarClave: "" })
            setAviso("Perfil actualizado")
        } catch (fallo) {
            setError(mensajeDeError(fallo))
        } finally {
            setGuardando(false)
        }
    }

    return (
        <div className="row justify-content-center">
            <div className="col-12 col-lg-6">

                <h1 className="mb-4">Mi perfil</h1>

                <div className="card shadow-sm p-4">

                    <form onSubmit={enviar(guardar)} noValidate>

                        <Alerta tipo="success" mensaje={aviso} />
                        <Alerta tipo="danger" mensaje={error} />

                        {/* El correo es el identificador y el rol lo define otro administrador */}
                        <p className="text-muted mb-1">Correo: <strong>{activo.correo}</strong></p>
                        <p className="text-muted">Rol: <strong>{activo.rol}</strong></p>

                        <CampoFormulario etiqueta="Nombre *" tipo="text" autoCompletar="name" {...campo("nombre")} />

                        <hr />
                        <h2 className="h6 mb-3">Cambiar contraseña (opcional)</h2>

                        <CampoFormulario etiqueta="Contraseña actual" tipo="password" autoCompletar="current-password" {...campo("claveActual")} />
                        <CampoFormulario etiqueta="Nueva contraseña" tipo="password" ayuda="Entre 4 y 10 caracteres" autoCompletar="new-password" {...campo("clave")} />
                        <CampoFormulario etiqueta="Repetir nueva contraseña" tipo="password" autoCompletar="new-password" {...campo("confirmarClave")} />

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-dark" disabled={guardando}>
                                {guardando ? "Guardando..." : "Guardar cambios"}
                            </button>
                            <Link to="/admin" className="btn btn-outline-secondary">Cancelar</Link>
                        </div>

                    </form>

                </div>
            </div>
        </div>
    )
}

export default AdminPerfil