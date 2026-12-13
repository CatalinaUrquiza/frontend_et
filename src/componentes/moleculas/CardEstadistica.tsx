interface EstadisticaProps {
    titulo: string;
    valor: number;
    detalle: string;
    icono: string;                            // clase de Bootstrap Icons
    color: 'azul' | 'verde' | 'amarillo';     // clases dash-stat-... de App.css
}

// Tarjeta de métrica del Dashboard
function CardEstadistica({ titulo, valor, detalle, icono, color }: EstadisticaProps) {

    return (
        <div className="col">
            <div className={`dash-stat dash-stat-${color}`}>
                <div className="dash-stat-top">
                    <i className={`bi ${icono} dash-stat-icono`}></i>
                    <div>
                        <p className="dash-stat-titulo">{titulo}</p>
                        <p className="dash-stat-valor">{valor}</p>
                    </div>
                </div>
                <p className="dash-stat-pie">{detalle}</p>
            </div>
        </div>
    )
}

export default CardEstadistica
