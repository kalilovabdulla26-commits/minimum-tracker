// Жеңил конфетти (Kahoot сымал майрам эффекти)
window.confetti = (function () {
  let cv, ctx, parts = [], raf = 0;
  const COL = ['#e21b3c', '#1368ce', '#d89e00', '#26890c', '#ffffff', '#ff6f91', '#46178f'];
  function ensure() {
    if (cv) return;
    cv = document.createElement('canvas'); cv.id = 'confetti';
    document.body.appendChild(cv); ctx = cv.getContext('2d'); resize();
    addEventListener('resize', resize);
  }
  function resize() { if (!cv) return; cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }
  function loop() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => p.life > 0);
    parts.forEach(p => {
      p.life--; p.vy += 0.16; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, p.life / 30);
      ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); ctx.restore();
    });
    if (parts.length) raf = requestAnimationFrame(loop); else { raf = 0; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  return function (opts) {
    ensure(); opts = opts || {};
    const n = opts.count || 130, cx = (opts.x != null ? opts.x : 0.5) * innerWidth, cy = (opts.y != null ? opts.y : 0.35) * innerHeight, spread = opts.spread || 13;
    for (let i = 0; i < n; i++) {
      const a = (Math.random() - 0.5) * Math.PI * (opts.wide ? 1.6 : 1), sp = 4 + Math.random() * spread;
      parts.push({ x: cx + (Math.random() - 0.5) * 120, y: cy, vx: Math.sin(a) * sp, vy: -Math.cos(a) * sp - 4, s: 7 + Math.random() * 7, c: COL[(Math.random() * COL.length) | 0], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, life: 90 + Math.random() * 50 });
    }
    if (!raf) raf = requestAnimationFrame(loop);
  };
})();
