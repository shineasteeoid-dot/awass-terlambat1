/**
 * SCHOOL SURVIVAL - UI & Screen Controller
 * Wires Main Menu, Gameplay HUD, Pause Overlay, Sound Settings, Game Over, and Leaderboard.
 */
(function (global) {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const {
      CONFIG,
      Sprites,
      SoundManager,
      LeaderboardService,
      SchoolSurvivalGame
    } = global.SchoolSurvival;

    const { STORAGE_KEYS, ITEMS, GAMEPLAY } = CONFIG;

    // Instantiate core services
    const sound = new SoundManager();
    const leaderboard = new LeaderboardService();

    // DOM elements
    const canvas = document.getElementById('gameCanvas');
    const screens = {
      menu: document.getElementById('menuScreen'),
      hud: document.getElementById('hudBar'),
      pause: document.getElementById('pauseScreen'),
      gameOver: document.getElementById('gameOverScreen'),
      leaderboard: document.getElementById('leaderboardScreen'),
      soundModal: document.getElementById('soundModal')
    };

    const el = {
      usernameInput: document.getElementById('usernameInput'),
      usernameHint: document.getElementById('usernameHint'),
      menuHighScore: document.getElementById('menuHighScore'),
      playBtn: document.getElementById('playBtn'),
      leaderboardBtn: document.getElementById('leaderboardBtn'),
      soundSettingsBtn: document.getElementById('soundSettingsBtn'),
      itemGuideGood: document.getElementById('itemGuideGood'),
      itemGuideBad: document.getElementById('itemGuideBad'),

      // HUD
      hudScore: document.getElementById('hudScore'),
      hudHighScore: document.getElementById('hudHighScore'),
      hudLives: document.getElementById('hudLives'),
      hudLevel: document.getElementById('hudLevel'),
      hudMuteBtn: document.getElementById('hudMuteBtn'),
      hudPauseBtn: document.getElementById('hudPauseBtn'),
      touchHint: document.getElementById('touchHint'),

      // Pause
      resumeBtn: document.getElementById('resumeBtn'),
      pauseRestartBtn: document.getElementById('pauseRestartBtn'),
      pauseSoundBtn: document.getElementById('pauseSoundBtn'),
      pauseMenuBtn: document.getElementById('pauseMenuBtn'),

      // Game Over
      finalScore: document.getElementById('finalScore'),
      finalHighScore: document.getElementById('finalHighScore'),
      newHighBadge: document.getElementById('newHighBadge'),
      submitStatus: document.getElementById('submitStatus'),
      playAgainBtn: document.getElementById('playAgainBtn'),
      goLeaderboardBtn: document.getElementById('goLeaderboardBtn'),
      goMenuBtn: document.getElementById('goMenuBtn'),

      // Sound Modal
      muteToggle: document.getElementById('muteToggle'),
      musicToggle: document.getElementById('musicToggle'),
      sfxToggle: document.getElementById('sfxToggle'),
      closeSoundBtn: document.getElementById('closeSoundBtn'),

      // Leaderboard
      lbBackBtn: document.getElementById('lbBackBtn'),
      lbRefreshBtn: document.getElementById('lbRefreshBtn'),
      lbModeBadge: document.getElementById('lbModeBadge'),
      lbStatusBanner: document.getElementById('lbStatusBanner'),
      lbListBody: document.getElementById('lbListBody'),
      lbConfigToggleBtn: document.getElementById('lbConfigToggleBtn'),
      lbConfigPanel: document.getElementById('lbConfigPanel'),
      sbUrlInput: document.getElementById('sbUrlInput'),
      sbAnonInput: document.getElementById('sbAnonInput'),
      sbSaveBtn: document.getElementById('sbSaveBtn'),
      sbClearBtn: document.getElementById('sbClearBtn')
    };

    let currentUsername = loadSavedUsername();
    let touchHintTimer = null;
    let lastLeaderboardReturn = 'menu';

    // Initialize Game Engine
    const game = new SchoolSurvivalGame(canvas, sound, {
      onHudUpdate: renderHud,
      onStateChange: handleGameStateChange,
      onGameOver: handleGameOver
    });

    function loadSavedUsername() {
      try {
        return localStorage.getItem(STORAGE_KEYS.USERNAME) || '';
      } catch (_) {
        return '';
      }
    }

    function saveUsername(name) {
      try {
        localStorage.setItem(STORAGE_KEYS.USERNAME, name);
      } catch (_) {}
    }

    function showOnlyOverlay(activeKey) {
      screens.menu.classList.toggle('hidden', activeKey !== 'menu');
      screens.pause.classList.toggle('hidden', activeKey !== 'pause');
      screens.gameOver.classList.toggle('hidden', activeKey !== 'gameOver');
      screens.leaderboard.classList.toggle('hidden', activeKey !== 'leaderboard');
      screens.hud.classList.toggle('hidden', activeKey === 'menu' || activeKey === 'leaderboard');
    }

    function handleGameStateChange(state) {
      if (state === 'MENU') {
        el.menuHighScore.textContent = game.highScore;
        showOnlyOverlay('menu');
      } else if (state === 'PLAYING') {
        showOnlyOverlay(null);
      } else if (state === 'PAUSED') {
        showOnlyOverlay('pause');
      } else if (state === 'GAMEOVER') {
        showOnlyOverlay('gameOver');
      }
    }

    function renderHud({ score, highScore, lives, level }) {
      el.hudScore.textContent = score;
      el.hudHighScore.textContent = highScore;
      el.hudLevel.textContent = `LV ${level}`;
      el.menuHighScore.textContent = highScore;

      // Render crisp pixel hearts
      el.hudLives.innerHTML = '';
      for (let i = 0; i < GAMEPLAY.STARTING_LIVES; i++) {
        const filled = i < lives;
        const heartCanvas = Sprites.getHeartSprite(filled);
        const img = document.createElement('img');
        img.src = heartCanvas.toDataURL();
        img.alt = filled ? 'Life' : 'Lost life';
        img.className = filled ? 'heart-icon active' : 'heart-icon lost';
        el.hudLives.appendChild(img);
      }
    }

    function syncSoundUI() {
      const muted = sound.muted;
      el.muteToggle.checked = muted;
      el.musicToggle.checked = sound.musicEnabled;
      el.sfxToggle.checked = sound.sfxEnabled;

      el.hudMuteBtn.textContent = muted ? '🔇' : '🔊';
      el.hudMuteBtn.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
      el.hudMuteBtn.title = muted ? 'Unmute Sound' : 'Mute Sound';
    }

    function buildItemLegend() {
      Sprites.initSprites();
      const appendChips = (container, category) => {
        container.innerHTML = '';
        Object.values(ITEMS)
          .filter((it) => it.category === category)
          .forEach((item) => {
            const chip = document.createElement('div');
            chip.className = `legend-chip ${category}`;

            const icon = document.createElement('img');
            icon.src = Sprites.getItemSprite(item.id).toDataURL();
            icon.alt = item.name;
            icon.className = 'legend-icon';

            const label = document.createElement('span');
            label.textContent =
              category === 'good' ? `${item.name} +${item.points}` : `${item.name} -1 ❤️`;

            chip.appendChild(icon);
            chip.appendChild(label);
            container.appendChild(chip);
          });
      };
      appendChips(el.itemGuideGood, 'good');
      appendChips(el.itemGuideBad, 'bad');
    }

    function validateAndStartGame() {
      const raw = el.usernameInput.value.trim();
      if (!raw) {
        el.usernameHint.textContent = 'Please enter your student name first!';
        el.usernameHint.classList.add('error');
        el.usernameInput.focus();
        return;
      }
      el.usernameHint.textContent = 'Saved for online Top 10 leaderboard';
      el.usernameHint.classList.remove('error');

      currentUsername = leaderboard.sanitizeUsername(raw);
      el.usernameInput.value = currentUsername;
      saveUsername(currentUsername);

      sound.playClick();
      game.startNewGame();
      showTouchHintBriefly();
    }

    function showTouchHintBriefly() {
      if (touchHintTimer) clearTimeout(touchHintTimer);
      el.touchHint.classList.remove('hidden');
      touchHintTimer = setTimeout(() => {
        el.touchHint.classList.add('hidden');
      }, 3600);
    }

    async function handleGameOver({ score, highScore, isNewHighScore }) {
      el.finalScore.textContent = score;
      el.finalHighScore.textContent = highScore;
      el.menuHighScore.textContent = highScore;
      el.newHighBadge.classList.toggle('hidden', !isNewHighScore);

      el.submitStatus.textContent = 'Submitting score...';
      el.submitStatus.className = 'submit-status pending';

      const result = await leaderboard.submitScore(currentUsername, score);
      el.submitStatus.textContent = result.message;
      el.submitStatus.className = `submit-status ${result.ok ? 'success' : 'offline'}`;
    }

    async function openLeaderboard(returnTarget) {
      lastLeaderboardReturn = returnTarget || 'menu';
      sound.playClick();
      showOnlyOverlay('leaderboard');

      const creds = leaderboard.getCredentials();
      el.sbUrlInput.value = creds.url;
      el.sbAnonInput.value = creds.anonKey;

      await refreshLeaderboard();
    }

    async function refreshLeaderboard() {
      el.lbListBody.innerHTML = '<tr><td colspan="4" class="lb-empty">Loading scores...</td></tr>';
      el.lbStatusBanner.classList.add('hidden');

      const res = await leaderboard.fetchTopScores();
      if (res.mode === 'online') {
        el.lbModeBadge.textContent = 'ONLINE · SUPABASE';
        el.lbModeBadge.className = 'mode-badge online';
      } else if (res.mode === 'offline') {
        el.lbModeBadge.textContent = 'OFFLINE · LOCAL';
        el.lbModeBadge.className = 'mode-badge offline';
      } else {
        el.lbModeBadge.textContent = 'LOCAL MODE';
        el.lbModeBadge.className = 'mode-badge local';
      }

      if (res.error || res.notice) {
        el.lbStatusBanner.textContent = res.error || res.notice;
        el.lbStatusBanner.className = `lb-banner ${res.error ? 'error' : 'info'}`;
        el.lbStatusBanner.classList.remove('hidden');
      }

      if (!res.entries || res.entries.length === 0) {
        el.lbListBody.innerHTML =
          '<tr><td colspan="4" class="lb-empty">No scores yet. Play a round to claim #1!</td></tr>';
        return;
      }

      el.lbListBody.innerHTML = '';
      res.entries.forEach((entry, index) => {
        const rank = index + 1;
        const tr = document.createElement('tr');
        if (
          currentUsername &&
          String(entry.username).toLowerCase() === currentUsername.toLowerCase()
        ) {
          tr.classList.add('is-me');
        }

        const rankCell = document.createElement('td');
        rankCell.className = 'col-rank';
        const badge = document.createElement('span');
        badge.className = `rank-pill rank-${rank <= 3 ? rank : 'other'}`;
        badge.textContent = `#${rank}`;
        rankCell.appendChild(badge);

        const nameCell = document.createElement('td');
        nameCell.className = 'col-name';
        nameCell.textContent = entry.username || 'Student';

        const scoreCell = document.createElement('td');
        scoreCell.className = 'col-score';
        scoreCell.textContent = String(entry.score ?? 0);

        const dateCell = document.createElement('td');
        dateCell.className = 'col-date';
        dateCell.textContent = formatShortDate(entry.created_at);

        tr.appendChild(rankCell);
        tr.appendChild(nameCell);
        tr.appendChild(scoreCell);
        tr.appendChild(dateCell);
        el.lbListBody.appendChild(tr);
      });
    }

    function formatShortDate(iso) {
      if (!iso) return '—';
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '—';
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    }

    // Event bindings
    el.usernameInput.value = currentUsername;
    el.usernameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        validateAndStartGame();
      }
    });

    el.playBtn.addEventListener('click', validateAndStartGame);
    el.leaderboardBtn.addEventListener('click', () => openLeaderboard('menu'));

    el.soundSettingsBtn.addEventListener('click', () => {
      sound.playClick();
      syncSoundUI();
      screens.soundModal.classList.remove('hidden');
    });

    el.pauseSoundBtn.addEventListener('click', () => {
      sound.playClick();
      syncSoundUI();
      screens.soundModal.classList.remove('hidden');
    });

    el.closeSoundBtn.addEventListener('click', () => {
      sound.playClick();
      screens.soundModal.classList.add('hidden');
    });

    screens.soundModal.addEventListener('click', (e) => {
      if (e.target === screens.soundModal) {
        screens.soundModal.classList.add('hidden');
      }
    });

    el.muteToggle.addEventListener('change', () => {
      sound.muted = el.muteToggle.checked;
      sound._savePrefs();
      syncSoundUI();
      if (!sound.muted) sound.playClick();
    });

    el.musicToggle.addEventListener('change', () => {
      sound.setMusicEnabled(el.musicToggle.checked);
      sound.playClick();
    });

    el.sfxToggle.addEventListener('change', () => {
      sound.setSfxEnabled(el.sfxToggle.checked);
      sound.playClick();
    });

    el.hudMuteBtn.addEventListener('click', () => {
      sound.toggleMute();
      syncSoundUI();
      if (!sound.muted) sound.playClick();
    });

    el.hudPauseBtn.addEventListener('click', () => {
      sound.playClick();
      if (game.state === 'PLAYING') game.pause();
      else if (game.state === 'PAUSED') game.resume();
    });

    el.resumeBtn.addEventListener('click', () => {
      sound.playClick();
      game.resume();
    });

    el.pauseRestartBtn.addEventListener('click', () => {
      sound.playClick();
      game.startNewGame();
    });

    el.pauseMenuBtn.addEventListener('click', () => {
      sound.playClick();
      game.returnToMenu();
    });

    el.playAgainBtn.addEventListener('click', () => {
      sound.playClick();
      game.startNewGame();
      showTouchHintBriefly();
    });

    el.goLeaderboardBtn.addEventListener('click', () => openLeaderboard('gameOver'));
    el.goMenuBtn.addEventListener('click', () => {
      sound.playClick();
      game.returnToMenu();
    });

    el.lbBackBtn.addEventListener('click', () => {
      sound.playClick();
      if (lastLeaderboardReturn === 'gameOver') {
        showOnlyOverlay('gameOver');
      } else {
        game.returnToMenu();
      }
    });

    el.lbRefreshBtn.addEventListener('click', () => {
      sound.playClick();
      refreshLeaderboard();
    });

    el.lbConfigToggleBtn.addEventListener('click', () => {
      sound.playClick();
      el.lbConfigPanel.classList.toggle('hidden');
    });

    el.sbSaveBtn.addEventListener('click', async () => {
      sound.playClick();
      leaderboard.setCustomCredentials(el.sbUrlInput.value, el.sbAnonInput.value);
      el.lbConfigPanel.classList.add('hidden');
      await refreshLeaderboard();
    });

    el.sbClearBtn.addEventListener('click', async () => {
      sound.playClick();
      el.sbUrlInput.value = '';
      el.sbAnonInput.value = '';
      leaderboard.setCustomCredentials('', '');
      await refreshLeaderboard();
    });

    // Boot UI & start animation loop
    buildItemLegend();
    syncSoundUI();
    renderHud({
      score: 0,
      highScore: game.highScore,
      lives: GAMEPLAY.STARTING_LIVES,
      level: 1
    });
    showOnlyOverlay('menu');
    game.startLoop();
  });
})(window);
