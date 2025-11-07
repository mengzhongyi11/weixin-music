Page({
  data: {
    clicked: false,
    idleStep: 0,
    clickStep: 0
  },

  async onReady() {
    const res = await new Promise(r => {
      wx.createSelectorQuery().in(this)
        .select('#rabbitCanvas')
        .fields({
          node: true,
          size: true
        })
        .exec(r);
    });
    const canvas = res[0].node;
    console.log(canvas)
    const ctx = canvas.getContext('2d');
    const dpr = wx.getSystemInfoSync().pixelRatio;
    canvas.width = res[0].width * dpr;
    canvas.height = res[0].height * dpr;
    ctx.scale(dpr, dpr);
    this.canvas = canvas;
    this.ctx = ctx;
    console.log(ctx)
    this.animate();
  },

  onClick() {
    this.setData({
      clicked: true,
      clickStep: 0
    });
  },

  drawRabbit(x, y, size, earsUp) {
    const ctx = this.ctx;
    const ear = size * 0.6,
      earW = size * 0.22;

    /* 耳朵 */
    ctx.fillStyle = '#f59696';
    const drawEar = (dx, rot) => {
      ctx.save();
      ctx.translate(x + dx, y - size);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(-earW / 2, 0);
      ctx.quadraticCurveTo(0, -ear, earW / 2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawEar(-size * 0.35, -earsUp);
    drawEar(size * 0.35, earsUp);

    /* 头 */
    const g = ctx.createRadialGradient(x, y - size * 0.1, size * 0.1, x, y, size);
    g.addColorStop(0, '#fff');
    g.addColorStop(1, '#f9c2c2');
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();

    /* 五官 */
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(x - size * 0.3, y - size * 0.1, size * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + size * 0.3, y - size * 0.1, size * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff8a8a';
    ctx.beginPath();
    ctx.arc(x, y + size * 0.25, size * 0.12, 0, Math.PI * 2);
    ctx.fill();
  },

  animate() {
    const {
      clicked,
      idleStep,
      clickStep
    } = this.data;
    const ctx = this.ctx,
      cx = 150,
      cy = 180,
      base = 50;
    ctx.clearRect(0, 0, 300, 300);

    if (clicked) {
      const nod = Math.sin(clickStep * 6) * 0.3;
      const earsBack = Math.abs(Math.sin(clickStep * 6)) * 0.4;
      this.drawRabbit(cx, cy + nod * 25, base, earsBack);
      this.setData({
        clickStep: clickStep + 0.08
      });
      if (clickStep > 3.2) this.setData({
        clicked: false
      });
    } else {
      const earWave = Math.sin(idleStep) * 0.15;
      const noseBob = Math.sin(idleStep * 1.8) * 2;
      this.drawRabbit(cx, cy + noseBob, base, earWave);
      this.setData({
        idleStep: idleStep + 0.025
      });
    }
    this.canvas.requestAnimationFrame(() => this.animate());
  }
});