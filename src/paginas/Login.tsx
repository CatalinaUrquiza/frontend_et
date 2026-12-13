import { Link } from "react-router-dom";
import FormularioLogin from "../componentes/organismos/FormularioLogin";

function Login() {

    return (
        <section className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-12 col-md-8 col-lg-6">
                    <div className="card shadow-sm p-4">

                        {/* Logo y nombre de la empresa (lo pide el anexo) */}
                        <div className="text-center mb-4">
                            <img src="/img/Solo_Logo_Barra.png" className="img-logo-login" alt="" />
                            <p className="fs-4 fw-bold mb-0">Ferretería Los Maestros</p>
                        </div>

                        <h1 className="mb-4">Inicio de Sesión</h1>

                        <FormularioLogin />

                        <p className="text-center text-muted mt-4 mb-0">
                            ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
                        </p>

                    </div>
                </div>
            </div>
        </section>
    );
}

export default Login