const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');

let width, height;
let stars = [];

const STAR_COUNT = 150;
const STAR_COLORS = ['#ffffff', '#ff6ac1', '#ff00ff', '#aa00aa'];

function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    initStars();
}

class Star {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 10;
        this.color = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)];
        this.velocity = Math.random() * 0.5 + 0.1;
        this.opacity = Math.random();
        this.flickerSpeed = Math.random() * 0.05 + 0.01;
    }

    update() {
        // Opacity Flicker
        this.opacity += this.flickerSpeed;
        if (this.opacity > 1 || this.opacity < 0.2) {
            this.flickerSpeed = -this.flickerSpeed;
        }

        // Movement (Parallax feel)
        this.y += this.velocity;
        if (this.y > height) {
            this.reset();
            this.y = 0;
        }
    }

    draw() {
        ctx.globalAlpha = Math.abs(this.opacity);
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.size, this.size); // Square pixels for pixel art feel
        ctx.globalAlpha = 1.0;
    }
}

function initStars() {
    stars = [];
    for (let i = 0; i < STAR_COUNT; i++) {
        stars.push(new Star());
    }
}

function animate() {
    ctx.clearRect(0, 0, width, height);
    stars.forEach(star => {
        star.update();
        star.draw();
    });
    requestAnimationFrame(animate);
}

window.addEventListener('resize', resize);
resize();
animate();

// Shooting Star logic (optional, simple implementation)
setInterval(() => {
    if (Math.random() > 0.7) {
        createShootingStar();
    }
}, 3000);

let shootingStars = [];

function createShootingStar() {
    const startX = Math.random() * width;
    const startY = Math.random() * (height / 2);
    shootingStars.push({
        x: startX,
        y: startY,
        vx: -4 - Math.random() * 4, // Moving left
        vy: 2 + Math.random() * 2,  // Moving down
        len: 40 + Math.random() * 30,
        life: 1.0
    });
}

// Override animate to include shooting stars
const originalAnimate = animate;
// Actually, let's just integrate it into the main loop to be cleaner.
// Re-writing the main loop logic here effectively:

function animateLoop() {
    ctx.fillStyle = '#050005';
    ctx.fillRect(0, 0, width, height); // Clear with bg color trail for motion blur if desired, but sticking to clearRect for crisp pixel look usually better unless we want trails.
    ctx.clearRect(0, 0, width, height);

    // Static Stars
    stars.forEach(star => {
        star.update();
        star.draw();
    });

    // Shooting Stars
    for (let i = shootingStars.length - 1; i >= 0; i--) {
        let s = shootingStars[i];

        // Update
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.02;

        // Draw
        if (s.life <= 0) {
            shootingStars.splice(i, 1);
            continue;
        }

        ctx.strokeStyle = `rgba(255, 106, 193, ${s.life})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 2, s.y - s.vy * 2); // Simple trail
        ctx.stroke();
    }

    requestAnimationFrame(animateLoop);
}

// Overwrite the animate function call
animate = animateLoop;
