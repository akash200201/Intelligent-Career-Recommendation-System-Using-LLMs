(function(){
  const c = document.getElementById('fx');
  if(!c) return;
  const ctx = c.getContext('2d', { alpha: true });

  let w, h, dpr;
  function resize(){
    dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    w = c.width = Math.floor(window.innerWidth * dpr);
    h = c.height = Math.floor(window.innerHeight * dpr);
    c.style.width = Math.floor(w / dpr) + 'px';
    c.style.height = Math.floor(h / dpr) + 'px';
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  const COUNT = Math.min(120, Math.floor((window.innerWidth * window.innerHeight) / 18000));
  const dots = new Array(COUNT).fill(0).map(()=>({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.08 * dpr,
    vy: (Math.random() - 0.5) * 0.08 * dpr,
    r: (Math.random() * 1.4 + 0.6) * dpr,
    hue: 200 + Math.random() * 80
  }));

  function step(){
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation = 'lighter';
    dots.forEach(p=>{
      p.x += p.vx; p.y += p.vy;
      if(p.x < 0) p.x += w; if(p.x >= w) p.x -= w;
      if(p.y < 0) p.y += h; if(p.y >= h) p.y -= h;

      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r*4);
      g.addColorStop(0, `hsla(${p.hue}, 90%, 70%, 0.35)`);
      g.addColorStop(1, 'hsla(0,0%,0%,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r*4, 0, Math.PI*2);
      ctx.fill();

      ctx.fillStyle = `hsla(${p.hue}, 95%, 75%, 0.9)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(step);
  }
  step();
})();
