import { Link, useNavigate, useParams } from 'react-router-dom'
import CampoFormulario from '../../componentes/moleculas/CampoFormulario'
import useFormulario from '../../hooks/useFormulario'
import { validarCategoria } from '../../utils/validaciones'
import { obtenerCategoria, crearCategoria, actualizarCategoria, crearId } from '../../datos/categorias'

function AdminCategoriaForm() {

    const navigate = useNavigate()

    // Si la URL trae un id, estamos editando; si no, creando
    const { id } = useParams()
    const existente = id ? obtenerCategoria(id) : undefined
    const editando = existente !== undefined

    const validar = (v: { nombre: string }) => {
        const errores: { [campo: string]: string } = { ...validarCategoria(v) }

        // Al crear, el identificador sale del nombre y no puede estar repetido
        if (!editando && !errores.nombre) {
            const nuevoId = crearId(v.nombre)
            if (nuevoId === "") errores.nombre = "El nombre debe tener letras o números"
            else if (obtenerCategoria(nuevoId) !== undefined) errores.nombre = "Ya existe una categoría con ese nombre"
        }

        return errores
    }

    const { valores, campo, enviar } = useFormulario({ nombre: (existente?.nombre ?? "") as string }, validar)

    const guardar = () => {
        const nombre = valores.nombre.trim()

        if (editando) {
            actualizarCategoria(existente.id, { nombre })
        } else {
            crearCategoria({ id: crearId(nombre), nombre })
        }

        navigate('/admin/categorias')
    }

    return (
        <div className="row justify-content-center">
            <div className="col-12 col-lg-6">

                <h2 className="mb-4">{editando ? "Editar categoría" : "Nueva categoría"}</h2>

                <div className="card shadow-sm p-4">

                    <form onSubmit={enviar(guardar)} noValidate>

                        {/* El identificador no se cambia al editar, porque los productos lo usan */}
                        {editando && (
                            <p className="text-muted">Identificador: <strong>{existente.id}</strong></p>
                        )}

                        <CampoFormulario etiqueta="Nombre *" tipo="text" {...campo("nombre")} />

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-dark">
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