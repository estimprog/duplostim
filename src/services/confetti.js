const COLORS = ['#ff5d8f', '#ffb703', '#5cc8a1', '#3fa7ff', '#9b6bff', '#ff8a3d', '#ffffff'];

export class Confetti {
  constructor(canvas) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
    this.particles = [];
    this.frame = null;
    this.dpr = 1;
    this.width = 0;
    this.height = 0;
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    this.resize = this.resize.bind(this);
    this.animate = this.animate.bind(this);
    window.addEventListener('resize', this.resize);
    this.resize();
  }

  resize() {
    if (!this.canvas || !this.context) return;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.context.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  burst({ x = this.width / 2, y = this.height * 0.36, count = 130 } = {}) {
    if (this.reducedMotion || !this.context) return;
    for (let i = 0; i < count; i += 1) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.25;
      const speed = 3 + Math.random() * 9;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 3,
        gravity: 0.11 + Math.random() * 0.08,
        drag: 0.988 + Math.random() * 0.008,
        width: 5 + Math.random() * 7,
        height: 4 + Math.random() * 8,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.35,
        life: 100 + Math.random() * 90,
        age: 0,
        shape: Math.random() > 0.25 ? 'rect' : 'circle',
      });
    }
    if (!this.frame) this.frame = requestAnimationFrame(this.animate);
  }

  animate() {
    this.frame = null;
    const ctx = this.context;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);
    for (const particle of this.particles) {
      particle.age += 1;
      particle.vx *= particle.drag;
      particle.vy = particle.vy * particle.drag + particle.gravity;
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.rotation += particle.vr;
      const alpha = Math.max(0, 1 - particle.age / particle.life);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rotation);
      ctx.fillStyle = particle.color;
      if (particle.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, particle.width / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-particle.width / 2, -particle.height / 2, particle.width, particle.height);
      }
      ctx.restore();
    }
    this.particles = this.particles.filter((particle) => particle.age < particle.life);
    if (this.particles.length > 0) {
      this.frame = requestAnimationFrame(this.animate);
    } else {
      ctx.clearRect(0, 0, this.width, this.height);
    }
  }

  destroy() {
    window.removeEventListener('resize', this.resize);
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = null;
    this.particles = [];
  }
}
