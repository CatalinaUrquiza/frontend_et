import CampoFormulario from '../moleculas/CampoFormulario'
import CampoSelect from '../moleculas/CampoSelect'
import type { Categoria, Filtros } from '../../utils/tipos'

interface FiltrosProps {
    filtros: Filtros;
    categorias: Categoria[];
    marcas: string[];
    alBuscar: (texto: string) => void;
    alFiltrar: (cambios: { [parametro: string]: string }) => void;
    alLimpiar: () => void;
}

const opcionesOrden = [
    { valor: 'precio-asc', texto: 'Menor precio' },
    { valor: 'precio-desc', texto: 'Mayor precio' },
    { valor: 'nombre', texto: 'Nombre (A-Z)' }
]

// Buscador y filtros. No guarda estado: recibe los valores y avisa los cambios.
function FiltrosProductos({ filtros, categorias, marcas, alBuscar, alFiltrar, alLimpiar }: FiltrosProps) {

    return (
        <search className="d-block bg-white border rounded p-3 mb-4">

            <div className="row">

                <div className="col-12 col-lg-4">
                    <CampoFormulario
                        etiqueta="Buscar"
                        tipo="search"
                        nombre="busqueda"
                        placeholder="Nombre, marca o código"
                        valor={filtros.busqueda}
                        alCambiar={alBuscar}
                    />
                </div>

                <div className="col-12 col-md-4 col-lg-3">
                    {/* Al cambiar la categoría se quita la marca, porque puede no existir en la nueva */}
                    <CampoSelect
                        etiqueta="Categoría"
                        nombre="categoria"
                        valor={filtros.categoria}
                        opciones={categorias.map(c => ({ valor: c.id, texto: c.nombre }))}
                        textoInicial="Todas"
                        alCambiar={(valor) => alFiltrar({ cat: valor, marca: "" })}
                    />
                </div>

                <div className="col-6 col-md-4 col-lg-2">
                    <CampoSelect
                        etiqueta="Marca"
                        nombre="marca"
                        valor={filtros.marca}
                        opciones={marcas}
                        textoInicial="Todas"
                        alCambiar={(valor) => alFiltrar({ marca: valor })}
                    />
                </div>

                <div className="col-6 col-md-4 col-lg-3">
                    <CampoSelect
                        etiqueta="Ordenar por"
                        nombre="orden"
                        valor={filtros.orden}
                        opciones={opcionesOrden}
                        textoInicial="Sin ordenar"
                        alCambiar={(valor) => alFiltrar({ orden: valor })}
                    />
                </div>

            </div>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div className="form-check">
                    <input
                        type="checkbox"
                        id="soloOfertas"
                        className="form-check-input"
                        checked={filtros.soloOfertas}
                        onChange={(e) => alFiltrar({ ofertas: e.target.checked ? "1" : "" })}
                    />
                    <label className="form-check-label" htmlFor="soloOfertas">Solo ofertas</label>
                </div>

                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={alLimpiar}>
                    Limpiar filtros
                </button>
            </div>

        </search>
    )
}

export default FiltrosProductos
