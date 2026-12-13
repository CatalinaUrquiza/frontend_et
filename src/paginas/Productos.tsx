import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import FiltrosProductos from '../componentes/organismos/FiltrosProductos'
import ListaProductos from '../componentes/organismos/ListaProductos'
import Alerta from '../componentes/atomos/Alerta'
import { obtenerCategoriasApi, obtenerProductosApi } from '../utils/api'
import { filtrarProductos, obtenerMarcas } from '../utils/catalogo'
import useApiData from '../hooks/useApiData'
import type { Categoria, Filtros, Producto } from '../utils/tipos'

function Productos() {

    const productosApi = useApiData<Producto[]>(obtenerProductosApi, [])
    const categoriasApi = useApiData<Categoria[]>(obtenerCategoriasApi, [])
    const productos = productosApi.datos
    const categorias = categoriasApi.datos
    const cargando = productosApi.cargando || categoriasApi.cargando
    const error = productosApi.error || categoriasApi.error

    const [busqueda, setBusqueda] = useState("")

    // Los demás filtros viven en la URL (por ejemplo /productos?cat=pinturas&orden=nombre).
    // Así se pueden compartir y se conservan al volver desde el detalle.
    const [params, setParams] = useSearchParams()

    const filtros: Filtros = {
        busqueda,
        categoria: params.get("cat") ?? "",
        marca: params.get("marca") ?? "",
        orden: params.get("orden") ?? "",
        soloOfertas: params.get("ofertas") === "1"
    }

    // Cambia uno o más filtros de la URL; los vacíos se quitan
    const filtrar = (cambios: { [parametro: string]: string }) => {
        const nuevos = new URLSearchParams(params)
        Object.entries(cambios).forEach(([parametro, valor]) => {
            if (valor === "") nuevos.delete(parametro)
            else nuevos.set(parametro, valor)
        })
        setParams(nuevos, { replace: true })
    }

    const limpiar = () => {
        setBusqueda("")
        setParams({}, { replace: true })
    }

    const lista: Producto[] = filtrarProductos(productos, filtros)

    // Solo se ofrecen las marcas de la categoría elegida
    const marcas = obtenerMarcas(productos.filter(p => filtros.categoria === "" || p.categoria === filtros.categoria))

    const titulo = categorias.find(c => c.id === filtros.categoria)?.nombre ?? "Productos"

    return (
        <section className="container mt-4">

            <h1>{titulo}</h1>

            <Alerta tipo="danger" mensaje={error} />
            {cargando && <p role="status">Cargando catálogo...</p>}
            {!cargando && !error && (
                <FiltrosProductos
                    filtros={filtros}
                    categorias={categorias}
                    marcas={marcas}
                    alBuscar={setBusqueda}
                    alFiltrar={filtrar}
                    alLimpiar={limpiar}
                />
            )}

            <h2 className="visually-hidden">Resultados</h2>

            {!cargando && !error && (
                <p className="text-muted" role="status">
                    {lista.length === 1 ? "1 producto" : `${lista.length} productos`}
                </p>
            )}

            {!cargando && !error && lista.length === 0 && (
                <p className="text-center py-5">
                    No encontramos productos con esos filtros. Prueba con otra palabra o límpialos.
                </p>
            )}

            {!cargando && !error && <ListaProductos productos={lista} />}

        </section>
    )
}

export default Productos
