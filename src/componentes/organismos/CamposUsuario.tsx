import CampoFormulario from '../moleculas/CampoFormulario'
import CamposRegionComuna from '../moleculas/CamposRegionComuna'
import { sugerirCorreos } from '../../utils/validaciones'
import type useFormulario from '../../hooks/useFormulario'
import type { DatosUsuario } from '../../utils/tipos'

type Props = {
    formulario: ReturnType<typeof useFormulario<DatosUsuario>>;
    editando?: boolean;
};

// Campos de una persona. Los usan el registro de la tienda y el formulario
// de usuarios del admin, porque el anexo pide los mismos datos en ambos.
function CamposUsuario({ formulario, editando = false }: Props) {

    const { valores, campo, cambiar } = formulario

    return (
        <>
            <CampoFormulario
                etiqueta="RUN *"
                tipo="text"
                placeholder="190110222"
                ayuda="Sin puntos ni guión"
                {...campo("run")}
            />

            <div className="row">
                <div className="col-md-6">
                    <CampoFormulario etiqueta="Nombre *" tipo="text" autoCompletar="given-name" {...campo("nombre")} />
                </div>
                <div className="col-md-6">
                    <CampoFormulario etiqueta="Apellidos *" tipo="text" autoCompletar="family-name" {...campo("apellidos")} />
                </div>
            </div>

            {/* El correo identifica a la cuenta, por eso no se cambia al editar */}
            {editando ? (
                <p className="text-muted">Correo: <strong>{valores.correo}</strong></p>
            ) : (
                <CampoFormulario
                    etiqueta="Correo electrónico *"
                    tipo="email"
                    placeholder="nombre@gmail.com"
                    ayuda="Se aceptan @duoc.cl, @profesor.duoc.cl y @gmail.com"
                    autoCompletar="email"
                    sugerencias={sugerirCorreos(valores.correo)}
                    {...campo("correo")}
                />
            )}

            <div className="row">
                <div className="col-md-6">
                    <CampoFormulario
                        etiqueta={editando ? "Nueva contraseña (vacío = no cambiar)" : "Contraseña *"}
                        tipo="password"
                        ayuda="Entre 4 y 10 caracteres"
                        autoCompletar="new-password"
                        {...campo("clave")}
                    />
                </div>
                <div className="col-md-6">
                    <CampoFormulario
                        etiqueta={editando ? "Confirmar nueva contraseña" : "Confirmar contraseña *"}
                        tipo="password"
                        autoCompletar="new-password"
                        {...campo("confirmarClave")}
                    />
                </div>
            </div>

            <CampoFormulario
                etiqueta="Fecha de nacimiento (opcional)"
                tipo="date"
                autoCompletar="bday"
                {...campo("fechaNacimiento")}
            />

            <CamposRegionComuna
                region={campo("region")}
                comuna={campo("comuna")}
                alCambiarRegion={(region) => cambiar({ region, comuna: "" })}
            />

            <CampoFormulario
                etiqueta="Dirección *"
                tipo="text"
                placeholder="Calle y número"
                autoCompletar="street-address"
                {...campo("direccion")}
            />
        </>
    )
}

export default CamposUsuario
