/* ═══════════════════════════════════════════════════
   TECH CIRCLE — Particle Canvas Background
   Network graph / circuit-board aesthetic
   ═══════════════════════════════════════════════════ */

export function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animationId;
  let particles = [];
  let mouse = { x: null, y: null, radius: 150 };

  // ─── Configuration ───
  const CONFIG = {
    particleCount: getParticleCount(),
    particleMinRadius: 1,
    particleMaxRadius: 2.5,
    connectionDistance: 140,
    mouseConnectionDistance: 200,
    speed: 0.3,
    particleColor: { r: 0, g: 229, b: 255 },       // cyan
    particleColorAlt: { r: 124, g: 58, b: 237 },    // violet
    connectionColor: { r: 0, g: 229, b: 255 },
    connectionOpacity: 0.12,
    mouseConnectionOpacity: 0.25,
  };

  function getParticleCount() {
    const width = window.innerWidth;
    if (width < 480) return 30;
    if (width < 768) return 50;
    if (width < 1200) return 70;
    return 90;
  }

  // ─── Resize handler ───
  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    CONFIG.particleCount = getParticleCount();
    initParticleArray();
  }

  // ─── Mouse tracking ───
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  canvas.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // ─── Particle class ───
  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.radius = CONFIG.particleMinRadius + Math.random() * (CONFIG.particleMaxRadius - CONFIG.particleMinRadius);
      this.speedX = (Math.random() - 0.5) * CONFIG.speed * 2;
      this.speedY = (Math.random() - 0.5) * CONFIG.speed * 2;
      this.useAltColor = Math.random() > 0.7;
      this.opacity = 0.3 + Math.random() * 0.5;
      this.pulseSpeed = 0.01 + Math.random() * 0.02;
      this.pulsePhase = Math.random() * Math.PI * 2;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      // Bounce off edges
      if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
      if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;

      // Keep in bounds
      this.x = Math.max(0, Math.min(canvas.width, this.x));
      this.y = Math.max(0, Math.min(canvas.height, this.y));

      // Pulse opacity
      this.pulsePhase += this.pulseSpeed;
      this.currentOpacity = this.opacity + Math.sin(this.pulsePhase) * 0.15;

      // Mouse interaction — gentle push
      if (mouse.x !== null && mouse.y !== null) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          const angle = Math.atan2(dy, dx);
          this.x += Math.cos(angle) * force * 1.5;
          this.y += Math.sin(angle) * force * 1.5;
        }
      }
    }

    draw() {
      const color = this.useAltColor ? CONFIG.particleColorAlt : CONFIG.particleColor;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${this.currentOpacity})`;
      ctx.fill();

      // Glow effect
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius * 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${this.currentOpacity * 0.08})`;
      ctx.fill();
    }
  }

  // ─── Initialize particles ───
  function initParticleArray() {
    particles = [];
    for (let i = 0; i < CONFIG.particleCount; i++) {
      particles.push(new Particle());
    }
  }

  // ─── Draw connections ───
  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < CONFIG.connectionDistance) {
          const opacity = CONFIG.connectionOpacity * (1 - dist / CONFIG.connectionDistance);
          const c = CONFIG.connectionColor;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${opacity})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }

      // Mouse connections
      if (mouse.x !== null && mouse.y !== null) {
        const dx = particles[i].x - mouse.x;
        const dy = particles[i].y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < CONFIG.mouseConnectionDistance) {
          const opacity = CONFIG.mouseConnectionOpacity * (1 - dist / CONFIG.mouseConnectionDistance);
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(0, 229, 255, ${opacity})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
  }

  // ─── Animation loop ───
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((particle) => {
      particle.update();
      particle.draw();
    });

    drawConnections();
    animationId = requestAnimationFrame(animate);
  }

  // ─── Start ───
  resize();
  animate();

  // ─── Handle resize (debounced) ───
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(resize, 200);
  });

  // ─── Cleanup on page unload ───
  window.addEventListener('beforeunload', () => {
    if (animationId) cancelAnimationFrame(animationId);
  });
}
