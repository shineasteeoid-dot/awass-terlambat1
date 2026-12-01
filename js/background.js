/**
 * SCHOOL SURVIVAL - Animated Pixel-Art School Background
 * Renders a layered schoolyard + classroom atmosphere with smooth ambient animations.
 */
(function (global) {
  'use strict';

  class SchoolBackground {
    constructor(width, height) {
      this.width = width;
      this.height = height;
      this.time = 0;

      // Drifting pixel clouds
      this.clouds = [
        { x: 40, y: 76, speed: 12, scale: 1.0 },
        { x: 240, y: 120, speed: 8.5, scale: 0.85 },
        { x: 380, y: 58, speed: 15, scale: 1.15 }
      ];

      // Floating dust motes / sunlit sparkles
      this.motes = Array.from({ length: 18 }, (_, i) => ({
        x: (i * 37) % width,
        y: 120 + ((i * 53) % (height - 200)),
        size: i % 3 === 0 ? 4 : 3,
        speedY: 7 + (i % 4) * 3,
        phase: i * 0.7
      }));
    }

    update(dt) {
      this.time += dt;
      for (const cloud of this.clouds) {
        cloud.x += cloud.speed * dt;
        if (cloud.x > this.width + 90) {
          cloud.x = -110;
        }
      }
      for (const mote of this.motes) {
        mote.y -= mote.speedY * dt;
        mote.x += Math.sin(this.time * 1.4 + mote.phase) * 8 * dt;
        if (mote.y < 80) {
          mote.y = this.height - 80;
        }
      }
    }

    draw(ctx, difficultyLevel) {
      const w = this.width;
      const h = this.height;
      const p = 4; // pixel block size for crisp retro look

      // 1. Sky gradient subtly warms at higher difficulty levels
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      if (difficultyLevel >= 6) {
        skyGrad.addColorStop(0, '#3b82f6');
        skyGrad.addColorStop(0.55, '#7dd3fc');
        skyGrad.addColorStop(1, '#fde68a');
      } else if (difficultyLevel >= 3) {
        skyGrad.addColorStop(0, '#2563eb');
        skyGrad.addColorStop(0.6, '#60a5fa');
        skyGrad.addColorStop(1, '#bae6fd');
      } else {
        skyGrad.addColorStop(0, '#38bdf8');
        skyGrad.addColorStop(0.55, '#7dd3fc');
        skyGrad.addColorStop(1, '#e0f2fe');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Sun with gentle pulsing pixel rays
      const sunX = w - 66;
      const sunY = 92;
      const sunPulse = Math.sin(this.time * 2) * 3;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.32)';
      ctx.fillRect(sunX - 24 - sunPulse / 2, sunY - 24 - sunPulse / 2, 48 + sunPulse, 48 + sunPulse);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(sunX - 16, sunY - 16, 32, 32);
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(sunX - 10, sunY - 10, 16, 16);

      // 2. Drifting pixel clouds
      for (const cloud of this.clouds) {
        this.drawPixelCloud(ctx, Math.round(cloud.x), Math.round(cloud.y), cloud.scale);
      }

      // 3. Distant green hills
      ctx.fillStyle = '#86efac';
      ctx.fillRect(0, h - 250, w, 120);
      this.drawHill(ctx, 0, h - 270, 220, 44, '#4ade80');
      this.drawHill(ctx, 180, h - 282, 300, 56, '#22c55e');

      // 4. Classic Red-Brick SCHOOL Building (centered background)
      this.drawSchoolBuilding(ctx, w / 2, h - 134, p);

      // 5. Schoolyard trees & bushes swaying gently
      const sway = Math.round(Math.sin(this.time * 2.1) * 2);
      this.drawPixelTree(ctx, 42 + sway, h - 188);
      this.drawPixelTree(ctx, w - 42 - sway, h - 188);

      // 6. Subtle Classroom Window / Desk framing on bottom edges
      this.drawClassroomForeground(ctx, w, h);

      // 7. Soft sunlit motes
      for (const mote of this.motes) {
        const alpha = 0.28 + 0.22 * Math.sin(this.time * 2.5 + mote.phase);
        ctx.fillStyle = `rgba(255, 253, 214, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(mote.x), Math.round(mote.y), mote.size, mote.size);
      }

      // 8. Schoolyard brick & grass ground where the student walks
      const floorY = h - 52;
      ctx.fillStyle = '#15803d';
      ctx.fillRect(0, floorY - 14, w, 14);
      ctx.fillStyle = '#22c55e';
      for (let gx = 0; gx < w; gx += 16) {
        ctx.fillRect(gx, floorY - 14, 10, 6);
      }

      // Crisp brick schoolyard path
      ctx.fillStyle = '#e7c9a9';
      ctx.fillRect(0, floorY, w, 52);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, floorY, w, 4);

      ctx.fillStyle = '#d6a87c';
      for (let by = floorY + 10; by < h; by += 16) {
        const offset = ((by - floorY) / 16) % 2 === 0 ? 0 : 18;
        for (let bx = offset - 18; bx < w; bx += 36) {
          ctx.fillRect(bx, by, 30, 10);
        }
      }
    }

    drawPixelCloud(ctx, x, y, scale) {
      const s = Math.round(6 * scale);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, y, s * 10, s * 3);
      ctx.fillRect(x + s * 2, y - s * 2, s * 6, s * 2);
      ctx.fillRect(x + s * 4, y - s * 3, s * 3, s);
      ctx.fillStyle = '#dbeafe';
      ctx.fillRect(x + s, y + s * 2, s * 8, s);
    }

    drawHill(ctx, x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y + 16, w, h);
      ctx.fillRect(x + 24, y + 8, w - 48, 12);
      ctx.fillRect(x + 56, y, w - 112, 10);
    }

    drawSchoolBuilding(ctx, cx, baseY, p) {
      const bw = 276;
      const bh = 128;
      const bx = Math.round(cx - bw / 2);
      const by = baseY - bh;

      // Left & right wings
      ctx.fillStyle = '#dc4c3e';
      ctx.fillRect(bx, by + 28, bw, bh - 28);

      // Wing roof trim
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(bx - 4, by + 24, bw + 8, 8);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(bx, by + 16, bw, 8);

      // Center tower
      const tw = 112;
      const tx = Math.round(cx - tw / 2);
      ctx.fillStyle = '#ef5345';
      ctx.fillRect(tx, by - 4, tw, bh + 4);
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(tx - 4, by - 10, tw + 8, 8);

      // Bell belfry & waving red flag
      ctx.fillStyle = '#dc4c3e';
      ctx.fillRect(cx - 24, by - 44, 48, 34);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(cx - 16, by - 36, 32, 22);
      // Golden bell inside belfry (gentle swing)
      const bellSwing = Math.round(Math.sin(this.time * 3.2) * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(cx - 8 + bellSwing, by - 32, 16, 14);
      ctx.fillRect(cx - 11 + bellSwing, by - 20, 22, 4);

      // Roof cap & flag pole
      ctx.fillStyle = '#e7d3b8';
      ctx.fillRect(cx - 28, by - 50, 56, 8);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(cx - 2, by - 82, 4, 32);

      // Animated waving flag
      const wave = Math.round(Math.sin(this.time * 6) * 3);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(cx + 2, by - 80, 14, 12);
      ctx.fillRect(cx + 16, by - 78 + wave, 14, 10);

      // School clock with live ticking hands
      ctx.fillStyle = '#451a03';
      ctx.fillRect(cx - 18, by - 2, 36, 36);
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(cx - 14, by + 2, 28, 28);
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(cx - 2, by + 6, 4, 12);
      const minAngle = this.time * 0.5;
      const mx = Math.round(Math.cos(minAngle) * 8);
      const my = Math.round(Math.sin(minAngle) * 8);
      ctx.fillRect(cx - 1 + mx / 2, by + 15 + my / 2, 4, 4);

      // "SCHOOL" plaque
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(tx + 8, by + 40, tw - 16, 22);
      ctx.fillStyle = '#991b1b';
      ctx.font = 'bold 14px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SCHOOL', cx, by + 57);

      // Center entrance & windows
      ctx.fillStyle = '#93c5fd';
      ctx.fillRect(tx + 14, by + 68, tw - 28, 22);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(cx - 18, by + 96, 36, 32);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(cx - 22, by + 92, 44, 4);

      // Wing windows (3 columns per wing, 2 rows)
      for (const side of [-1, 1]) {
        const startX = side < 0 ? bx + 12 : tx + tw + 10;
        for (let col = 0; col < 3; col++) {
          for (let row = 0; row < 2; row++) {
            const wx = startX + col * 24;
            const wy = by + 40 + row * 34;
            ctx.fillStyle = '#fef3c7';
            ctx.fillRect(wx - 2, wy - 2, 20, 24);
            ctx.fillStyle = '#93c5fd';
            ctx.fillRect(wx, wy, 16, 20);
            ctx.fillStyle = '#dbeafe';
            ctx.fillRect(wx + 2, wy + 2, 5, 10);
          }
        }
      }
      ctx.textAlign = 'left';
    }

    drawPixelTree(ctx, cx, baseY) {
      // Trunk
      ctx.fillStyle = '#78350f';
      ctx.fillRect(cx - 6, baseY, 12, 44);
      // Leafy canopy
      ctx.fillStyle = '#15803d';
      ctx.fillRect(cx - 26, baseY - 34, 52, 36);
      ctx.fillRect(cx - 18, baseY - 48, 36, 16);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(cx - 20, baseY - 30, 34, 24);
      ctx.fillRect(cx - 12, baseY - 42, 22, 14);
      // Cute blossoms
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(cx - 14, baseY - 22, 5, 5);
      ctx.fillRect(cx + 8, baseY - 30, 5, 5);
    }

    drawClassroomForeground(ctx, w, h) {
      // Small wooden school desk & chalkboard props tucked neatly on left/right edges
      const deskY = h - 94;
      // Left classroom desk prop
      ctx.fillStyle = '#92400e';
      ctx.fillRect(8, deskY, 34, 8);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(12, deskY + 8, 4, 22);
      ctx.fillRect(34, deskY + 8, 4, 22);
      // Mini apple on desk
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(18, deskY - 8, 8, 8);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(22, deskY - 11, 4, 3);

      // Right notice board / chalkboard stand prop
      ctx.fillStyle = '#78350f';
      ctx.fillRect(w - 46, deskY - 12, 38, 24);
      ctx.fillStyle = '#14532d';
      ctx.fillRect(w - 42, deskY - 8, 30, 16);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(w - 38, deskY - 2, 16, 2);
      ctx.fillRect(w - 38, deskY + 3, 10, 2);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(w - 29, deskY + 12, 4, 18);
    }
  }

  global.SchoolSurvival = global.SchoolSurvival || {};
  global.SchoolSurvival.SchoolBackground = SchoolBackground;
})(window);
