const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let w = canvas.width = window.innerWidth;
let h = canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
});

class Cohete {
    constructor(x, y, targetY, color) {
        this.x = x;
        this.y = y;
        this.targetY = targetY;
        this.color = color;
        this.speed = 14; 
        this.angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.12;
        this.vx = Math.cos(this.angle) * this.speed;
        this.vy = Math.sin(this.angle) * this.speed;
        this.exploded = false;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.vy < 0) this.vy += 0.04;
        if (this.y <= this.targetY || this.vy >= 0) {
            this.exploded = true;
            crearExplosion(this.x, this.y, this.color);
        }
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
    }
}

class Particula {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.alpha = 1;
        this.decay = Math.random() * 0.015 + 0.010;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.15; // Gravedad
        this.vx *= 0.97; // Fricción
        this.alpha -= this.decay;
    }
    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
    }
}

let cohetes = [];
let particulas = [];

// Sintetizador de audio directo al procesador para evitar bloqueos de archivos
function reproducirTrueno() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = 'sawtooth'; 
        osc.frequency.setValueAtTime(90, audioCtx.currentTime); 
        osc.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
        
        gain.gain.setValueAtTime(0.12, audioCtx.currentTime); 
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.35);
    } catch(e) {
        console.log("Audio bloqueado temporalmente");
    }
}

function crearExplosion(x, y, color) {
    reproducirTrueno(); // Ejecuta el sonido en las bocinas
    for (let i = 0; i < 120; i++) {
        particulas.push(new Particula(x, y, color));
    }
}

function lanzarCohete(startX, targetY) {
    const colores = ['#ff0055', '#00ffcc', '#ffcc00', '#cc00ff', '#00ff66', '#ff5500', '#ffffff'];
    const color = colores[Math.floor(Math.random() * colores.length)];
    cohetes.push(new Cohete(startX, h, targetY, color));
}

// Disparador al hacer clic
window.addEventListener('click', (e) => {
    lanzarCohete(e.clientX, e.clientY);
});

// Lanzador Automático cada 900 milisegundos
setInterval(() => {
    const xAleatoria = Math.random() * w;
    const yAleatoria = Math.random() * (h * 0.5) + (h * 0.1); // Zona superior del cielo
    lanzarCohete(xAleatoria, yAleatoria);
}, 900);

function loop() {
    // Limpia el lienzo de cohetes viejos manteniendo la foto visible atrás
    ctx.clearRect(0, 0, w, h);

    cohetes.forEach((c, index) => {
        c.update();
        c.draw();
        if (c.exploded) cohetes.splice(index, 1);
    });

    particulas.forEach((p, index) => {
        p.update();
        p.draw();
        if (p.alpha <= 0) particulas.splice(index, 1);
    });

    requestAnimationFrame(loop);
}

loop();