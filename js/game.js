/**
 * SCHOOL SURVIVAL - Core 2D Canvas Game Engine
 * Uses requestAnimationFrame + delta time, fair progressive spawning,
 * accurate AABB collision, particles, and keyboard + touch-drag controls.
 */
(function (global) {
  'use strict';

  const { CONFIG, Sprites, SchoolBackground } = global.SchoolSurvival;
  const { CANVAS_WIDTH, CANVAS_HEIGHT, PLAYER, GAMEPLAY, ITEMS, STORAGE_KEYS } = CONFIG;

  const GOOD_KEYS = Object.keys(ITEMS).filter((k) => ITEMS[k].category === 'good');
  const BAD_KEYS = Object.keys(ITEMS).filter((k) => ITEMS[k].category === 'bad');

  class SchoolSurvivalGame {
    constructor(canvas, soundManager, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;
      this.sound = soundManager;
      this.callbacks = callbacks || {};

      this.background = new SchoolBackground(CANVAS_WIDTH, CANVAS_HEIGHT);
      Sprites.initSprites();

      this.state = 'MENU'; // MENU | PLAYING | PAUSED | GAMEOVER
      this.highScore = this._loadHighScore();
      this.score = 0;
      this.lives = GAMEPLAY.STARTING_LIVES;
      this.level = 1;

      this.player = {
        x: (CANVAS_WIDTH - PLAYER.WIDTH) / 2,
        y: CANVAS_HEIGHT - PLAYER.GROUND_OFFSET - PLAYER.HEIGHT + 8,
        width: PLAYER.WIDTH,
        height: PLAYER.HEIGHT,
        facing: 1, // 1 right, -1 left
        animState: 'idle',
        animTimer: 0,
        expressionTimer: 0
      };

      this.items = [];
      this.particles = [];
      this.popups = [];

      this.spawnTimer = 0.6;
      this.lastGoodSpawnX = CANVAS_WIDTH / 2;
      this.shakeTimer = 0;
      this.damageFlashTimer = 0;
      this.elapsedTime = 0;

      // Input state
      this.keys = { left: false, right: false };
      this.touch = { active: false, pointerId: null, startCanvasX: 0, playerStartX: 0 };

      this._rafId = null;
      this._lastFrameTime = 0;

      this._bindInputs();
      this._emitHud();
    }

    _loadHighScore() {
      try {
        const val = parseInt(localStorage.getItem(STORAGE_KEYS.HIGH_SCORE) || '0', 10);
        return Number.isFinite(val) && val > 0 ? val : 0;
      } catch (_) {
        return 0;
      }
    }

    _saveHighScore(val) {
      try {
        localStorage.setItem(STORAGE_KEYS.HIGH_SCORE, String(val));
      } catch (_) {
        // Ignore storage error
      }
    }

    _bindInputs() {
      this._onKeyDown = (e) => {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          this.keys.left = true;
          if (this.state === 'PLAYING') e.preventDefault();
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          this.keys.right = true;
          if (this.state === 'PLAYING') e.preventDefault();
        } else if (e.code === 'Escape' || e.code === 'KeyP') {
          if (this.state === 'PLAYING') {
            this.pause();
          } else if (this.state === 'PAUSED') {
            this.resume();
          }
        }
      };

      this._onKeyUp = (e) => {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          this.keys.left = false;
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          this.keys.right = false;
        }
      };

      this._onBlur = () => {
        this.keys.left = false;
        this.keys.right = false;
        this.touch.active = false;
        if (this.state === 'PLAYING') {
          this.pause();
        }
      };

      global.addEventListener('keydown', this._onKeyDown);
      global.addEventListener('keyup', this._onKeyUp);
      global.addEventListener('blur', this._onBlur);

      // Unified Pointer Events (handles mobile touch & drag + mouse drag seamlessly)
      const toCanvasX = (clientX) => {
        const rect = this.canvas.getBoundingClientRect();
        if (!rect.width) return CANVAS_WIDTH / 2;
        return ((clientX - rect.left) / rect.width) * CANVAS_WIDTH;
      };

      this.canvas.addEventListener('pointerdown', (e) => {
        if (this.state !== 'PLAYING') return;
        this.sound.unlock();
        this.touch.active = true;
        this.touch.pointerId = e.pointerId;
        this.touch.startCanvasX = toCanvasX(e.clientX);
        this.touch.playerStartX = this.player.x;
        if (this.canvas.setPointerCapture) {
          try {
            this.canvas.setPointerCapture(e.pointerId);
          } catch (_) {}
        }
      });

      this.canvas.addEventListener('pointermove', (e) => {
        if (!this.touch.active || this.state !== 'PLAYING') return;
        if (this.touch.pointerId !== null && e.pointerId !== this.touch.pointerId) return;
        const currentX = toCanvasX(e.clientX);
        const deltaX = currentX - this.touch.startCanvasX;
        const prevX = this.player.x;
        const nextX = this._clampPlayerX(this.touch.playerStartX + deltaX);
        this.player.x = nextX;

        if (Math.abs(nextX - prevX) > 0.6) {
          this.player.facing = nextX > prevX ? 1 : -1;
          if (this.player.expressionTimer <= 0) {
            this.player.animState = 'walk';
          }
        }
      });

      const endTouch = (e) => {
        if (this.touch.pointerId !== null && e.pointerId !== this.touch.pointerId) return;
        this.touch.active = false;
        this.touch.pointerId = null;
      };
      this.canvas.addEventListener('pointerup', endTouch);
      this.canvas.addEventListener('pointercancel', endTouch);
    }

    _clampPlayerX(x) {
      const minX = 4;
      const maxX = CANVAS_WIDTH - this.player.width - 4;
      return Math.max(minX, Math.min(maxX, x));
    }

    startLoop() {
      if (this._rafId) return;
      this._lastFrameTime = performance.now();
      const tick = (now) => {
        const dt = Math.max(0, Math.min((now - this._lastFrameTime) / 1000, 0.05));
        this._lastFrameTime = now;
        this.update(dt);
        this.render();
        this._rafId = global.requestAnimationFrame(tick);
      };
      this._rafId = global.requestAnimationFrame(tick);
    }

    startNewGame() {
      this.score = 0;
      this.lives = GAMEPLAY.STARTING_LIVES;
      this.level = 1;
      this.items = [];
      this.particles = [];
      this.popups = [];
      this.spawnTimer = 0.45;
      this.lastGoodSpawnX = CANVAS_WIDTH / 2;
      this.shakeTimer = 0;
      this.damageFlashTimer = 0;
      this.keys.left = false;
      this.keys.right = false;
      this.touch.active = false;

      this.player.x = (CANVAS_WIDTH - this.player.width) / 2;
      this.player.facing = 1;
      this.player.animState = 'idle';
      this.player.expressionTimer = 0;

      this.state = 'PLAYING';
      this.sound.startMusic();
      this._emitHud();
      if (this.callbacks.onStateChange) this.callbacks.onStateChange('PLAYING');
    }

    pause() {
      if (this.state !== 'PLAYING') return;
      this.state = 'PAUSED';
      this.keys.left = false;
      this.keys.right = false;
      this.touch.active = false;
      if (this.callbacks.onStateChange) this.callbacks.onStateChange('PAUSED');
    }

    resume() {
      if (this.state !== 'PAUSED') return;
      this.state = 'PLAYING';
      this._lastFrameTime = performance.now();
      if (this.callbacks.onStateChange) this.callbacks.onStateChange('PLAYING');
    }

    returnToMenu() {
      this.state = 'MENU';
      this.items = [];
      this.particles = [];
      this.popups = [];
      this.sound.stopMusic();
      if (this.callbacks.onStateChange) this.callbacks.onStateChange('MENU');
    }

    getDifficultyStats() {
      const steps = Math.floor(this.score / 10);
      const fallSpeed = Math.min(
        GAMEPLAY.MAX_FALL_SPEED,
        GAMEPLAY.BASE_FALL_SPEED + steps * GAMEPLAY.SPEED_PER_10_POINTS
      );
      const spawnInterval = Math.max(
        GAMEPLAY.MIN_SPAWN_INTERVAL,
        GAMEPLAY.BASE_SPAWN_INTERVAL - steps * GAMEPLAY.INTERVAL_REDUCTION_PER_10_POINTS
      );
      // Bad item ratio starts gentle (24%) and scales up fairly to 40%
      const badRatio = Math.min(0.4, 0.24 + steps * 0.008);
      const level = 1 + Math.floor(this.score / 50);
      return { fallSpeed, spawnInterval, badRatio, level };
    }

    update(dt) {
      this.elapsedTime += dt;

      if (this.state === 'MENU' || this.state === 'GAMEOVER') {
        this.background.update(dt);
        this.player.animTimer += dt;
        return;
      }

      if (this.state !== 'PLAYING') {
        return;
      }

      this.background.update(dt);
      this.player.animTimer += dt;

      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.damageFlashTimer > 0) this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);

      // Player keyboard movement
      let moveDir = 0;
      if (this.keys.left) moveDir -= 1;
      if (this.keys.right) moveDir += 1;

      if (moveDir !== 0) {
        this.player.x = this._clampPlayerX(this.player.x + moveDir * PLAYER.SPEED * dt);
        this.player.facing = moveDir;
      }

      // Expression / animation state
      if (this.player.expressionTimer > 0) {
        this.player.expressionTimer -= dt;
        if (this.player.expressionTimer <= 0) {
          this.player.animState = moveDir !== 0 ? 'walk' : 'idle';
        }
      } else {
        this.player.animState = moveDir !== 0 || this.touch.active ? 'walk' : 'idle';
      }

      // Difficulty & spawning
      const diff = this.getDifficultyStats();
      if (diff.level !== this.level) {
        this.level = diff.level;
        this._addPopup(CANVAS_WIDTH / 2, 160, `LEVEL ${this.level}!`, '#fef08a', 18);
        this._emitHud();
      }

      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.items.length < GAMEPLAY.MAX_ACTIVE_ITEMS) {
        this._spawnItem(diff);
        this.spawnTimer = diff.spawnInterval * (0.88 + Math.random() * 0.24);
      }

      // Player hitbox (slightly inset for fair arcade feel)
      const pBox = {
        x: this.player.x + PLAYER.HITBOX_INSET_X,
        y: this.player.y + PLAYER.HITBOX_INSET_Y,
        w: this.player.width - PLAYER.HITBOX_INSET_X * 2,
        h: this.player.height - PLAYER.HITBOX_INSET_Y
      };
      const floorY = CANVAS_HEIGHT - 44;

      // Update falling objects
      for (let i = this.items.length - 1; i >= 0; i--) {
        const item = this.items[i];
        item.y += item.vy * dt;
        item.wobblePhase += dt * 4;

        const iBox = {
          x: item.x + 5,
          y: item.y + 5,
          w: item.size - 10,
          h: item.size - 10
        };

        // Check player catch/hit collision
        if (this._rectsOverlap(pBox, iBox)) {
          this.items.splice(i, 1);
          if (item.category === 'good') {
            this._handleCatchGood(item);
          } else {
            this._handleHitBad(item);
          }
          if (this.state !== 'PLAYING') return;
          continue;
        }

        // Check floor miss
        if (item.y + item.size >= floorY) {
          this.items.splice(i, 1);
          if (item.category === 'good') {
            this._handleMissGood(item, floorY);
            if (this.state !== 'PLAYING') return;
          } else {
            // Missing bad items has NO penalty
            this._spawnParticles(item.x + item.size / 2, floorY - 4, '#cbd5e1', 5);
          }
        }
      }

      // Update particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 320 * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }

      // Update floating popups
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.y += pop.vy * dt;
        pop.life -= dt;
        if (pop.life <= 0) this.popups.splice(i, 1);
      }
    }

    _pickWeightedItem(keys) {
      let total = 0;
      for (const k of keys) total += ITEMS[k].weight;
      let r = Math.random() * total;
      for (const k of keys) {
        r -= ITEMS[k].weight;
        if (r <= 0) return ITEMS[k];
      }
      return ITEMS[keys[0]];
    }

    _spawnItem(diff) {
      const isBad = Math.random() < diff.badRatio;
      const def = this._pickWeightedItem(isBad ? BAD_KEYS : GOOD_KEYS);
      const margin = 16;
      const maxX = CANVAS_WIDTH - def.size - margin;

      // Pick a fair random X that avoids impossible clusters
      let spawnX = margin + Math.random() * (maxX - margin);
      for (let attempt = 0; attempt < 6; attempt++) {
        let candidate = margin + Math.random() * (maxX - margin);
        if (!isBad) {
          // Keep consecutive good items reasonably reachable by player speed
          const maxReach = Math.max(190, PLAYER.SPEED * diff.spawnInterval * 0.92);
          const minReachX = Math.max(margin, this.lastGoodSpawnX - maxReach);
          const maxReachX = Math.min(maxX, this.lastGoodSpawnX + maxReach);
          candidate = minReachX + Math.random() * (maxReachX - minReachX);
        }

        const tooClose = this.items.some(
          (other) => other.y < 140 && Math.abs(other.x - candidate) < GAMEPLAY.MIN_HORIZONTAL_SEPARATION
        );
        spawnX = candidate;
        if (!tooClose) break;
      }

      if (!isBad) {
        this.lastGoodSpawnX = spawnX;
      }

      const speedJitter = 0.92 + Math.random() * 0.16;
      this.items.push({
        id: def.id,
        name: def.name,
        category: def.category,
        points: def.points,
        size: def.size,
        color: def.color,
        x: spawnX,
        y: -def.size - 8,
        vy: diff.fallSpeed * def.speedMult * speedJitter,
        wobblePhase: Math.random() * Math.PI * 2
      });
    }

    _rectsOverlap(a, b) {
      return (
        a.x < b.x + b.w &&
        a.x + a.w > b.x &&
        a.y < b.y + b.h &&
        a.y + a.h > b.y
      );
    }

    _handleCatchGood(item) {
      this.score += item.points;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        this._saveHighScore(this.highScore);
      }

      this.player.animState = 'happy';
      this.player.expressionTimer = 0.32;
      this.sound.playCatch(item.points);

      const cx = item.x + item.size / 2;
      const cy = item.y + item.size / 2;
      this._spawnParticles(cx, cy, item.color, 10);
      this._addPopup(cx, cy - 8, `+${item.points}`, '#fef08a', 15);
      this._emitHud();
    }

    _handleHitBad(item) {
      this._loseLife('bad', item.x + item.size / 2, item.y + item.size / 2, `${item.name}! -1`);
    }

    _handleMissGood(item, floorY) {
      this._loseLife('miss', item.x + item.size / 2, floorY - 12, 'MISSED! -1');
    }

    _loseLife(reason, fxX, fxY, label) {
      this.lives = Math.max(0, this.lives - 1);
      this.player.animState = 'hurt';
      this.player.expressionTimer = GAMEPLAY.INVULN_FLASH_DURATION;
      this.shakeTimer = 0.25;
      this.damageFlashTimer = 0.22;

      this._spawnParticles(fxX, fxY, '#ef4444', 12);
      this._addPopup(Math.max(70, Math.min(CANVAS_WIDTH - 70, fxX)), fxY - 10, label, '#fecaca', 13);
      this._emitHud();

      if (this.lives <= 0) {
        this._triggerGameOver();
      } else {
        this.sound.playLoseLife(reason);
      }
    }

    _triggerGameOver() {
      this.state = 'GAMEOVER';
      this.keys.left = false;
      this.keys.right = false;
      this.touch.active = false;
      this.sound.playGameOver();

      const prevHigh = this._loadHighScore();
      const isNewHighScore = this.score > 0 && this.score >= prevHigh && this.score === this.highScore;
      this._saveHighScore(this.highScore);

      if (this.callbacks.onStateChange) this.callbacks.onStateChange('GAMEOVER');
      if (this.callbacks.onGameOver) {
        this.callbacks.onGameOver({
          score: this.score,
          highScore: this.highScore,
          isNewHighScore
        });
      }
    }

    _spawnParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 60 + Math.random() * 140;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 80,
          size: 4 + Math.floor(Math.random() * 4),
          color,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6
        });
      }
    }

    _addPopup(x, y, text, color, size) {
      this.popups.push({
        x,
        y,
        vy: -55,
        text,
        color,
        size: size || 14,
        life: 0.85,
        maxLife: 0.85
      });
    }

    _emitHud() {
      if (this.callbacks.onHudUpdate) {
        this.callbacks.onHudUpdate({
          score: this.score,
          highScore: this.highScore,
          lives: this.lives,
          level: this.level
        });
      }
    }

    render() {
      const ctx = this.ctx;
      ctx.save();

      // Subtle screen shake on damage
      if (this.shakeTimer > 0) {
        const mag = 6 * (this.shakeTimer / 0.25);
        const sx = (Math.random() - 0.5) * mag * 2;
        const sy = (Math.random() - 0.5) * mag * 2;
        ctx.translate(sx, sy);
      }

      // 1. Animated school background
      this.background.draw(ctx, this.level);

      // 2. Falling items
      for (const item of this.items) {
        const sprite = Sprites.getItemSprite(item.id);
        const cx = Math.round(item.x + item.size / 2);
        const cy = Math.round(item.y + item.size / 2);

        ctx.save();
        ctx.translate(cx, cy);
        if (item.id === 'late_bell') {
          ctx.rotate(Math.sin(item.wobblePhase * 2.5) * 0.16);
        } else if (item.category === 'good') {
          ctx.rotate(Math.sin(item.wobblePhase) * 0.06);
        }

        // Subtle aura to distinguish good vs dangerous items at a glance
        if (item.category === 'bad') {
          ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
          ctx.beginPath();
          ctx.arc(0, 0, item.size * 0.52, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
          ctx.beginPath();
          ctx.arc(0, 0, item.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.drawImage(sprite, -item.size / 2, -item.size / 2, item.size, item.size);
        ctx.restore();
      }

      // 3. Student player character
      if (this.state === 'PLAYING' || this.state === 'PAUSED' || this.state === 'MENU') {
        const pSprite = Sprites.getStudentSprite(this.player.animState, this.player.animTimer);
        const px = Math.round(this.player.x);
        const py = Math.round(this.player.y);

        // Ground shadow
        ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
        ctx.fillRect(px + 10, py + this.player.height - 4, this.player.width - 20, 6);

        // Hurt blink effect
        const blinkSkip =
          this.player.animState === 'hurt' && Math.floor(this.elapsedTime * 20) % 2 === 0;
        if (!blinkSkip) {
          ctx.save();
          if (this.player.facing < 0) {
            ctx.translate(px + this.player.width, py);
            ctx.scale(-1, 1);
            ctx.drawImage(pSprite, 0, 0, this.player.width, this.player.height);
          } else {
            ctx.drawImage(pSprite, px, py, this.player.width, this.player.height);
          }
          ctx.restore();
        }
      }

      // 4. Particles
      for (const pt of this.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }
      ctx.globalAlpha = 1;

      // 5. Floating popups
      ctx.textAlign = 'center';
      for (const pop of this.popups) {
        ctx.globalAlpha = Math.min(1, (pop.life / pop.maxLife) * 1.4);
        ctx.font = `bold ${pop.size}px "Press Start 2P", monospace`;
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#111827';
        ctx.strokeText(pop.text, Math.round(pop.x), Math.round(pop.y));
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';

      // 6. Red vignette flash on damage
      if (this.damageFlashTimer > 0) {
        const alpha = (this.damageFlashTimer / 0.22) * 0.28;
        ctx.fillStyle = `rgba(220, 38, 38, ${alpha.toFixed(3)})`;
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      }

      ctx.restore();
    }
  }

  global.SchoolSurvival = global.SchoolSurvival || {};
  global.SchoolSurvival.SchoolSurvivalGame = SchoolSurvivalGame;
})(window);
