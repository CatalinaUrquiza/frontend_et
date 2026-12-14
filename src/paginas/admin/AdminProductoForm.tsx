import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import CampoFormulario from '../../componentes/moleculas/CampoFormulario'
import CampoSelect from '../../componentes/moleculas/CampoSelect'
import CampoTexto from '../../componentes/moleculas/CampoTexto'
import Alerta from '../../componentes/atomos/Alerta'
import useFormulario from '../../hooks/useFormulario'
import useApiData from '../../hooks/useApiData'
import { crearProductoApi, editarProductoApi, mensajeDeError, obtenerCategoriasApi, obtenerProductoApi } from '../../utils/api'
import { validarProducto } from '../../utils/validaciones'
import type { Categoria, Producto } from '../../utils/tipos'

// Se usa cuando el producto no tiene imagen (es un campo opcional)
const IMAGEN_POR_DEFECTO = "/img/Logo.png"

// Todos los campos son texto mientras se escriben; se convierten al guardar
interface ValoresProducto {
    codigo: string
    nombre: string
    descripcion: string
    precio: string
    precioOferta: string
    marca: string
    categoria: string
    subcategoria: string
    unidad: string
    imagen: string
    stock: string
    stockCritico: string
}

interface DatosFormulario {
    categorias: Categoria[]
    producto: Producto | null
}

// Busca los datos y después muestra el formulario, para que parta con los campos llenos
function AdminProductoForm() {

    // Si la URL trae un id, estamos editando; si no, creando
    const { id } = useParams()
    const consultar = useCallback(async (): Promise<DatosFormulario> => {
        const [categorias, producto] = await Promise.all([
            obtenerCategoriasApi(),
            id ? obtenerProductoApi(id) : null
        ])
        return { categorias, producto }
    }, [id])
    const { datos, cargando, error } = useApiData<DatosFormulario | null>(consultar, null)

    if (cargando) return <p role="status">Cargando formulario...</p>

    if (!datos) {
        return (
            <div>
                <h1>No se pudo abrir el formulario</h1>
                <Alerta tipo="danger" mensaje={error} />
                <Link to="/admin/productos" className="btn btn-outline-dark">Volver</Link>
            </div>
        )
    }

    return <FormularioProducto existente={datos.producto} categorias={datos.categorias.map(c => c.id)} />
}

type Props = {
    existente: Producto | null
    categorias: string[]
}

function FormularioProducto({ existente, categorias }: Props) {

    const navigate = useNavigate()
    const editando = existente !== null
    const [error, setError] = useState("")
    const [guardando, setGuardando] = useState(false)

    const { valores, campo, enviar } = useFormulario<ValoresProducto>({
        codigo: existente?.id ?? "",
        nombre: existente?.nombre ?? "",
        descripcion: existente?.descripcion ?? "",
        precio: String(existente?.precio ?? ""),
        precioOferta: String(existente?.precioOferta ?? ""),
        marca: existente?.marca ?? "",
        categoria: existente?.categoria ?? "",
        subcategoria: existente?.subcategoria ?? "",
        unidad: existente?.unidad ?? "",
        imagen: existente?.imagen ?? "",
        stock: String(existente?.stock ?? (editando ? "" : "20")),
        stockCritico: String(existente?.stockCritico ?? (editando ? "" : "5"))
    }, validarProducto) // que el código no esté repetido lo revisa el backend

    // Aviso (no impide guardar) cuando el stock ya está en el nivel crítico
    const enStockCritico = valores.stock !== "" && valores.stockCritico !== ""
        && Number(valores.stock) <= Number(valores.stockCritico)

    const guardar = async () => {
        const producto: Producto = {
            id: valores.codigo.trim(),
            nombre: valores.nombre.trim(),
            descripcion: valores.descripcion.trim(),
            precio: Number(valores.precio),
            precioOferta: valores.precioOferta === "" ? undefined : Number(valores.precioOferta),
            marca: valores.marca.trim(),
            categoria: valores.categoria,
            subcategoria: valores.subcategoria.trim(),
            unidad: valores.unidad.trim(),
            imagen: valores.imagen.trim() || IMAGEN_POR_DEFECTO,
            stock: Number(valores.stock),
            stockCritico: valores.stockCritico === "" ? undefined : Number(valores.stockCritico)
        }

        setError("")
        setGuardando(true)

        try {
            if (editando) await editarProductoApi(producto)
            else await crearProductoApi(producto)

            navigate('/admin/productos')
        } catch (fallo) {
            setError(mensajeDeError(fallo))
        } finally {
            setGuardando(false)
        }
    }

    return (
        <div className="row justify-content-center">
            <div className="col-12 col-lg-8">

                <h1 className="mb-4">{editando ? "Editar producto" : "Nuevo producto"}</h1>

                <div className="card shadow-sm p-4">

                    <form onSubmit={enviar(guardar)} noValidate>

                        {/* El código no se puede cambiar al editar */}
                        {editando ? (
                            <p className="text-muted">Código: <strong>{valores.codigo}</strong></p>
                        ) : (
                            <CampoFormulario etiqueta="Código *" tipo="text" placeholder="MC011" ayuda="Mínimo 3 caracteres" {...campo("codigo")} />
                        )}

                        <CampoFormulario etiqueta="Nombre *" tipo="text" {...campo("nombre")} />
                        <CampoTexto etiqueta="Descripción (opcional)" maximo={500} {...campo("descripcion")} />

                        <div className="row">
                            <div className="col-md-6">
                                <CampoFormulario etiqueta="Precio *" tipo="number" ayuda="Con 0 se muestra como gratis" {...campo("precio")} />
                            </div>
                            <div className="col-md-6">
                                <CampoFormulario etiqueta="Precio de oferta (opcional)" tipo="number" {...campo("precioOferta")} />
                            </div>
                        </div>

                        <CampoSelect
                            etiqueta="Categoría *"
                            opciones={categorias}
                            textoInicial="Seleccione una categoría"
                            {...campo("categoria")}
                        />

                        <div className="row">
                            <div className="col-md-6">
                                <CampoFormulario etiqueta="Subcategoría" tipo="text" {...campo("subcategoria")} />
                            </div>
                            <div className="col-md-6">
                                <CampoFormulario etiqueta="Marca" tipo="text" {...campo("marca")} />
                            </div>
                            <div className="col-md-6">
                                <CampoFormulario etiqueta="Unidad de venta" tipo="text" placeholder="Saco, unidad, galón..." {...campo("unidad")} />
                            </div>
                            <div className="col-md-6">
                                <CampoFormulario etiqueta="Imagen (opcional)" tipo="text" placeholder="/img/MC011.webp" {...campo("imagen")} />
                            </div>
                            <div className="col-md-6">
                                <CampoFormulario etiqueta="Stock *" tipo="number" {...campo("stock")} />
                            </div>
                            <div className="col-md-6">
                                <CampoFormulario etiqueta="Stock crítico (opcional)" tipo="number" ayuda="Avisa al llegar a este número o menos" {...campo("stockCritico")} />
                            </div>
                        </div>

                        <Alerta
                            tipo="warning"
                            mensaje={enStockCritico ? "Atención: el stock está en el nivel crítico o por debajo." : ""}
                        />

                        <Alerta tipo="danger" mensaje={error} />

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-dark" disabled={guardando}>
                                {editando ? "Guardar cambios" : "Crear producto"}
                            </button>
                            <Link to="/admin/productos" className="btn btn-outline-secondary">Cancelar</Link>
                        </div>

                    </form>

                </div>
            </div>
        </div>
    )
}

export default AdminProductoForm
