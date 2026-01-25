// Inicializar Iconos
lucide.createIcons();

// Fondo de Estrellas Dinámico
const canvas = document.getElementById('stars');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    const DPR = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.floor(window.innerWidth * DPR);
    canvas.height = Math.floor(window.innerHeight * DPR);
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Matrix rain implementation
const letters = 'アカサタナハマヤラワ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
let fontSize = 16;
let columns = Math.floor(window.innerWidth / fontSize);
let drops = [];
let speeds = [];

function setupMatrix() {
    fontSize = Math.max(12, Math.floor(window.innerWidth / 70));
    columns = Math.floor(window.innerWidth / fontSize) || 1;
    drops = new Array(columns).fill(0).map(() => Math.random() * 40);
    // velocidad por columna (valores menores => descenso más lento)
    // reducido para que las letras caigan más despacio y el efecto sea más calmado
    speeds = new Array(columns).fill(0).map(() => 0.03 + Math.random() * 0.09);
    ctx.font = `${fontSize}px monospace`;
}

setupMatrix();

window.addEventListener('resize', () => {
    setupMatrix();
});

function drawMatrix() {
    // más oscuro y tirando a azul para acentuar el efecto Matrix
    ctx.fillStyle = 'rgba(0,10,25,0.18)';
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = 0; i < drops.length; i++) {
        const text = letters.charAt(Math.floor(Math.random() * letters.length));
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        // bright head
        ctx.fillStyle = 'rgba(180,255,150,0.95)';
        ctx.fillText(text, x, y);

        // dim trailing character
        ctx.fillStyle = 'rgba(40,120,40,0.45)';
        ctx.fillText(text, x, y - fontSize * 0.6);

        // avanzar según la velocidad de la columna (más lento)
        drops[i] += speeds[i];
        if (drops[i] * fontSize > window.innerHeight && Math.random() > 0.98) {
            drops[i] = 0;
        }
    }

    requestAnimationFrame(drawMatrix);
}

drawMatrix();

// --- Carousel & Modal logic for projects ---
document.addEventListener('DOMContentLoaded', () => {
    const track = document.querySelector('.carousel-track');
    const prev = document.querySelector('.carousel-prev');
    const next = document.querySelector('.carousel-next');
    if (track) {
        // buttons
        prev.addEventListener('click', () => { track.scrollBy({ left: -280, behavior: 'smooth' }); });
        next.addEventListener('click', () => { track.scrollBy({ left: 280, behavior: 'smooth' }); });

        // autoplay
        let auto = setInterval(() => { track.scrollBy({ left: 280, behavior: 'smooth' }); }, 3500);
        track.addEventListener('mouseenter', () => clearInterval(auto));
        track.addEventListener('mouseleave', () => { auto = setInterval(() => { track.scrollBy({ left: 280, behavior: 'smooth' }); }, 3500); });
    }

    // Modal
    const modal = document.getElementById('project-modal');
    const modalCover = document.getElementById('modal-cover');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const modalTech = document.getElementById('modal-tech');
    const modalRepo = document.getElementById('modal-repo');
    const modalClose = document.querySelector('.modal-close');

    function openModal(data) {
        modalCover.src = data.cover || '';
        modalTitle.textContent = data.title || '';
        modalDesc.textContent = data.desc || '';
        modalTech.textContent = data.tech ? 'Tecnologías: ' + data.tech : '';
        modalRepo.href = data.repo || '#';
        modal.setAttribute('aria-hidden', 'false');
    }

    // show run commands (data-run uses ';;' as newline separator)
    const modalRunEl = document.getElementById('modal-run');

    function showRunCommands(data) {
        const raw = data.run || data.dataset && data.dataset.run || '';
        if (!raw) {
            modalRunEl.textContent = 'Sin instrucciones rápidas en el repositorio.';
            return;
        }
        const text = raw.split(';;').join('\n');
        modalRunEl.textContent = text;
    }

    function closeModal() {
        modal.setAttribute('aria-hidden', 'true');
    }

    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('click', (e) => {
            e.preventDefault();
            const data = {
                cover: card.dataset.cover,
                title: card.dataset.title,
                desc: card.dataset.desc,
                tech: card.dataset.tech,
                repo: card.dataset.repo || card.getAttribute('href'),
                run: card.dataset.run
            };
            openModal(data);
            showRunCommands(card);
        });
    });

    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target.classList.contains('modal-backdrop')) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
});

function spawnShootingStar() {
    // spawn near right edge, random Y in upper half
    const startX = window.innerWidth + 20;
    const startY = 40 + Math.random() * (window.innerHeight * 0.6);
    const vx = -(6 + Math.random() * 6); // leftwards
    const vy = -0.6 + Math.random() * 1.2; // slight vertical drift
    const len = 60 + Math.random() * 120; // trail length
    shootingStars.push({ x: startX, y: startY, vx, vy, len, life: 0, maxLife: 220 });
    nextShootingAt = Date.now() + 800 + Math.random() * 5000;
}

function drawShootingStars() {
    for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i];
        // compute trail end (behind the star, to the right)
        const ex = s.x - s.vx * (s.len / Math.abs(s.vx || 1));
        const ey = s.y - s.vy * (s.len / Math.abs(s.vy || 1));

        // simple fading line from black to transparent
        ctx.beginPath();
        const grad = ctx.createLinearGradient(s.x, s.y, ex, ey);
        grad.addColorStop(0, 'rgba(0,0,0,0.95)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.globalCompositeOperation = 'source-over';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        // head (small black dot)
        ctx.beginPath();
        ctx.fillStyle = 'rgba(0,0,0,0.95)';
        ctx.arc(s.x, s.y, 2.6, 0, Math.PI * 2);
        ctx.fill();

        // update position
        s.x += s.vx;
        s.y += s.vy;
        s.life++;

        // remove when out of bounds or life exceeded
        if (s.x < -100 || s.y < -100 || s.y > window.innerHeight + 100 || s.life > s.maxLife) {
            shootingStars.splice(i, 1);
        }
    }
}

// master loop: draw shooting stars alongside stars
function masterLoop() {
    // stars drawing is already handled by animateStars which runs its own RAF.
    // We'll only draw shooting stars here and spawn them periodically.
    if (Date.now() > nextShootingAt) spawnShootingStar();
    drawShootingStars();
    requestAnimationFrame(masterLoop);
}

// start master loop (keeps shooting stars updated)
setTimeout(() => { masterLoop(); }, 80);

// Animación al hacer Scroll (Reveal)
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
