const zonaJuego = document.getElementById("zonaJuego");
const btnIniciar = document.getElementById("btnIniciar");
const btnReiniciarEventos = document.getElementById("btnReiniciarEventos");
const puntajeTexto = document.getElementById("puntaje");
const tiempoTexto = document.getElementById("tiempo");
const tablaEventos = document.getElementById("tablaEventos");

let puntaje = 0;
let tiempo = 30;
let juegoActivo = false;
let intervaloTiempo;
let intervaloGlobos;

const eventosIniciales = {
    partidas_jugadas: 0,
    globos_creados: 0,
    globos_explotados: 0,
    clicks_totales: 0,
    partidas_finalizadas: 0,
    puntaje_total: 0
};

function obtenerEventos() {
    const eventosGuardados = localStorage.getItem("eventosJuego");

    if (eventosGuardados) {
        return JSON.parse(eventosGuardados);
    }

    localStorage.setItem("eventosJuego", JSON.stringify(eventosIniciales));
    return eventosIniciales;
}

function guardarEventos(eventos) {
    localStorage.setItem("eventosJuego", JSON.stringify(eventos));
}

function sumarEvento(nombreEvento, cantidad = 1) {
    const eventos = obtenerEventos();

    if (eventos[nombreEvento] !== undefined) {
        eventos[nombreEvento] += cantidad;
    } else {
        eventos[nombreEvento] = cantidad;
    }

    guardarEventos(eventos);
    mostrarEventos();
}

function mostrarEventos() {
    const eventos = obtenerEventos();

    tablaEventos.innerHTML = "";

    for (let evento in eventos) {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${evento}</td>
            <td>${eventos[evento]}</td>
        `;

        tablaEventos.appendChild(fila);
    }
}

function iniciarPartida() {
    if (juegoActivo) return;

    juegoActivo = true;
    puntaje = 0;
    tiempo = 30;

    puntajeTexto.textContent = puntaje;
    tiempoTexto.textContent = tiempo;

    zonaJuego.innerHTML = "";

    sumarEvento("partidas_jugadas");

    intervaloTiempo = setInterval(() => {
        tiempo--;
        tiempoTexto.textContent = tiempo;

        if (tiempo <= 0) {
            finalizarPartida();
        }
    }, 1000);

    intervaloGlobos = setInterval(() => {
        crearGlobo();
    }, 800);
}

function finalizarPartida() {
    juegoActivo = false;

    clearInterval(intervaloTiempo);
    clearInterval(intervaloGlobos);

    zonaJuego.innerHTML = `
        <p class="mensaje">
            Partida finalizada. Puntaje obtenido: ${puntaje}
        </p>
    `;

    sumarEvento("partidas_finalizadas");
    sumarEvento("puntaje_total", puntaje);
}

function crearGlobo() {
    if (!juegoActivo) return;

    const globo = document.createElement("div");
    globo.classList.add("globo");

    const maxX = zonaJuego.clientWidth - 60;
    const maxY = zonaJuego.clientHeight - 75;

    const posicionX = Math.floor(Math.random() * maxX);
    const posicionY = Math.floor(Math.random() * maxY);

    globo.style.left = posicionX + "px";
    globo.style.top = posicionY + "px";

    globo.addEventListener("click", function(evento) {
        evento.stopPropagation();

        puntaje++;
        puntajeTexto.textContent = puntaje;

        sumarEvento("globos_explotados");

        globo.remove();
    });

    zonaJuego.appendChild(globo);

    sumarEvento("globos_creados");

    setTimeout(() => {
        if (globo.parentElement) {
            globo.remove();
        }
    }, 1500);
}

zonaJuego.addEventListener("click", function() {
    if (juegoActivo) {
        sumarEvento("clicks_totales");
    }
});

btnIniciar.addEventListener("click", iniciarPartida);

btnReiniciarEventos.addEventListener("click", function() {
    localStorage.setItem("eventosJuego", JSON.stringify(eventosIniciales));
    mostrarEventos();
});

mostrarEventos();