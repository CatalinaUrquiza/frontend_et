import CampoSelect from './CampoSelect'
import { regionesYcomunas } from '../../datos/regiones'

// Props que entrega campo("...") del hook useFormulario
type Campo = {
    nombre: string;
    valor: string;
    error?: string;
    alCambiar: (valor: string) => void;
    alSalir: () => void;
};

type Props = {
    region: Campo;
    comuna: Campo;
    alCambiarRegion: (region: string) => void; // debe reiniciar también la comuna
};

// Los dos select van juntos: las comunas dependen de la región elegida
function CamposRegionComuna({ region, comuna, alCambiarRegion }: Props) {

    const regiones = regionesYcomunas as Record<string, string[]>

    return (
        <div className="row">
            <div className="col-md-6">
                <CampoSelect
                    etiqueta="Región *"
                    {...region}
                    alCambiar={alCambiarRegion}
                    opciones={Object.keys(regiones)}
                    textoInicial="Seleccione una región"
                />
            </div>
            <div className="col-md-6">
                <CampoSelect
                    etiqueta="Comuna *"
                    {...comuna}
                    opciones={regiones[region.valor] ?? []}
                    textoInicial={region.valor === "" ? "Primero elija una región" : "Seleccione una comuna"}
                    deshabilitado={region.valor === ""}
                />
            </div>
        </div>
    )
}

export default CamposRegionComuna
