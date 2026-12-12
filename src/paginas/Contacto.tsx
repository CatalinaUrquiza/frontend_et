import FormularioContacto from "../componentes/organismos/FormularioContacto";

function Contacto() {

    return (
        // Contenedor principal con margen superior
        <section className="container mt-5">

            {/* Fila que centra el contenido */}
            <div className="row justify-content-center">

                {/* Ancho adaptable según pantalla */}
                <div className="col-12 col-md-8 col-lg-6">

                    {/* Tarjeta con sombra y espacio interior */}
                    <div className="card shadow-sm p-4">

                        {/* Título centrado con margen inferior */}
                        <h1 className="mb-4 text-center">Formulario de contacto</h1>

                        <FormularioContacto />

                    </div>
                </div>
            </div>
        </section>
    );
}

export default Contacto