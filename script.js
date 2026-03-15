const notasCromaticas = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const afinacionCuerdas = [4, 11, 7, 2, 9, 4]; // E, B, G, D, A, E

const escalas = {
    // Modos Griegos
    "Jónico (Mayor)": [0,2,4,5,7,9,11], "Dórico": [0,2,3,5,7,9,10], "Frigio": [0,1,3,5,7,8,10],
    "Lidio": [0,2,4,6,7,9,11], "Mixolidio": [0,2,4,5,7,9,10], "Eólico (Menor)": [0,2,3,5,7,8,10], "Locrio": [0,1,3,5,6,8,10],
    // Menores y Pentatónicas
    "Menor Armónica": [0,2,3,5,7,8,11], "Menor Melódica": [0,2,3,5,7,9,11],
    "Pentatónica Mayor": [0,2,4,7,9], "Pentatónica Menor": [0,3,5,7,10], "Blues": [0,3,5,6,7,10],
    // Simétricas y Exóticas
    "Cromática": [0,1,2,3,4,5,6,7,8,9,10,11], "Tonos Completos": [0,2,4,6,8,10], "Disminuida": [0,2,3,5,6,8,9,11],
    "Frigia Dominante": [0,1,4,5,7,8,10], "Enigmática": [0,1,4,6,8,10,11], "Doble Armónica": [0,1,4,5,7,8,11],
    // Japonesas
    "Hirajoshi": [0,2,3,7,8], "In-Sen": [0,1,5,7,10], "Iwato": [0,1,5,6,10],
    // Otras
    "Húngara Menor": [0,2,3,6,7,8,11], "Napolitana Mayor": [0,1,3,5,7,9,11], "Napolitana Menor": [0,1,3,5,7,8,11]
};

let timer;
let score = 0;
let preguntaActual = {};

// Inicialización
window.onload = () => {
    const sRaiz = document.getElementById('select-raiz');
    const sEscala = document.getElementById('select-escala');
    notasCromaticas.forEach(n => sRaiz.innerHTML += `<option value="${n}">${n}</option>`);
    Object.keys(escalas).forEach(e => sEscala.innerHTML += `<option value="${e}">${e}</option>`);
    dibujarMastilVacio();
};

function traducirIntervalos(formula) {
    let texto = [];
    for (let i = 0; i < formula.length - 1; i++) {
        let diff = formula[i+1] - formula[i];
        if (diff === 1) texto.push("S");
        else if (diff === 2) texto.push("T");
        else if (diff === 3) texto.push("1.5T");
        else texto.push(diff + "s");
    }
    return texto.join(" - ");
}

function dibujarMastilVacio() {
    const fretboard = document.getElementById('fretboard');
    fretboard.style.gridTemplateColumns = `repeat(25, 1fr)`;
    fretboard.innerHTML = '';
    for (let c = 0; c < 6; c++) {
        for (let t = 0; t <= 24; t++) {
            const fret = document.createElement('div');
            fret.className = 'fret';
            fret.setAttribute('data-fret', t);
            fretboard.appendChild(fret);
        }
    }
}

function actualizarMastil() {
    const raiz = document.getElementById('select-raiz').value;
    const nombreEscala = document.getElementById('select-escala').value;
    const formula = escalas[nombreEscala];
    const notasEscala = formula.map(inter => notasCromaticas[(notasCromaticas.indexOf(raiz) + inter) % 12]);
    
    document.getElementById('notas-escala-display').innerText = `Notas: ${notasEscala.join(", ")}`;
    document.getElementById('formula-escala-display').innerText = `Fórmula: ${traducirIntervalos(formula)}`;
    
    const frets = document.querySelectorAll('.fret');
    frets.forEach((fret, i) => {
        fret.innerHTML = '';
        const cuerda = Math.floor(i / 25);
        const traste = i % 25;
        const notaActual = notasCromaticas[(afinacionCuerdas[cuerda] + traste) % 12];
        
        if (notasEscala.includes(notaActual)) {
            const div = document.createElement('div');
            div.className = `note-circle ${notaActual === raiz ? 'root-note' : ''}`;
            div.innerText = notaActual;
            fret.appendChild(div);
        }
    });
}

// Notificaciones mejoradas
function iniciarNotificaciones() {
    const min = document.getElementById('intervalo').value;
    if (!min || min <= 0) return alert("Ingresa un tiempo válido en minutos.");

    Notification.requestPermission().then(perm => {
        if (perm === "granted") {
            document.getElementById('status-noti').innerText = "✅ Notificaciones activas.";
            alert("¡Listo! Las notificaciones están activadas.");
            if(timer) clearInterval(timer);
            timer = setInterval(() => {
                const r = notasCromaticas[Math.floor(Math.random()*12)];
                const eNom = Object.keys(escalas)[Math.floor(Math.random()*Object.keys(escalas).length)];
                const formula = escalas[eNom];
                const notas = formula.map(inter => notasCromaticas[(notasCromaticas.indexOf(r) + inter) % 12]);
                
                new Notification("🎸 ¡A practicar!", {
                    body: `Escala: ${r} ${eNom}\nNotas: ${notas.join("-")}\nFórmula: ${traducirIntervalos(formula)}`,
                    silent: false
                });
            }, min * 60000);
        } else {
            alert("Bloqueaste las notificaciones. Actívalas en la configuración del navegador.");
        }
    });
}

function detenerNotificaciones() {
    clearInterval(timer);
    document.getElementById('status-noti').innerText = "❌ Notificaciones detenidas.";
}

// Quiz
function nuevoQuiz() {
    const tipos = ["nota", "intervalo"];
    const tipo = tipos[Math.floor(Math.random() * tipos.length)];
    const raiz = notasCromaticas[Math.floor(Math.random()*12)];
    const escalaNom = Object.keys(escalas)[Math.floor(Math.random()*Object.keys(escalas).length)];
    const formula = escalas[escalaNom];
    const notas = formula.map(inter => notasCromaticas[(notasCromaticas.indexOf(raiz) + inter) % 12]);

    if (tipo === "nota") {
        preguntaActual.respuesta = notas[1]; // La segunda nota
        document.getElementById('pregunta-texto').innerText = `¿Cuál es la 2da nota de ${raiz} ${escalaNom}?`;
    } else {
        preguntaActual.respuesta = formula.length.toString();
        document.getElementById('pregunta-texto').innerText = `¿Cuántas notas tiene la escala ${escalaNom}?`;
    }
    document.getElementById('respuesta-quiz').value = "";
}

function verificarQuiz() {
    const userRes = document.getElementById('respuesta-quiz').value.trim().toUpperCase();
    if (userRes === preguntaActual.respuesta.toUpperCase()) {
        score++;
        alert("¡Excelente! +1 punto");
    } else {
        alert(`Incorrecto. La respuesta era: ${preguntaActual.respuesta}`);
    }
    document.getElementById('puntos').innerText = score;
    nuevoQuiz();
}