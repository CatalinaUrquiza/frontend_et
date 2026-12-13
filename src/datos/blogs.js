// Noticias del blog. Cada una tiene su propia página en /blogs/:id
// El texto va separado en párrafos para que sea más fácil de leer.
// Opcionales: pasos (lista numerada) y video (de YouTube).
const blogs = [
    {
        id: 1,
        titulo: "Curiosidad #1: El primer clavo",
        resumen: "Descubre la historia del primer clavo que vendimos hace 22 años, una reliquia que aún conservamos en nuestra vitrina.",
        imagen: "/img/Noticia_1.jpg",
        textoImagen: "Vitrina de madera con un clavo, una moneda de 100 pesos y una placa que dice Nuestra primera venta, 2004",
        tituloDetalle: "La reliquia que inició todo",
        parrafos: [
            "Corría el año 2004 cuando abrimos nuestras puertas por primera vez. Nuestro primer cliente no fue un gran contratista, sino Doña Rosa, una vecina que necesitaba un solo clavo para colgar un cuadro. Ese clavo fue nuestro primer producto vendido.",
            "Hoy, conservamos la moneda con la que pagó y una réplica de ese clavo como símbolo de que en Ferretería Los Maestros, todo proyecto, por más pequeño que sea, es importante para nosotros."
        ]
    },
    {
        id: 2,
        titulo: "Curiosidad #2: El Supervisor de cuatro patas",
        resumen: "Descubre la historia de Tuerca, el perrito que llegó buscando refugio y se convirtió en parte de nuestra historia.",
        imagen: "/img/Noticia_2.avif",
        textoImagen: "Tuerca, un perro mestizo negro y café, recostado en el suelo",
        tituloDetalle: "El empleado más fiel",
        parrafos: [
            "Si nos visitaste hace algunos años, probablemente fuiste recibido por \"Tuerca\", un perrito mestizo que un día entró al local huyendo de la lluvia y decidió que este sería su nuevo hogar. Rápidamente se convirtió en nuestro supervisor de seguridad y saludaba moviendo la cola a cada vecino que entraba.",
            "Aunque Tuerca ya descansa, en su honor siempre mantenemos un pocillo con agua fresca en la entrada para todas las mascotas que acompañan a sus dueños a comprar sus herramientas."
        ]
    },
    {
        id: 3,
        titulo: "Curiosidad #3: El café de las 8:00 AM",
        resumen: "Descubre el origen de nuestra tradición más querida.",
        imagen: "/img/Noticia_3.jpg",
        textoImagen: "Tres maestros con chaleco reflectante conversan y toman café junto al mesón de la ferretería",
        tituloDetalle: "Donde se planean las mejores obras",
        parrafos: [
            "En Ferretería Los Maestros nos tomamos muy en serio nuestro nombre y nuestra relación con los clientes. Hace unos años, notamos que los contratistas que llegaban apenas abríamos se quedaban conversando en el pasillo de gasfitería. Así que decidimos poner un pequeño termo con café de cortesía.",
            "Lo que empezó como un detalle para capear el frío matutino de La Serena, se convirtió en una tradición. Hoy, ese pequeño rincón es el \"centro de reuniones\" no oficial donde muchos maestros del barrio se conocen y terminan trabajando juntos en grandes proyectos."
        ]
    },
    {
        id: 4,
        titulo: "Consejo de maestro: Cómo preparar mezcla de cemento",
        resumen: "Aprende a preparar una mezcla pareja y resistente para pegar ladrillos, paso a paso.",
        imagen: "/img/img-categorias/materiales_construccion.jpg",
        textoImagen: "Fierros, bloques de hormigón y tablas de madera en una obra",
        tituloDetalle: "Una buena mezcla parte por las medidas",
        parrafos: [
            "Para pegar ladrillos, una proporción muy usada es 1 parte de cemento por 4 partes de arena. Mide siempre con el mismo balde, así todas las mezclas quedan iguales.",
            "El agua es lo más delicado: si le pones de más, la mezcla pierde resistencia y se puede agrietar. Por eso se agrega de a poco.",
            "Antes de empezar, ponte guantes, lentes y mascarilla, porque el cemento irrita la piel, los ojos y las vías respiratorias. Si es para una estructura, como un pilar o una losa, sigue las indicaciones de un profesional."
        ],
        pasos: [
            "Mezcla en seco el cemento y la arena hasta que el color quede parejo.",
            "Haz un hoyo al centro, como un volcán, y agrega un poco de agua.",
            "Revuelve desde los bordes hacia el centro y suma agua de a poco.",
            "Está lista cuando queda cremosa y se sostiene en la pala sin escurrir.",
            "Úsala antes de que empiece a endurecer, y no le agregues más agua para ablandarla."
        ],
        video: {
            // PEGA AQUÍ EL LINK DE YOUTUBE, entre las comillas.
            // Mientras esté vacío, la noticia se muestra sin video.
            enlace: "https://www.youtube.com/watch?v=MF8fBAb6neI",
            titulo: "Cómo preparar mezcla de cemento"
        }
    }
]

export function obtenerBlogs() {
    return blogs
}

// El id llega como texto desde la URL, por eso se compara como texto.
// Devuelve undefined si la noticia no existe.
export function buscarBlog(id) {
    return blogs.find(b => String(b.id) === id)
}
