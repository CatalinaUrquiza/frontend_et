import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Alerta from '../../componentes/atomos/Alerta'
import CampoFormulario from '../../componentes/moleculas/CampoFormulario'
import useFormulario from '../../hooks/useFormulario'
import useApiData from '../../hooks/useApiData'
import { crearCategoriaApi, editarCategoriaApi, mensajeDeError, obtenerCategoriaApi } from '../../utils/api'
import { validarCategoria } from '../../utils/validaciones'
import type { Categoria } from '../../utils/tipos'

// Busca los datos y después muestra el formulario, para que parta con el campo lleno
function AdminCategoriaForm() {

    // Si la URL trae un id, estamos editando; si no, creando
    const { id } = useParams()
    const consultar = useCallback(
        () => id ? obtenerCategoriaApi(id) : Promise.resolve(null),
        [id]
    )
    const { datos: categoria, cargando, error } = useApiData<Categoria | null>(consultar, null)

    if (cargando) return <p role="status">Cargando formulario...</p>

    if (id && !categoria) {
        return (
            <div>
                <h1>Categoría no encontrada</h1>
                <Alerta tipo="danger" mensaje={error} />
                <Link to="/admin/categorias" className="btn btn-outline-dark">Volver</Link>
            </div>
        )
    }

    return <FormularioCategoria existente={categoria} />
}

// El identificador sale del nombre, así que debe quedar al menos una letra o número
function validar(v: { nombre: string }) {
    const errores: { [campo: string]: string } = { ...validarCategoria(v) }
    if (!errores.nombre && !/[a-z0-9]/i.test(v.nombre)) {
        errores.nombre = "El nombre debe tener letras o números"
    }
    return errores
}

function FormularioCategoria({ existente }: { existente: Categoria | null }) {

    const navigate = useNavigate()
    const editando = existente !== null
    const [error, setError] = useState("")
    const [guardando, setGuardando] = useState(false)

    const { valores, campo, enviar } = useFormulario({ nombre: existente?.nombre ?? "" }, validar)

    const guardar = async () => {
        const nombre = valores.nombre.trim()
        setError("")
        setGuardando(true)

        try {
            // Si el nombre está repetido, el backend lo rechaza con un mensaje
            if (editando) await editarCategoriaApi(existente.id, nombre)
            else await crearCategoriaApi(nombre)

            navigate('/admin/categorias')
        } catch (fallo) {
            setError(mensajeDeError(fallo))
        } finally {
            setGuardando(false)
        }
    }

    return (
        <div className="row justify-content-center">
            <div className="col-12 col-lg-6">

                <h1 className="mb-4">{editando ? "Editar categoría" : "Nueva categoría"}</h1>

                <div className="card shadow-sm p-4">

                    <form onSubmit={enviar(guardar)} noValidate>

                        {/* El identificador no se cambia al editar, porque los productos lo usan */}
                        {editando && (
                            <p className="text-muted">Identificador: <strong>{existente.id}</strong></p>
                        )}

                        <CampoFormulario etiqueta="Nombre *" tipo="text" {...campo("nombre")} />

                        <Alerta tipo="danger" mensaje={error} />

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-dark" disabled={guardando}>
                                {editando ? "Guardar cambios" : "Crear categoría"}
                            </button>
                            <Link to="/admin/categorias" className="btn btn-outline-secondary">Cancelar</Link>
                        </div>

                    </form>

                </div>
            </div>
        </div>
    )
}

export default AdminCategoriaForm