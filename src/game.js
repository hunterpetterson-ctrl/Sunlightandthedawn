// Discrete top-layer transition detection for <dialog> / [popover] exit fallback
let supportsDisplayTransitionCache;
function canTransitionDisplay() {
  if (supportsDisplayTransitionCache !== undefined) return supportsDisplayTransitionCache;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransitionCache = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransitionCache;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

const MINOR_ENEMY_SPECS = {
  rat: { w: 36, h: 36, speed: 160, cooldown: 1.8, windup: 0.30, range: 360 },
  spider: { w: 38, h: 38, speed: 132, cooldown: 2.3, windup: 0.38, range: 480 },
  rabbit: { w: 36, h: 42, speed: 138, cooldown: 1.9, windup: 0.32, range: 420 },
  slime: { w: 44, h: 44, speed: 64, cooldown: 2.2, windup: 0.42, range: 460 },
  mushroom: { w: 38, h: 48, speed: 56, cooldown: 2.7, windup: 0.45, range: 440 },
  goblin: { w: 36, h: 56, speed: 112, cooldown: 2.5, windup: 0.35, range: 360 },
  luggage: { w: 42, h: 54, speed: 105, cooldown: 2.2, windup: 0.36, range: 400 },
  trashcan: { w: 38, h: 58, speed: 88, cooldown: 2.5, windup: 0.40, range: 440 },
  cerealbox: { w: 40, h: 60, speed: 96, cooldown: 2.4, windup: 0.40, range: 500 },
  mailman: { w: 36, h: 68, speed: 98, cooldown: 2.2, windup: 0.38, range: 540 },
  joggers: { w: 46, h: 72, speed: 146, cooldown: 2.4, windup: 0.36, range: 460 }
};
window.MINOR_ENEMY_SPECS = MINOR_ENEMY_SPECS;

const CAMPAIGN_SAVE_KEY = 'sunlight_campaign_save_v1';
const RANK_ORDER = { S: 4, A: 3, B: 2, C: 1 };

// Main Game Engine for Sunlight and Dawn: Eclipse of the Cul-de-Sac (V2 SNES/Zelda/TMNT Overhaul)
class SunlightGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.width = 1280;
    this.height = 720;
    this.canvas.width = this.width;
    this.canvas.height = this.height;

    this.time = 0;
    this.paused = true; // Starts on Title Screen
    this.hitStopTimer = 0;
    this.shakeTimer = 0;
    this.shakeMag = 0;
    this.previewAnimFrame = null;

    // Persistent Run & Meta Stats + JUNIPER MODE!
    this.gems = 0;
    this.keysCount = 0;
    this.emberLives = 3;
    this.rescuedBunnies = 0;
    this.bonusSpeed = 0;
    this.bonusDamage = 1.0;
    this.sunGenMult = 1.0;
    this.shredderAlly = false;
    this.juniperMode = false;
    this.purchaseCounts = {};
    this.lastPurchasedId = null;
    this.junieBoltTimer = 0;
    this.secretKeyBuffer = '';
    this.cutinTimeout = null;
    this.alertTimeout = null;

    // Progressive Skill Unlocking (Starts with Melith's signature skill; Shrines & Bosses unlock the rest!)
    this.unlockedSkills = new Set(['nova_rain']);
    this.swapUnlocked = false;
    this.reflectionCutsceneSeen = false;
    this.onOutroFinished = null;

    this.currentLevelIndex = 0;
    this.level = null;
    this.cameraX = 0;
    this.activeAmbush = null;

    // Master Developer Mode & Stage-Jump State (Persisted Safely)
    this.devMode = this.readStorageFlag('sunlight_dev_mode', false);
    this.devSkipIntro = this.readStorageFlag('sunlight_dev_skip_intro', true);
    this.devFullKit = this.readStorageFlag('sunlight_dev_full_kit', false);
    this.devStartAtBoss = this.readStorageFlag('sunlight_dev_boss_start', false);
    this.devFullKitActiveForRun = false;
    this._lastDevCoords = '';

    // Campaign Auto-Save State & Hydrated Chapter Ranks
    const existingSave = this.readCampaignSave();
    this.highestUnlockedIndex = existingSave ? (existingSave.highestUnlockedIndex || 0) : 0;
    this.chapterRanks = existingSave && existingSave.chapterRanks ? { ...existingSave.chapterRanks } : {};

    // Combat Juice & Gamepad Input State
    this.koEffects = [];
    this.padMoveDir = 0;
    this.padJumpHeld = false;
    this.prevPadButtons = {};
    this.gamepadConnected = false;

    // Input State
    this.keys = {};
    this.justPressed = {};

    // Entities
    this.player = null;
    this.enemies = [];
    this.projectiles = [];
    this.particles = [];
    this.weatherParticles = [];
    this.floatingTexts = [];
    this.pickups = [];
    this.traps = [];
    this.mirrors = [];
    this.bunnies = [];

    // Dialogue Queue
    this.dialogueQueue = [];
    this.activeDialogue = null;

    this.initWeather();
    this.setupInputs();
    this.setupUI();
    this.loadLevel(0, false);

    this.lastFrame = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  initWeather() {
    this.weatherParticles = [];
    for (let i = 0; i < 48; i++) {
      this.weatherParticles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: -20 - Math.random() * 40,
        vy: 15 + Math.random() * 35,
        size: 3 + Math.random() * 4,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  setupInputs() {
    window.addEventListener('keydown', (e) => {
      // 1. Always prevent Tab from moving browser focus to Safari/Chrome's URL/Search bar!
      if (e.code === 'Tab' || e.key === 'Tab') {
        e.preventDefault();
        if (document.activeElement && document.activeElement !== document.body) {
          document.activeElement.blur();
        }
      }

      // 2. Ignore macOS system shortcuts (Cmd+Shift+4 screenshot, Cmd+R reload, Ctrl/Alt combos)
      // so taking a screenshot NEVER triggers Dash, Skill slot 4, or any game action!
      if (e.metaKey || e.ctrlKey || e.altKey) {
        this.keys['ShiftLeft'] = false;
        this.keys['ShiftRight'] = false;
        delete this.justPressed['ShiftLeft'];
        delete this.justPressed['ShiftRight'];
        return;
      }

      // Shrine Blessing & Chapter Readout dialogs: Space / Enter confirms
      const shrineDlg = document.getElementById('dialog-shrine');
      const victoryDlg = document.getElementById('dialog-victory');
      if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
        if (shrineDlg && shrineDlg.open) {
          e.preventDefault();
          this.closeTopLayer(shrineDlg);
          return;
        }
        if (victoryDlg && victoryDlg.open) {
          e.preventDefault();
          this.continueFromVictory();
          return;
        }
      }

      // Also prevent Space / Arrow keys from scrolling or activating a focused button during gameplay
      if (
        !this.paused &&
        (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight')
      ) {
        e.preventDefault();
      }

      if (e.repeat) return;
      const code = e.code;
      this.keys[code] = true;
      this.justPressed[code] = true;

      // Track secret J-U-N-I-P-E-R keyboard cheat code!
      if (e.key && e.key.length === 1) {
        this.secretKeyBuffer = (this.secretKeyBuffer + e.key.toUpperCase()).slice(-7);
        if (this.secretKeyBuffer === 'JUNIPER') {
          this.activateJuniperBlessing();
        }
      }

      // Title screen quick-start with Space or Enter & Master Dev Mode shortcut [Shift+D] on Menu / Pause
      const titleScreen = document.getElementById('title-screen');
      const onTitle = Boolean(titleScreen && !titleScreen.classList.contains('hidden'));
      const pauseDlg = document.getElementById('dialog-pause');
      const pauseOpen = Boolean(pauseDlg && pauseDlg.open);
      if (e.shiftKey && code === 'KeyD' && (onTitle || pauseOpen)) {
        e.preventDefault();
        this.setDevMode(!this.devMode);
        return;
      }
      if (onTitle) {
        const interactive = e.target && e.target.closest && e.target.closest('input, label, .dev-map-dock, .dev-switch-pill, button:not(#btn-start-campaign):not(#btn-continue-campaign)');
        if (!interactive && !pauseOpen && (code === 'Space' || code === 'Enter')) {
          e.preventDefault();
          const continueBtn = document.getElementById('btn-continue-campaign');
          if (continueBtn && !continueBtn.classList.contains('hidden')) {
            this.continueSavedCampaign();
          } else {
            this.startFreshCampaign();
          }
          return;
        }
      }

      // Advance or skip dialogue
      if (this.activeDialogue) {
        if (code === 'Space' || code === 'Enter' || code === 'KeyE') {
          e.preventDefault();
          this.nextDialogue();
          return;
        }
        if (code === 'Escape') {
          e.preventDefault();
          this.skipDialogue();
          return;
        }
      }

      // [ESC] Opens / Closes Pause Adventure Menu
      if (code === 'Escape' && !this.activeDialogue) {
        const shopDlg = document.getElementById('dialog-shop');
        const pauseDlg = document.getElementById('dialog-pause');
        if (shopDlg && shopDlg.open) return; // native <dialog> closes it
        if (pauseDlg && !pauseDlg.open && !this.paused) {
          e.preventDefault();
          this.openDialog('dialog-pause');
          return;
        }
      }

      // [H] or [?] toggles the Always-Available Pop-Out HUD Field Guide!
      if (code === 'KeyH' || e.key === '?') {
        e.preventDefault();
        this.toggleHudGuidePopover();
        return;
      }

      // Number keys 1-6 trigger unlocked skills directly
      if (!this.paused && !this.activeDialogue) {
        if (code >= 'Digit1' && code <= 'Digit6') {
          const idx = parseInt(code.replace('Digit', ''), 10) - 1;
          this.selectAndCastSkillBySlot(idx);
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // Canvas mouse click for attack / right-click for active skill
    this.canvas.addEventListener('mousedown', (e) => {
      if (this.paused || this.activeDialogue) return;
      window.sound.init();
      if (e.button === 0) {
        this.justPressed['AttackClick'] = true;
      } else if (e.button === 2) {
        e.preventDefault();
        this.castSelectedSkill();
      }
    });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    window.addEventListener('gamepadconnected', () => {
      this.gamepadConnected = true;
      if (!this.paused) this.showArcadeAlert('🎮 CONTROLLER CONNECTED!', 2200);
    });
    window.addEventListener('gamepaddisconnected', () => {
      this.gamepadConnected = false;
      this.padMoveDir = 0;
      this.padJumpHeld = false;
      this.prevPadButtons = {};
    });
  }

  async closeTopLayer(element) {
    if (!element || !element.open) return;
    if (!supportsTopLayerExit()) {
      element.setAttribute('data-closing', '');
      const animations = element.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 450))
        ]);
      }
      if (!element.hasAttribute('data-closing')) return;
      element.removeAttribute('data-closing');
    }
    element.close();
  }

  hydrateUiIcons() {
    if (!window.sprites || typeof window.sprites.getUiIconSvg !== 'function') return;
    document.querySelectorAll('[data-ui-icon]').forEach((el) => {
      const iconName = el.getAttribute('data-ui-icon');
      const size = parseInt(el.getAttribute('data-ui-size') || '16', 10);
      el.innerHTML = window.sprites.getUiIconSvg(iconName, size);
    });
  }

  setupUI() {
    this.hydrateUiIcons();

    // Compliant fallback for <dialog closedby="any"> on browsers without native closedBy
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => {
          pressedOutside = outside(e, dialog);
        });
        dialog.addEventListener('pointerup', (e) => {
          if (pressedOutside && outside(e, dialog)) this.closeTopLayer(dialog);
        });
      }
    }

    // Route Esc cancel, method="dialog" submits, and reset returnValue + preview loop on close
    for (const dialog of document.querySelectorAll('dialog')) {
      dialog.addEventListener('cancel', (event) => {
        event.preventDefault();
        this.closeTopLayer(dialog);
      });
      const form = dialog.querySelector('form[method="dialog"]');
      if (form) {
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          this.closeTopLayer(dialog);
        });
      }
      dialog.addEventListener('close', () => {
        dialog.returnValue = '';
        if (!document.querySelector('dialog[open]')) {
          this.stopPreviewLoop();
        }
      });
    }

    // Title Screen buttons
    const continueBtn = document.getElementById('btn-continue-campaign');
    if (continueBtn) {
      continueBtn.addEventListener('click', () => this.continueSavedCampaign());
    }
    document.getElementById('btn-start-campaign').addEventListener('click', () => {
      this.startFreshCampaign();
    });

    const bossRushBtn = document.getElementById('btn-start-bossrush');
    if (bossRushBtn) {
      bossRushBtn.addEventListener('click', () => {
        this.startBossGauntlet();
      });
    }

    this.setupTitleScreenAnimation();

    const pauseTitleBtn = document.getElementById('btn-open-pause-title');
    if (pauseTitleBtn) {
      pauseTitleBtn.addEventListener('click', () => {
        this.switchPauseTab('levels');
        this.openDialog('dialog-pause');
      });
    }

    // Native HTML switch fallback when browser lacks <input type="checkbox" switch>
    if (typeof HTMLInputElement !== 'undefined' && !('switch' in HTMLInputElement.prototype)) {
      document.querySelectorAll('input[type="checkbox"][switch]').forEach((el) => {
        el.setAttribute('role', 'switch');
        el.classList.add('switch-fallback');
        el.setAttribute('aria-checked', String(el.checked));
        el.addEventListener('change', () => {
          el.setAttribute('aria-checked', String(el.checked));
        });
      });
    }

    // Master Developer Switch, Map Jump Options & In-Game Toolbar
    const devSwitch = document.getElementById('dev-mode-switch');
    if (devSwitch) {
      devSwitch.checked = this.devMode;
      devSwitch.addEventListener('change', (e) => {
        this.setDevMode(e.target.checked);
      });
    }
    const skipIntroChk = document.getElementById('dev-opt-skip-intro');
    if (skipIntroChk) {
      skipIntroChk.checked = this.devSkipIntro;
      skipIntroChk.addEventListener('change', (e) => {
        this.devSkipIntro = e.target.checked;
        this.writeStorageFlag('sunlight_dev_skip_intro', this.devSkipIntro);
      });
    }
    const fullKitChk = document.getElementById('dev-opt-full-kit');
    if (fullKitChk) {
      fullKitChk.checked = this.devFullKit;
      fullKitChk.addEventListener('change', (e) => {
        this.devFullKit = e.target.checked;
        this.writeStorageFlag('sunlight_dev_full_kit', this.devFullKit);
      });
    }
    const bossStartChk = document.getElementById('dev-opt-boss-start');
    if (bossStartChk) {
      bossStartChk.checked = this.devStartAtBoss;
      bossStartChk.addEventListener('change', (e) => {
        this.devStartAtBoss = e.target.checked;
        this.writeStorageFlag('sunlight_dev_boss_start', this.devStartAtBoss);
      });
    }

    const bindClick = (id, fn) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', fn);
    };
    bindClick('btn-return-title', () => this.returnToTitleScreen());
    bindClick('btn-dev-map', () => this.returnToTitleScreen());
    bindClick('btn-dev-reload', () => this.jumpToLevelFromDev(this.currentLevelIndex));
    bindClick('btn-dev-boss', () => this.warpToStageEnd());
    bindClick('btn-dev-kit', () => this.grantDevFullKit());

    this.populateDevMapRail();
    this.setDevMode(this.devMode);
    this.updateTitleSaveUI();

    // Top-right HUD Pause button
    const pauseBtn = document.getElementById('btn-pause');
    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => this.openDialog('dialog-pause'));
    }

    // Pause Menu Tabs
    const tabMap = {
      'tab-btn-controls': 'controls',
      'tab-btn-skills': 'skills',
      'tab-btn-bestiary': 'bestiary',
      'tab-btn-levels': 'levels'
    };
    Object.entries(tabMap).forEach(([btnId, tabName]) => {
      const btn = document.getElementById(btnId);
      if (btn) {
        btn.addEventListener('click', () => this.switchPauseTab(tabName));
      }
    });

    document.getElementById('btn-crt').addEventListener('click', () => {
      document.getElementById('crt-overlay').classList.toggle('off');
    });

    document.getElementById('btn-mute').addEventListener('click', (e) => {
      const muted = window.sound.toggleMute();
      const iconHtml = window.sprites ? window.sprites.getUiIconSvg(muted ? 'mute' : 'sound', 14) : '';
      e.currentTarget.innerHTML = `${iconHtml} ${muted ? 'Muted' : 'Audio'}`;
    });

    // Portrait click swaps character!
    document.getElementById('portrait-swap-btn').addEventListener('click', () => {
      if (!this.paused && this.player) this.swapCharacterForm();
    });

    // Equipped Skill Box click cycles unlocked skills!
    const skillBox = document.getElementById('hud-skill-slot');
    if (skillBox) {
      skillBox.addEventListener('click', () => {
        if (!this.paused && this.player) this.cycleUnlockedSkill();
      });
    }

    // Dialogue Next / Skip buttons + Click-Anywhere on Dialogue Card to Advance!
    const nextBtn = document.getElementById('btn-dialogue-next');
    const skipBtn = document.getElementById('btn-dialogue-skip');
    const dlgOverlay = document.getElementById('dialogue-overlay');

    const handleAdvance = (e) => {
      e.preventDefault();
      e.stopPropagation();
      window.sound.init();
      this.nextDialogue();
    };
    const handleSkip = (e) => {
      e.preventDefault();
      e.stopPropagation();
      window.sound.init();
      this.skipDialogue();
    };

    if (nextBtn) {
      nextBtn.addEventListener('click', handleAdvance);
    }
    if (skipBtn) {
      skipBtn.addEventListener('click', handleSkip);
    }
    if (dlgOverlay) {
      dlgOverlay.addEventListener('click', (e) => {
        if (e.target.closest('#btn-dialogue-skip')) return;
        handleAdvance(e);
      });
    }

    // Shrine Blessing "Continue" button
    const shrineOk = document.getElementById('btn-shrine-ok');
    if (shrineOk) {
      shrineOk.addEventListener('click', () => this.closeTopLayer(document.getElementById('dialog-shrine')));
    }

    // Chapter Clear Readout buttons
    const victoryNext = document.getElementById('btn-victory-next');
    if (victoryNext) {
      victoryNext.addEventListener('click', () => this.continueFromVictory());
    }
    const victoryShop = document.getElementById('btn-victory-shop');
    if (victoryShop) {
      victoryShop.addEventListener('click', () => {
        this.reopenVictoryAfterShop = true;
        document.getElementById('dialog-victory').close();
        this.openDialog('dialog-shop');
      });
    }
    const shopDlgEl = document.getElementById('dialog-shop');
    if (shopDlgEl) {
      shopDlgEl.addEventListener('close', () => {
        if (this.reopenVictoryAfterShop) {
          this.reopenVictoryAfterShop = false;
          setTimeout(() => this.openVictoryReadout(), 60);
        }
      });
    }

    this.setupHudGuidePopouts();
    this.populateModals();
  }

  setupTitleScreenAnimation() {
    this.titleHeroState = 0; // 0: Left = Melith, Right = Dawn; 1: Left = Dawn, Right = Melith
    this.isTitleSwapping = false;

    const stage = document.getElementById('title-heroes-stage');
    const orb = document.getElementById('reality-swap-orb');

    const handleSwapClick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.triggerTitleHeroSwap(true);
    };

    if (stage) stage.addEventListener('click', handleSwapClick);
    if (orb) {
      orb.addEventListener('click', handleSwapClick);
      orb.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.triggerTitleHeroSwap(true);
        }
      });
    }

    this.startTitleScreenAnimation();
  }

  startTitleScreenAnimation() {
    this.stopTitleScreenAnimation();
    this.titleCycleTimer = setInterval(() => {
      const titleScreen = document.getElementById('title-screen');
      if (titleScreen && !titleScreen.classList.contains('hidden')) {
        this.triggerTitleHeroSwap(false);
      }
    }, 4500);
  }

  stopTitleScreenAnimation() {
    if (this.titleCycleTimer) {
      clearInterval(this.titleCycleTimer);
      this.titleCycleTimer = null;
    }
  }

  triggerTitleHeroSwap(interactive = false) {
    if (this.isTitleSwapping) return;
    const titleScreen = document.getElementById('title-screen');
    if (!titleScreen || titleScreen.classList.contains('hidden')) return;

    this.isTitleSwapping = true;
    if (interactive && window.sound) {
      window.sound.init();
      window.sound.sfxSwap();
    }

    const leftWrap = document.getElementById('hero-left-wrapper');
    const rightWrap = document.getElementById('hero-right-wrapper');
    const leftSprite = document.getElementById('hero-left-sprite');
    const rightSprite = document.getElementById('hero-right-sprite');
    const leftName = document.getElementById('hero-left-name');
    const rightName = document.getElementById('hero-right-name');
    const bubbleLeft = document.getElementById('bubble-left');
    const bubbleRight = document.getElementById('bubble-right');
    const textLeft = document.getElementById('bubble-left-text');
    const textRight = document.getElementById('bubble-right-text');
    const orbGlyph = document.getElementById('orb-glyph');

    // 1. Spin Central Rift Glyph + Startled Jump + Surprise Emotes!
    if (orbGlyph) {
      orbGlyph.classList.add('spinning');
      setTimeout(() => orbGlyph.classList.remove('spinning'), 600);
    }

    if (leftWrap) leftWrap.classList.add('startled');
    if (rightWrap) rightWrap.classList.add('startled');

    const melithSurprise = [
      'Sneakers?!',
      'Where is my bow?!',
      'A hoodie?!',
      'Where am I?!'
    ];
    const dawnSurprise = [
      'An elven bow?!',
      'Pointy ears?!',
      'A magic forest?!',
      'Where is home?!'
    ];

    const nextState = 1 - this.titleHeroState;
    if (textLeft) {
      const pool = nextState === 1 ? melithSurprise : dawnSurprise;
      textLeft.textContent = pool[Math.floor(Math.random() * pool.length)];
    }
    if (textRight) {
      const pool = nextState === 1 ? dawnSurprise : melithSurprise;
      textRight.textContent = pool[Math.floor(Math.random() * pool.length)];
    }

    if (bubbleLeft) bubbleLeft.classList.remove('hidden');
    if (bubbleRight) bubbleRight.classList.remove('hidden');

    if (typeof this.flashScreen === 'function') {
      this.flashScreen(0.32, 140);
    }

    // 2. Cosmic Warp & Sprite Swap + Crossfade World Backdrop!
    setTimeout(() => {
      if (leftWrap) leftWrap.classList.add('transforming');
      if (rightWrap) rightWrap.classList.add('transforming');

      this.titleHeroState = nextState;
      titleScreen.classList.toggle('world-suburbs', this.titleHeroState === 1);

      if (this.titleHeroState === 0) {
        // Left is Melith, Right is Dawn
        if (leftSprite) leftSprite.src = 'assets/sprites/melith_bow.png';
        if (leftName) {
          leftName.textContent = 'MELITH · SUN-TRACKER';
          leftName.className = 'hero-nameplate plate-melith';
        }
        if (rightSprite) rightSprite.src = 'assets/sprites/dawn_swing1.png';
        if (rightName) {
          rightName.textContent = 'DAWN · JUNIPER LANE';
          rightName.className = 'hero-nameplate plate-dawn';
        }
      } else {
        // Left is Dawn, Right is Melith
        if (leftSprite) leftSprite.src = 'assets/sprites/dawn_swing1.png';
        if (leftName) {
          leftName.textContent = 'DAWN · JUNIPER LANE';
          leftName.className = 'hero-nameplate plate-dawn';
        }
        if (rightSprite) rightSprite.src = 'assets/sprites/melith_bow.png';
        if (rightName) {
          rightName.textContent = 'MELITH · SUN-TRACKER';
          rightName.className = 'hero-nameplate plate-melith';
        }
      }
    }, 180);

    // 3. Clear startled & transforming classes
    setTimeout(() => {
      if (leftWrap) {
        leftWrap.classList.remove('startled');
        leftWrap.classList.remove('transforming');
      }
      if (rightWrap) {
        rightWrap.classList.remove('startled');
        rightWrap.classList.remove('transforming');
      }
      this.isTitleSwapping = false;
    }, 600);

    // 4. Hide surprise bubbles after 2.4s so heroes settle back into idle breathing
    setTimeout(() => {
      if (bubbleLeft) bubbleLeft.classList.add('hidden');
      if (bubbleRight) bubbleRight.classList.add('hidden');
    }, 2400);
  }

  toggleHudGuidePopover() {
    const popover = document.getElementById('hud-guide-popover');
    if (!popover) return;
    if (typeof popover.togglePopover === 'function') {
      try {
        popover.togglePopover();
        return;
      } catch (_) {}
    }
    popover.classList.toggle('manual-open');
  }

  setupHudGuidePopouts() {
    const callout = document.getElementById('hud-hover-callout');
    const iconEl = document.getElementById('callout-icon');
    const titleEl = document.getElementById('callout-title');
    const keyEl = document.getElementById('callout-key');
    const descEl = document.getElementById('callout-desc');
    const popover = document.getElementById('hud-guide-popover');
    const helpBtn = document.getElementById('btn-hud-guide');

    // Fallback for browsers without native Invoker Commands (`commandfor` / `command`)
    if (helpBtn && popover && !('commandForElement' in HTMLButtonElement.prototype)) {
      helpBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.toggleHudGuidePopover();
      });
      const closeBtn = popover.querySelector('[command="hide-popover"]');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          if (typeof popover.hidePopover === 'function') {
            try {
              popover.hidePopover();
              return;
            } catch (_) {}
          }
          popover.classList.remove('manual-open');
        });
      }
    }

    const getGuideDetails = (key) => {
      const p = this.player || { form: 'elf', hp: 120, maxHp: 120, sunlight: 65, maxSunlight: 100 };
      const isElf = p.form === 'elf';
      const skills = window.SKILLS_DATA[p.form] || window.SKILLS_DATA.elf;
      const activeSk = skills[p.selectedSkillIndex || 0] || skills[0];

      const map = {
        portrait: {
          svg: isElf ? 'bow' : 'bat',
          title: isElf ? 'MELITH — ELVEN SUN-TRACKER' : 'DAWN — JUNIPER LANE',
          key: 'Swap [C] / [R]',
          desc: isElf
            ? 'Double-Jump, 800 px/s Air Dash [L/F], and Piercing Sun-Arrows that relight Crystal Bridges.'
            : 'Wide Sun-Bat sweeps deflect shots, shatter Barricades, and refill your Sunlight Meter fast.'
        },
        lives: {
          svg: 'ember',
          title: `EMBER SPARKS (${this.emberLives})`,
          key: 'Checkpoint Respawn',
          desc: 'Falling or hitting 0 HP uses 1 Ember Spark and returns you to the last Sunfire Pedestal.'
        },
        hp: {
          svg: 'heart',
          title: `VITALITY (${Math.ceil(p.hp)} / ${p.maxHp} HP)`,
          key: 'Pizza or Dawn’s Embrace',
          desc: 'Shared health across both forms. Restore HP with Pizza Slices, Checkpoints, or Dawn’s Embrace.'
        },
        sunlight: {
          svg: 'sun',
          title: `SUNLIGHT (${Math.floor(p.sunlight)} / ${p.maxSunlight})`,
          key: 'Dawn Builds · Specials Spend',
          desc: 'Powers all 12 Specials. Hit enemies with Dawn’s Sun-Bat or Parry Shields to charge faster.'
        },
        gems: {
          svg: 'gem',
          title: `STAR-GEMS (${this.gems})`,
          key: 'Shredder’s Shop [E]',
          desc: 'Spend Gems at Shredder’s Skate Ramp in Act III on speed gear, attack charms, or Boss Assists.'
        },
        keys: {
          svg: 'key',
          title: `GATE KEYS (${this.keysCount})`,
          key: 'Opens Locked Iron Gates',
          desc: 'Earned by clearing Ambush Arenas in Act II. Unlocks the gate leading toward Shredder & the Boss.'
        },
        bunnies: {
          svg: 'bunny',
          title: `SUN-BUNNIES (${this.rescuedBunnies || 0} Rescued)`,
          key: 'Boosts Recess Rumble',
          desc: 'Purified rabbits join your rescue count and permanently strengthen Dawn’s Recess Rumble.'
        },
        juniper: {
          svg: 'crown',
          title: "JUNIPER'S STAR-CROWN",
          key: 'Code: J-U-N-I-P-E-R',
          desc: '+60 Max HP, all 12 Specials unlocked, Golden Crown aura, and Junie the Star-Bunny companion.'
        },
        skill: {
          svg: isElf ? 'bow' : 'bat',
          title: `${activeSk.name.toUpperCase()} (${activeSk.cost} SUN)`,
          key: '[K] Cast · [Q] Cycle',
          desc: `${activeSk.desc} Find Ancient Sun-Shrines to unlock more moves.`
        },
        help: {
          svg: 'map',
          title: 'FIELD GUIDE',
          key: 'Press [H] or [?] Anytime',
          desc: 'Pins open the quick-reference legend for controls, meters, shops, and keys.'
        },
        boss: {
          svg: 'sword',
          title: 'BOSS VITALITY & SOLAR BREACH',
          key: 'Stagger at 100% Breach',
          desc: 'Red bar is Boss HP; cyan bar below is Solar Breach. Fill Breach with heavy hits for 1.5x damage!'
        },
        stage: {
          svg: 'map',
          title: 'CHAPTER & ACT',
          key: '[ESC] Journal & Map',
          desc: 'Tracks your progress across Acts I–IV. Press [ESC] anytime for Specials, Bestiary, or Chapter Warp.'
        }
      };
      return map[key] || map.help;
    };

    const showCallout = (key) => {
      if (!callout) return;
      const info = getGuideDetails(key);
      if (iconEl) {
        iconEl.innerHTML = window.sprites ? window.sprites.getUiIconSvg(info.svg || 'sun', 15) : '';
      }
      if (titleEl) titleEl.textContent = info.title;
      if (keyEl) keyEl.textContent = info.key;
      if (descEl) descEl.textContent = info.desc;
      callout.classList.remove('hidden');
    };

    const hideCallout = () => {
      if (callout) callout.classList.add('hidden');
    };

    document.querySelectorAll('[data-guide]').forEach((el) => {
      const key = el.getAttribute('data-guide');
      el.addEventListener('pointerenter', () => showCallout(key));
      el.addEventListener('focusin', () => showCallout(key));
      el.addEventListener('pointerleave', () => hideCallout());
      el.addEventListener('focusout', () => hideCallout());
    });
  }

  switchPauseTab(tabName) {
    const views = ['controls', 'skills', 'bestiary', 'levels'];
    views.forEach((v) => {
      const el = document.getElementById(`pause-view-${v}`);
      const btn = document.getElementById(`tab-btn-${v}`);
      if (el) el.style.display = v === tabName ? 'block' : 'none';
      if (btn) {
        if (v === tabName) btn.classList.add('primary');
        else btn.classList.remove('primary');
      }
    });
    this.populateModals();
    if (tabName === 'skills' && document.getElementById('dialog-pause')?.open) {
      this.startPreviewLoop();
    }
  }

  showArcadeAlert(text, duration = 2000) {
    const banner = document.getElementById('arcade-alert-banner');
    if (!banner) return;
    banner.textContent = text;
    banner.classList.remove('hidden');
    if (this.alertTimeout) clearTimeout(this.alertTimeout);
    this.alertTimeout = setTimeout(() => {
      banner.classList.add('hidden');
    }, duration);
  }

  unlockSkill(skillId, displayTitle) {
    if (!skillId) return;
    this.unlockedSkills.add(skillId);
    const allSkills = [...window.SKILLS_DATA.elf, ...window.SKILLS_DATA.kid];
    const found = allSkills.find((s) => s.id === skillId);
    if (found && this.player) {
      // Equip if it matches current form
      const formSkills = window.SKILLS_DATA[this.player.form];
      const idx = formSkills.findIndex((s) => s.id === skillId);
      if (idx >= 0) this.player.selectedSkillIndex = idx;
      this.showSkillCutIn({
        name: displayTitle || `${found.name} UNLOCKED!`,
        art: found.art,
        owner: 'ANCIENT SUN-SHRINE BLESSING'
      });
    }
    this.populateModals();
    this.updateHUD();
    this.saveCampaignProgress();
  }

  activateJuniperBlessing() {
    this.juniperMode = true;
    window.sound.sfxBatSwing(3, true);
    // Unlock all 12 skills!
    [...window.SKILLS_DATA.elf, ...window.SKILLS_DATA.kid].forEach((s) => this.unlockedSkills.add(s.id));
    this.emberLives = Math.max(this.emberLives, 5);
    if (this.player) {
      this.player.maxHp = 180;
      this.player.hp = 180;
      this.player.sunlight = 100;
      this.player.hasteTimer = Math.max(this.player.hasteTimer, 12.0);
      this.spawnFloatingText(
        this.player.x,
        this.player.y - 95,
        '👑 JUNIPER’S GOLDEN CROWN, ALL 12 SKILLS & JUNIE UNLOCKED!!',
        '#ffd166'
      );
      for (let i = 0; i < 36; i++) {
        this.spawnParticle(
          this.player.x,
          this.player.y - 30,
          (Math.random() - 0.5) * 420,
          (Math.random() - 0.5) * 420,
          i % 2 === 0 ? '#ffd166' : '#06d6a0',
          0.9
        );
      }
    }
    const pill = document.getElementById('juniper-active-pill');
    if (pill) pill.style.display = 'inline-block';
    this.showSkillCutIn({
      name: "JUNIPER'S STAR-CROWN!",
      art: 'assets/art/skill_rabbits.jpg',
      owner: 'SECRET BLESSING ACTIVATED'
    });
    this.populateModals();
    this.updateHUD();
    this.saveCampaignProgress();
  }

  showSkillCutIn(skill) {
    const banner = document.getElementById('skill-cutin');
    if (!banner) return;
    document.getElementById('skill-cutin-img').src = skill.art || 'assets/art/melith_skills.jpg';
    document.getElementById('skill-cutin-owner').textContent =
      skill.owner || (this.player && this.player.form === 'elf' ? 'MELITH UNLEASHES' : 'DAWN UNLEASHES');
    document.getElementById('skill-cutin-name').textContent = `${skill.name.toUpperCase()}!`;
    banner.classList.remove('hidden');
    if (this.cutinTimeout) clearTimeout(this.cutinTimeout);
    this.cutinTimeout = setTimeout(() => {
      banner.classList.add('hidden');
    }, 1550);
  }

  openDialog(id) {
    const dlg = document.getElementById(id);
    if (!dlg) return;
    this.populateModals();
    if (!dlg.open) {
      dlg.showModal();
    }
    this.startPreviewLoop();
  }

  renderPreviewCanvases(timeSec) {
    if (!window.sprites) return;
    document.querySelectorAll('dialog[open] canvas[data-skill-preview]').forEach((cv) => {
      if (cv.offsetParent === null) return;
      const skillId = cv.getAttribute('data-skill-preview');
      if (typeof window.sprites.drawSkillPreview === 'function') {
        window.sprites.drawSkillPreview(cv.getContext('2d'), skillId, timeSec, cv.width, cv.height);
      }
    });
    document.querySelectorAll('dialog[open] canvas[data-shop-preview]').forEach((cv) => {
      if (cv.offsetParent === null) return;
      const itemId = cv.getAttribute('data-shop-preview');
      if (typeof window.sprites.drawShopItemPreview === 'function') {
        window.sprites.drawShopItemPreview(cv.getContext('2d'), itemId, timeSec, cv.width, cv.height);
      }
    });
  }

  startPreviewLoop() {
    this.stopPreviewLoop();
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      this.renderPreviewCanvases(1.15);
      return;
    }
    const tick = (now) => {
      if (!document.querySelector('dialog[open]')) {
        this.previewAnimFrame = null;
        return;
      }
      this.renderPreviewCanvases(now / 1000);
      this.previewAnimFrame = requestAnimationFrame(tick);
    };
    this.previewAnimFrame = requestAnimationFrame(tick);
  }

  stopPreviewLoop() {
    if (this.previewAnimFrame) {
      cancelAnimationFrame(this.previewAnimFrame);
      this.previewAnimFrame = null;
    }
  }

  getShopItemState(item) {
    const count = this.purchaseCounts[item.id] || 0;
    const currentCost = item.cost + count * (item.costScale || 0);
    const p = this.player || { hp: 120, maxHp: 120 };

    if (item.id === 'summon_shredder' && (this.shredderAlly || count >= 1)) {
      return { count, currentCost, soldOut: true, reason: '✓ SHREDDER HIRED & READY!', statusLabel: 'COMPANION ACTIVE ✓' };
    }
    if (item.id === 'juniper_blessing' && (this.juniperMode || count >= 1)) {
      return { count, currentCost, soldOut: true, reason: '✓ CROWN & JUNIE UNLOCKED!', statusLabel: 'LEGENDARY OWNED ✓' };
    }
    if (item.id === 'extra_ember_life' && this.emberLives >= 6) {
      return { count, currentCost, soldOut: true, reason: '✓ MAX 6 EMBER LIVES!', statusLabel: `MAX LIVES (${this.emberLives}/6) 🔥` };
    }
    if (item.id === 'pizza_slice' && p.hp >= p.maxHp) {
      return {
        count,
        currentCost,
        soldOut: false,
        atFullHp: true,
        reason: '💚 HP ALREADY FULL (100%)',
        statusLabel: `HP: ${Math.ceil(p.hp)} / ${p.maxHp} (Eaten: ${count})`
      };
    }
    if (item.maxStacks && item.maxStacks < 90 && count >= item.maxStacks) {
      return {
        count,
        currentCost,
        soldOut: true,
        reason: `✓ MAX TIER ${item.maxStacks}/${item.maxStacks} EQUIPPED!`,
        statusLabel: `MAX TIER (${count}/${item.maxStacks}) ★`
      };
    }

    let statusLabel = item.category || 'Upgrade';
    if (item.id === 'lucky_sneakers') {
      statusLabel = `TIER ${count}/${item.maxStacks} • Current: +${this.bonusSpeed} Speed`;
    } else if (item.id === 'sun_battery') {
      statusLabel = `TIER ${count}/${item.maxStacks} • Current: +${Math.round((this.sunGenMult - 1) * 100)}% Sun`;
    } else if (item.id === 'amber_charm') {
      statusLabel = `TIER ${count}/${item.maxStacks} • Current: +${Math.round((this.bonusDamage - 1) * 100)}% Dmg`;
    } else if (item.id === 'extra_ember_life') {
      statusLabel = `CURRENT LIVES: ${'🔥'.repeat(this.emberLives)} (${this.emberLives}/6)`;
    } else if (item.id === 'pizza_slice') {
      statusLabel = `CURRENT HP: ${Math.ceil(p.hp)} / ${p.maxHp} HP`;
    }

    return { count, currentCost, soldOut: false, atFullHp: false, reason: '', statusLabel };
  }

  showShopReceipt(message, isSuccess = true) {
    const banner = document.getElementById('shop-receipt-banner');
    if (banner) {
      banner.className = `shop-receipt-banner ${isSuccess ? 'success' : 'error'}`;
      banner.innerHTML = `<span>${message}</span> <span style="font-size:10px; opacity:0.9;">💎 ${this.gems} Gems Left</span>`;
      if (this.shopReceiptTimeout) clearTimeout(this.shopReceiptTimeout);
      this.shopReceiptTimeout = setTimeout(() => {
        banner.classList.add('hidden');
      }, 4200);
    }
  }

  populateModals() {
    const countSpan = document.getElementById('unlocked-skills-count');
    if (countSpan) countSpan.textContent = this.unlockedSkills.size;

    // 1. Shredder's Pizza & Skate Shop (Clean 16-Bit Console Item Shelf)
    const shopGrid = document.getElementById('shop-items-grid');
    if (shopGrid) {
      const gemCountEl = document.getElementById('shop-gems-count');
      if (gemCountEl) gemCountEl.textContent = this.gems;
      shopGrid.innerHTML = '';
      window.SHOP_ITEMS.forEach((item) => {
        const st = this.getShopItemState(item);
        const canAfford = this.gems >= st.currentCost;
        const card = document.createElement('div');
        card.className = `shop-item-card ${st.soldOut ? 'shop-owned' : ''} ${this.lastPurchasedId === item.id ? 'shop-just-bought' : ''}`;

        const pips = item.maxStacks > 1 && item.maxStacks < 90
          ? `${'★'.repeat(st.count)}${'☆'.repeat(item.maxStacks - st.count)}`
          : (st.soldOut ? 'OWNED' : 'RELIC');

        const gemSvg =
          window.sprites && typeof window.sprites.getUiIconSvg === 'function'
            ? window.sprites.getUiIconSvg('gem', 12)
            : '';

        let btnClass = 'rpg-cmd-btn primary';
        let btnHtml = `BUY · ${st.currentCost} ${gemSvg}`;
        if (st.soldOut) {
          btnClass = 'rpg-cmd-btn sold-out';
          btnHtml = 'OWNED';
        } else if (st.atFullHp) {
          btnClass = 'rpg-cmd-btn cant-afford';
          btnHtml = 'HP FULL';
        } else if (!canAfford) {
          btnClass = 'rpg-cmd-btn cant-afford';
          btnHtml = `NEED ${st.currentCost} ${gemSvg}`;
        }

        card.innerHTML = `
          <div class="shop-item-header">
            <div class="shop-item-icon-box">
              <canvas class="shop-demo-canvas" data-shop-preview="${item.id}" width="56" height="56"></canvas>
            </div>
            <div class="shop-item-title-col">
              <strong>${item.name}</strong>
              <div class="shop-item-pips">${pips}</div>
            </div>
          </div>
          <p class="shop-item-benefit">${item.desc}</p>
          <button type="button" class="${btnClass}">${btnHtml}</button>
        `;
        card.querySelector('button').addEventListener('click', () => this.buyShopItem(item));
        shopGrid.appendChild(card);
      });
      this.renderPreviewCanvases(1.15);
    }

    // Dynamic Pause Controls Tile: hide Dawn spoiler until Chapter 3 reflection
    const swapTile = document.getElementById('pause-swap-tile');
    if (swapTile) {
      if (this.swapUnlocked) {
        swapTile.innerHTML = `
          <div class="control-keys"><kbd>C</kbd> <kbd>R</kbd> <kbd>Tab</kbd></div>
          <strong>Reality Swap</strong>
          <span>Trade Melith &amp; Dawn</span>
        `;
      } else {
        swapTile.innerHTML = `
          <div class="control-keys"><kbd>Ch. 3</kbd></div>
          <strong>Hidden Echo</strong>
          <span>Find a reflection…</span>
        `;
      }
    }

    // 2. Skills Grimoire (Visual-First Live Animated Demos!)
    const skillsGrid = document.getElementById('skills-modal-grid');
    if (skillsGrid) {
      skillsGrid.innerHTML = '';
      const allSkills = [
        ...window.SKILLS_DATA.elf.map((s) => ({ ...s, ownerKey: 'elf', ownerLabel: 'MELITH' })),
        ...window.SKILLS_DATA.kid.map((s) => ({ ...s, ownerKey: 'kid', ownerLabel: 'DAWN' }))
      ];
      const sunSvg = window.sprites ? window.sprites.getUiIconSvg('sun', 12) : '';
      const lockSvg = window.sprites ? window.sprites.getUiIconSvg('lock', 22) : '';
      allSkills.forEach((s) => {
        const unlocked = this.unlockedSkills.has(s.id);
        const card = document.createElement('div');
        card.className = `shrine-skill-card owner-${s.ownerKey} ${unlocked ? '' : 'is-locked'}`;
        const tagsHtml = (s.tags || []).map((t) => `<span class="skill-tag">${t}</span>`).join('');
        card.innerHTML = `
          <div class="shrine-skill-head">
            <div class="shrine-skill-title-group">
              <div class="shrine-skill-name">${s.name}</div>
              <div class="shrine-skill-owner">${s.ownerLabel} · KEY [${s.key}]</div>
            </div>
            <span class="shrine-skill-cost">${sunSvg} ${s.cost > 0 ? s.cost : 'FREE'}</span>
          </div>
          <div class="skill-demo-stage">
            ${
              unlocked
                ? `<canvas class="skill-demo-canvas" data-skill-preview="${s.id}" width="280" height="126"></canvas>`
                : `<div class="skill-demo-locked-veil">${lockSvg}<span>UNLOCK AT SUN-SHRINE</span></div>`
            }
          </div>
          <p class="shrine-skill-desc">${unlocked ? s.desc : 'Discover this blessing at an Ancient Sun-Shrine.'}</p>
          <div class="skill-tags-row">
            <div class="skill-tag-group">${tagsHtml}</div>
          </div>
        `;
        skillsGrid.appendChild(card);
      });
      this.renderPreviewCanvases(1.15);
    }

    // 3. Bestiary
    const bestiaryGrid = document.getElementById('bestiary-modal-grid');
    if (bestiaryGrid && bestiaryGrid.children.length === 0) {
      window.BESTIARY_DATA.forEach((b) => {
        const card = document.createElement('div');
        card.className = 'info-card';
        card.innerHTML = `
          <img src="${b.art}" alt="${b.name}" loading="lazy">
          <h3>${b.name}</h3>
          <span class="badge-tag" style="align-self:flex-start">${b.tag}</span>
          <p>${b.desc}</p>
        `;
        bestiaryGrid.appendChild(card);
      });
    }

    // 4. Chapter Warp (Always rebuild so clear Rank S/A/B/C badges stay current!)
    const levelGrid = document.getElementById('levels-modal-grid');
    if (levelGrid) {
      levelGrid.innerHTML = '';
      window.LEVELS_DATA.forEach((lvl, idx) => {
        const card = document.createElement('div');
        card.className = 'info-card';
        const bossDesc =
          lvl.noBoss || !lvl.boss
            ? 'Stage: <strong>Exploration &amp; Puzzles</strong>'
            : `Boss: <strong>${lvl.boss.name}</strong>`;
        const savedRank = this.chapterRanks ? this.chapterRanks[lvl.id] : null;
        const rankHtml = savedRank ? `<span class="chapter-rank-badge">RANK ${savedRank}</span>` : '';
        card.innerHTML = `
          <h3><span>${lvl.title}</span>${rankHtml}</h3>
          <span class="badge-tag" style="align-self:flex-start">${lvl.subtitle}</span>
          <p>${bossDesc}</p>
          <button type="button" class="rpg-cmd-btn primary">Warp to ${lvl.title.split(':')[0]}</button>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (this.devMode) {
            this.jumpToLevelFromDev(idx);
            return;
          }
          const pauseDlg = document.getElementById('dialog-pause');
          if (pauseDlg && pauseDlg.open) pauseDlg.close();
          document.getElementById('title-screen').classList.add('hidden');
          this.stopTitleScreenAnimation();
          this.paused = false;
          window.sound.startMusic();
          this.loadLevel(idx, true);
        });
        levelGrid.appendChild(card);
      });
    }
  }

  readCampaignSave() {
    try {
      const raw = window.localStorage?.getItem(CAMPAIGN_SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.version === 1 ? parsed : null;
    } catch {
      return null;
    }
  }

  hasMeaningfulSave(save) {
    if (!save) return false;
    return Boolean(
      save.highestUnlockedIndex > 0 ||
      Object.keys(save.chapterRanks || {}).length > 0 ||
      (save.gems || 0) > 0 ||
      (save.rescuedBunnies || 0) > 0 ||
      Object.keys(save.purchaseCounts || {}).length > 0
    );
  }

  computeChapterRank() {
    const livesLost = Math.max(0, (this.chapterLivesStart || 3) - this.emberLives);
    return livesLost === 0 ? 'S' : livesLost === 1 ? 'A' : livesLost === 2 ? 'B' : 'C';
  }

  recordChapterRank(levelId, rank) {
    if (!levelId || !rank) return;
    if (!this.chapterRanks) this.chapterRanks = {};
    const prev = this.chapterRanks[levelId];
    if (!prev || (RANK_ORDER[rank] || 0) > (RANK_ORDER[prev] || 0)) {
      this.chapterRanks[levelId] = rank;
    }
  }

  saveCampaignProgress(targetLevelIndex = null) {
    if ((this.level && this.level.isBossRush) || this.devFullKitActiveForRun) return false;
    const rawIdx =
      targetLevelIndex !== null
        ? targetLevelIndex
        : Math.max(this.currentLevelIndex || 0, this.highestUnlockedIndex || 0);
    const nextIdx = Math.max(0, Math.min(7, rawIdx));
    this.highestUnlockedIndex = Math.max(this.highestUnlockedIndex || 0, nextIdx);

    const payload = {
      version: 1,
      currentLevelIndex: nextIdx,
      highestUnlockedIndex: this.highestUnlockedIndex,
      chapterRanks: { ...(this.chapterRanks || {}) },
      gems: this.gems || 0,
      emberLives: Math.max(1, this.emberLives || 3),
      rescuedBunnies: this.rescuedBunnies || 0,
      bonusSpeed: this.bonusSpeed || 0,
      bonusDamage: this.bonusDamage || 1.0,
      sunGenMult: this.sunGenMult || 1.0,
      shredderAlly: Boolean(this.shredderAlly),
      juniperMode: Boolean(this.juniperMode),
      purchaseCounts: { ...(this.purchaseCounts || {}) },
      unlockedSkills: [...this.unlockedSkills],
      swapUnlocked: Boolean(this.swapUnlocked),
      reflectionCutsceneSeen: Boolean(this.reflectionCutsceneSeen),
      updatedAt: Date.now()
    };

    try {
      window.localStorage?.setItem(CAMPAIGN_SAVE_KEY, JSON.stringify(payload));
    } catch {
      return false;
    }
    this.updateTitleSaveUI();
    this.populateDevMapRail();
    return true;
  }

  resetCampaignState() {
    this.gems = 0;
    this.keysCount = 0;
    this.emberLives = 3;
    this.rescuedBunnies = 0;
    this.bonusSpeed = 0;
    this.bonusDamage = 1.0;
    this.sunGenMult = 1.0;
    this.shredderAlly = false;
    this.juniperMode = false;
    this.purchaseCounts = {};
    this.lastPurchasedId = null;
    this.unlockedSkills = new Set(['nova_rain']);
    this.swapUnlocked = false;
    this.reflectionCutsceneSeen = false;
    this.devFullKitActiveForRun = false;
    this.highestUnlockedIndex = 0;
    this.chapterRanks = {};
    const pill = document.getElementById('juniper-active-pill');
    if (pill) pill.style.display = 'none';
  }

  startFreshCampaign() {
    this.resetCampaignState();
    window.sound.startMusic();
    document.getElementById('title-screen').classList.add('hidden');
    this.stopTitleScreenAnimation();
    this.paused = false;
    this.loadLevel(0, true);
  }

  continueSavedCampaign() {
    const save = this.readCampaignSave();
    if (!this.hasMeaningfulSave(save)) {
      this.startFreshCampaign();
      return;
    }
    this.devFullKitActiveForRun = false;
    this.gems = save.gems || 0;
    this.emberLives = Math.max(1, save.emberLives || 3);
    this.rescuedBunnies = save.rescuedBunnies || 0;
    this.bonusSpeed = save.bonusSpeed || 0;
    this.bonusDamage = save.bonusDamage || 1.0;
    this.sunGenMult = save.sunGenMult || 1.0;
    this.shredderAlly = Boolean(save.shredderAlly);
    this.juniperMode = Boolean(save.juniperMode);
    this.purchaseCounts = { ...(save.purchaseCounts || {}) };
    this.unlockedSkills = new Set(Array.isArray(save.unlockedSkills) && save.unlockedSkills.length > 0 ? save.unlockedSkills : ['nova_rain']);
    this.swapUnlocked = Boolean(save.swapUnlocked);
    this.reflectionCutsceneSeen = Boolean(save.reflectionCutsceneSeen);
    this.highestUnlockedIndex = save.highestUnlockedIndex || 0;
    this.chapterRanks = { ...(save.chapterRanks || {}) };

    const pill = document.getElementById('juniper-active-pill');
    if (pill) pill.style.display = this.juniperMode ? 'inline-block' : 'none';

    window.sound.startMusic();
    document.getElementById('title-screen').classList.add('hidden');
    this.stopTitleScreenAnimation();
    this.paused = false;
    this.loadLevel(save.currentLevelIndex || 0, true);
  }

  updateTitleSaveUI() {
    const save = this.readCampaignSave();
    const hasSave = this.hasMeaningfulSave(save);
    const continueBtn = document.getElementById('btn-continue-campaign');
    const continueLabel = document.getElementById('continue-campaign-label');
    const summaryEl = document.getElementById('title-save-summary');
    const startBtn = document.getElementById('btn-start-campaign');

    if (hasSave) {
      const targetLvl = window.LEVELS_DATA?.[save.currentLevelIndex || 0];
      const shortCode = targetLvl ? targetLvl.title.split(':')[0].toUpperCase() : 'QUEST';
      if (continueLabel) continueLabel.textContent = `CONTINUE · ${shortCode}`;
      if (continueBtn) continueBtn.classList.remove('hidden');

      const clearedCount = Object.keys(save.chapterRanks || {}).length;
      if (summaryEl) {
        summaryEl.textContent = `${clearedCount}/8 Cleared · 💎 ${save.gems || 0} · 🐰 ${save.rescuedBunnies || 0}`;
        summaryEl.classList.remove('hidden');
      }
      if (startBtn) {
        startBtn.classList.add('secondary-quest');
        startBtn.innerHTML = '<span class="cmd-cursor" aria-hidden="true">▸</span> NEW QUEST';
      }
    } else {
      if (continueBtn) continueBtn.classList.add('hidden');
      if (summaryEl) summaryEl.classList.add('hidden');
      if (startBtn) {
        startBtn.classList.remove('secondary-quest');
        startBtn.innerHTML = '<span class="cmd-cursor" aria-hidden="true">▸</span> BEGIN QUEST <span class="cmd-hint">SPACE</span>';
      }
    }
  }

  readStorageFlag(key, fallback = false) {
    try {
      const raw = window.localStorage?.getItem(key);
      if (raw === null || raw === undefined) return fallback;
      return raw === '1' || raw === 'true';
    } catch {
      return fallback;
    }
  }

  writeStorageFlag(key, val) {
    try {
      window.localStorage?.setItem(key, val ? '1' : '0');
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }

  setDevMode(enabled) {
    this.devMode = Boolean(enabled);
    this.writeStorageFlag('sunlight_dev_mode', this.devMode);

    const devSwitch = document.getElementById('dev-mode-switch');
    if (devSwitch) {
      devSwitch.checked = this.devMode;
      if (devSwitch.classList.contains('switch-fallback')) {
        devSwitch.setAttribute('aria-checked', String(this.devMode));
      }
    }
    const stateLabel = document.getElementById('dev-switch-state');
    if (stateLabel) stateLabel.textContent = this.devMode ? 'ON' : 'OFF';

    const titleScreen = document.getElementById('title-screen');
    if (titleScreen) titleScreen.classList.toggle('dev-mode-active', this.devMode);

    const mapDock = document.getElementById('dev-map-dock');
    if (mapDock) mapDock.classList.toggle('hidden', !this.devMode);

    this.updateDevBarVisibility();
  }

  updateDevBarVisibility() {
    const bar = document.getElementById('dev-ingame-bar');
    if (!bar) return;
    const titleScreen = document.getElementById('title-screen');
    const onTitle = Boolean(titleScreen && !titleScreen.classList.contains('hidden'));
    bar.classList.toggle('hidden', !this.devMode || onTitle);
  }

  populateDevMapRail() {
    const rail = document.getElementById('dev-map-rail');
    if (!rail || !window.LEVELS_DATA) return;
    rail.innerHTML = '';

    const readout = document.getElementById('dev-map-readout');
    const getNodeName = (lvl, code) => {
      if (lvl.isBossRush) return 'Boss Rush';
      if (code.startsWith('1-')) {
        const paren = lvl.title.match(/\(([^)]+)\)/);
        if (paren) return paren[1];
      }
      return lvl.title
        .replace(/^Ch\.[^:]+:\s*/i, '')
        .replace(/\s*\([^)]*\)/g, '')
        .replace(/^The\s+/i, '')
        .replace(/^5:15 Train to Darkness$/i, '5:15 Train')
        .trim();
    };

    window.LEVELS_DATA.forEach((lvl, idx) => {
      const codeMatch = lvl.title.match(/^Ch\.([^:]+):/i);
      const code = lvl.isBossRush ? '★' : (codeMatch ? codeMatch[1] : String(lvl.id));
      const shortName = getNodeName(lvl, code);
      const realm = lvl.reality === 'suburbs' ? 'suburbs' : lvl.reality === 'merged' ? 'merged' : 'fantasy';
      const bossInfo = lvl.noBoss || !lvl.boss ? 'Exploration & Sanctuary' : lvl.boss.name;
      const summary = `${lvl.title} · ${lvl.width}px · ${bossInfo}`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dev-map-node';
      btn.dataset.realm = realm;
      btn.setAttribute('role', 'listitem');
      btn.title = summary;
      const rank = this.chapterRanks ? this.chapterRanks[lvl.id] : null;
      const pip = rank ? `<span class="dev-map-rank-pip">${rank}</span>` : '';
      btn.innerHTML = `${pip}<span class="dev-map-node-code">${code}</span><span class="dev-map-node-name">${shortName}</span>`;

      const showSummary = () => {
        if (readout) readout.textContent = summary;
      };
      btn.addEventListener('mouseenter', showSummary);
      btn.addEventListener('focus', showSummary);
      btn.addEventListener('click', () => this.jumpToLevelFromDev(idx));
      rail.appendChild(btn);
    });
  }

  jumpToLevelFromDev(index) {
    const pauseDlg = document.getElementById('dialog-pause');
    if (pauseDlg && pauseDlg.open) pauseDlg.close();
    const titleScreen = document.getElementById('title-screen');
    if (titleScreen) titleScreen.classList.add('hidden');
    this.stopTitleScreenAnimation();
    this.paused = false;
    this.emberLives = Math.max(this.emberLives || 3, 3);
    window.sound.startMusic();
    this.loadLevel(index, !this.devSkipIntro, {
      startAtBoss: this.devStartAtBoss,
      fullKit: this.devFullKit
    });
    this.updateDevBarVisibility();
  }

  returnToTitleScreen() {
    document.querySelectorAll('dialog[open]').forEach((dlg) => {
      dlg.removeAttribute('data-closing');
      dlg.close();
    });
    this.dialogueQueue = [];
    this.dialogueTotal = 0;
    this.dialogueIndex = 0;
    this.activeDialogue = null;
    const dlgOverlay = document.getElementById('dialogue-overlay');
    if (dlgOverlay) dlgOverlay.classList.add('hidden');
    const titleScreen = document.getElementById('title-screen');
    if (titleScreen) titleScreen.classList.remove('hidden');
    this.paused = true;
    this.startTitleScreenAnimation();
    this.updateDevBarVisibility();
    this.updateTitleSaveUI();
  }

  grantDevFullKit() {
    this.devFullKitActiveForRun = true;
    this.swapUnlocked = true;
    if (this.level) this.level.soloForm = false;
    [...window.SKILLS_DATA.elf, ...window.SKILLS_DATA.kid].forEach((s) => this.unlockedSkills.add(s.id));
    this.gems = Math.max(this.gems, 250);
    if (this.player) {
      this.player.hp = this.player.maxHp;
      this.player.sunlight = this.player.maxSunlight;
      this.spawnFloatingText(this.player.x, this.player.y - 72, '⚡ DEV FULL KIT UNLOCKED!', '#ffd166');
    }
    this.populateModals();
    this.updateHUD();
  }

  warpToStageEnd(silent = false) {
    if (!this.level || !this.player) return;
    const boss =
      this.enemies.find((e) => e.isBoss && e.id === 999) ||
      this.enemies.find((e) => e.isBoss && e.hp > 0);
    const targetX = boss
      ? boss.x
      : this.level.victoryPortal
        ? this.level.victoryPortal.chestX + 180
        : this.level.width - 600;
    const destX = Math.max(150, Math.min(this.level.width - 260, targetX - 380));

    this.activeAmbush = null;
    this.player.x = destX;
    this.player.y = 540;
    this.player.spawnX = destX;
    this.player.spawnY = 540;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.onFloor = true;
    this.cameraX = Math.max(0, Math.min(this.level.width - this.width, destX - this.width * 0.35));

    if (this.level.gates) {
      this.level.gates.forEach((g) => {
        if (g.x <= destX + 80) {
          g.opened = true;
          g.openAnim = 1;
        }
      });
    }
    if (this.level.barricades) {
      this.level.barricades.forEach((bar) => {
        if (bar.x <= destX + 80) bar.broken = true;
      });
    }
    if (this.level.ambushes) {
      this.level.ambushes.forEach((amb) => {
        if (amb.triggerX <= destX - 120) amb.cleared = true;
      });
    }

    if (!silent) {
      this.spawnFloatingText(this.player.x, this.player.y - 72, '👑 WARPED TO STAGE FINALE!', '#ffd166');
    }
    this.updateHUD();
  }

  startBossGauntlet() {
    window.sound.startMusic();
    document.getElementById('title-screen').classList.add('hidden');
    this.stopTitleScreenAnimation();
    this.paused = false;
    this.emberLives = 3;
    [...window.SKILLS_DATA.elf, ...window.SKILLS_DATA.kid].forEach((s) => this.unlockedSkills.add(s.id));
    const rushIdx = window.LEVELS_DATA.findIndex((l) => l.isBossRush);
    this.loadLevel(rushIdx >= 0 ? rushIdx : window.LEVELS_DATA.length - 1, true);
  }

  buyShopItem(item) {
    const st = this.getShopItemState(item);
    const quoteEl = document.getElementById('shop-shredder-quote');

    if (st.soldOut) {
      window.sound.sfxHit();
      this.showShopReceipt(`✓ You already maxed out ${item.name}!`, false);
      if (quoteEl) quoteEl.textContent = `"Yo! You already maxed out ${item.name}—save those Gems for other gear!"`;
      return;
    }

    if (st.atFullHp) {
      window.sound.sfxHit();
      this.showShopReceipt(`💚 Your HP is already full (${this.player.hp}/${this.player.maxHp})! Save your Gems!`, false);
      if (quoteEl) quoteEl.textContent = `"Hold up! Your HP is already 100% full—don't waste a good slice yet!"`;
      return;
    }

    if (this.gems < st.currentCost) {
      window.sound.sfxHit();
      this.showShopReceipt(`⚠️ Need ${st.currentCost} Gems for ${item.name} (You have ${this.gems} Gems)!`, false);
      if (quoteEl) quoteEl.textContent = `"Aw man, you're ${st.currentCost - this.gems} Gems short! Go bash some Goblins or Barricades!"`;
      this.spawnFloatingText(this.player.x, this.player.y - 60, `NEED ${st.currentCost} GEMS!`, '#ef476f');
      return;
    }

    this.gems -= st.currentCost;
    this.chapterGemsSpent = (this.chapterGemsSpent || 0) + st.currentCost;
    this.purchaseCounts[item.id] = (this.purchaseCounts[item.id] || 0) + 1;
    this.lastPurchasedId = item.id;
    const newTier = this.purchaseCounts[item.id];

    if (typeof window.sound.sfxPurchase === 'function') {
      window.sound.sfxPurchase();
    } else {
      window.sound.sfxGem();
    }

    let receiptMsg = '';
    if (item.id === 'juniper_blessing') {
      this.activateJuniperBlessing();
      receiptMsg = `👑 PURCHASED: Juniper's Star-Crown & Junie Companion! (+60 Max HP & All 12 Skills!)`;
      if (quoteEl) quoteEl.textContent = `"WOAH!! The Legendary Star-Crown of Juniper! Junie the Star-Bunny is riding with you now!"`;
    } else if (item.id === 'pizza_slice') {
      const oldHp = Math.ceil(this.player.hp);
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 50);
      const healed = Math.ceil(this.player.hp) - oldHp;
      receiptMsg = `🍕 PURCHASED: Hot Pepperoni Slice! Restored +${healed} HP (Now ${Math.ceil(this.player.hp)}/${this.player.maxHp} HP)!`;
      if (quoteEl) quoteEl.textContent = `"Fresh off the grip-tape oven! +${healed} HP restored—go crush 'em!"`;
      this.spawnFloatingText(this.player.x, this.player.y - 60, `🍕 +${healed} HP!`, '#06d6a0');
    } else if (item.id === 'extra_ember_life') {
      this.emberLives = Math.min(6, this.emberLives + 1);
      receiptMsg = `🔥 PURCHASED: Sacred Ember Heart! You now have ${this.emberLives} Ember Lives (${'🔥'.repeat(this.emberLives)})!`;
      if (quoteEl) quoteEl.textContent = `"Boom! Extra Sacred Ember Spark locked in—you've got ${this.emberLives} lives now!"`;
      this.spawnFloatingText(this.player.x, this.player.y - 60, '🔥 +1 EMBER LIFE!', '#ffd166');
    } else if (item.id === 'lucky_sneakers') {
      this.bonusSpeed += 45;
      receiptMsg = `👟 PURCHASED: Lucky High-Tops (Tier ${newTier}/3)! Total Speed Bonus: +${this.bonusSpeed} px/s!`;
      if (quoteEl) quoteEl.textContent = `"Laced up Tier ${newTier} High-Tops! Melith & Dawn are moving +${this.bonusSpeed} px/s faster!"`;
      this.spawnFloatingText(this.player.x, this.player.y - 60, `👟 TIER ${newTier} SPEED (+${this.bonusSpeed})!`, '#ffd166');
    } else if (item.id === 'sun_battery') {
      this.sunGenMult += 0.35;
      const pct = Math.round((this.sunGenMult - 1) * 100);
      receiptMsg = `⚡ PURCHASED: Overclocked Cereal Prize (Tier ${newTier}/3)! Sunlight Generation: +${pct}%!`;
      if (quoteEl) quoteEl.textContent = `"Zzzt! Tier ${newTier} Solar Battery installed—Dawn's bat builds +${pct}% more Sunlight!"`;
      this.spawnFloatingText(this.player.x, this.player.y - 60, `⚡ TIER ${newTier} SUN GEN (+${pct}%)!`, '#ffd166');
    } else if (item.id === 'amber_charm') {
      this.bonusDamage += 0.25;
      const pct = Math.round((this.bonusDamage - 1) * 100);
      receiptMsg = `🗡️ PURCHASED: Sacred Juniper Charm (Tier ${newTier}/3)! Attack Damage: +${pct}%!`;
      if (quoteEl) quoteEl.textContent = `"The Sacred Juniper Ember glows hotter! Both forms deal +${pct}% bonus damage!"`;
      this.spawnFloatingText(this.player.x, this.player.y - 60, `🗡️ TIER ${newTier} DAMAGE (+${pct}%)!`, '#ff9f1c');
    } else if (item.id === 'summon_shredder') {
      this.shredderAlly = true;
      receiptMsg = `🦝 PURCHASED: Shredder Boss Assist! Shredder will skate into every Boss Arena with you!`;
      if (quoteEl) quoteEl.textContent = `"You got it, boss! When you reach the Act IV Boss Arena, I'm dropping in with hot pizza!"`;
      this.spawnFloatingText(this.player.x, this.player.y - 60, '🦝 SHREDDER JOINED!', '#2ec4b6');
    }

    this.showShopReceipt(receiptMsg, true);
    this.populateModals();
    this.updateHUD();
    this.saveCampaignProgress();
  }

  loadLevel(index, showDialogue = true, options = {}) {
    this.currentLevelIndex = index % window.LEVELS_DATA.length;
    const data = window.LEVELS_DATA[this.currentLevelIndex];
    this.level = JSON.parse(JSON.stringify(data));
    this.activeAmbush = null;
    this.keysCount = 0;

    // Chapter readout stats & boss arena state
    this.chapterKills = 0;
    this.chapterGemsStart = this.gems;
    this.chapterGemsSpent = 0;
    this.chapterLivesStart = this.emberLives;
    this.chapterTime = 0;
    this.bossArena = null;
    this.chapterBossDefeated = false;
    this.lastBossName = '';
    this.lastBossReward = '';
    this.windGustActive = false;
    this.windGustWarning = false;
    const bossIntroEl = document.getElementById('boss-intro-banner');
    if (bossIntroEl) bossIntroEl.classList.add('hidden');

    // Story-driven swap locking & skill progression (100% data-driven per stage!)
    if (!this.juniperMode) {
      if (this.level.isBossRush) {
        this.swapUnlocked = true;
        [...window.SKILLS_DATA.elf, ...window.SKILLS_DATA.kid].forEach((s) => this.unlockedSkills.add(s.id));
      } else {
        const forms = this.level.forms || ['elf', 'kid'];
        this.swapUnlocked = forms.length > 1;
        const earned = typeof window.storySkillsBefore === 'function' ? window.storySkillsBefore(data.id) : [];
        const startSkills = this.level.startSkills || [];
        if (!this.swapUnlocked) {
          const soloForm = forms[0] || this.level.defaultForm || 'elf';
          const allowedIds = new Set((window.SKILLS_DATA[soloForm] || []).map((s) => s.id));
          this.unlockedSkills = new Set(
            [...earned, ...startSkills].filter((sk) => allowedIds.has(sk))
          );
        } else {
          [...earned, ...startSkills].forEach((sk) => this.unlockedSkills.add(sk));
        }
      }
    }

    this.devFullKitActiveForRun = Boolean(options.fullKit || (this.devMode && this.devFullKit));
    if (this.devFullKitActiveForRun) {
      this.swapUnlocked = true;
      this.level.soloForm = false;
      [...window.SKILLS_DATA.elf, ...window.SKILLS_DATA.kid].forEach((s) => this.unlockedSkills.add(s.id));
      this.gems = Math.max(this.gems, 250);
    }

    // Initialize moving platform base coordinates
    if (this.level.movingPlatforms) {
      this.level.movingPlatforms.forEach((mp) => {
        mp.baseX = mp.x;
        mp.baseY = mp.y;
        mp.prevX = mp.x;
        mp.prevY = mp.y;
      });
    }

    window.sound.setMode(this.level.music || 'fantasy');

    const maxHpVal = this.juniperMode ? 180 : 120;
    this.player = {
      x: 150,
      y: 540,
      spawnX: 150,
      spawnY: 540,
      vx: 0,
      vy: 0,
      w: 28,
      h: 48,
      facing: 1,
      form: this.level.defaultForm || 'elf',
      hp: maxHpVal,
      maxHp: maxHpVal,
      sunlight: this.juniperMode ? 100 : 65,
      maxSunlight: 100,
      onFloor: true,
      coyoteTimer: 0,
      jumpsMade: 0,
      dashTimer: 0,
      dashCooldown: 0,
      canDash: true,
      attackTimer: 0,
      comboStep: 0,
      comboWindowTimer: 0,
      sweetSpotActive: false,
      sweetSpotProgress: 0,
      invulnTimer: 0,
      webbedTimer: 0,
      hasteTimer: 0,
      skateboardTimer: 0,
      rocketTimer: 0,
      parryTimer: 0,
      homerunTimer: 0,
      castTimer: 0,
      hurtTimer: 0,
      bouncedTimer: 0,
      selectedSkillIndex: 0
    };

    // Auto-fit Structural Heights & Animation States for In-World Props
    if (this.level.gates) {
      this.level.gates.forEach((g) => {
        g.h = Math.max(g.h || 540, 540);
        g.opening = false;
        g.openAnim = g.opened ? 1 : 0;
        g.rattleTimer = 0;
      });
    }
    if (this.level.barricades) {
      this.level.barricades.forEach((bar) => {
        bar.shakeTimer = 0;
        const overhead = (this.level.platforms || [])
          .filter((pl) => pl.x - 14 <= bar.x && pl.x + pl.w + 14 >= bar.x && pl.y < bar.y - 60)
          .sort((a, b) => b.y - a.y)[0];
        if (overhead) {
          bar.h = Math.max(125, bar.y - (overhead.y + overhead.h));
        } else {
          bar.h = Math.max(bar.h || 260, 260);
        }
      });
    }
    if (this.level.bouncers) {
      this.level.bouncers.forEach((b) => {
        b.jumpVy = Math.min(b.jumpVy || -940, -940);
        b.bounceAnim = 0;
        b.cooldown = 0;
      });
    }
    if (this.level.orbs) {
      this.level.orbs.forEach((orb) => {
        orb.swingTimer = 0;
        orb.beamTimer = 0;
        if (orb.bridgePlatform) orb.bridgePlatform.style = 'lightbridge';
      });
    }
    if (this.level.acidDrips) {
      this.level.acidDrips.forEach((drip) => {
        drip.nextDropTime = (drip.phase || 0) + (drip.period || 2.6);
      });
    }

    // Ensure selectedSkillIndex points to an unlocked skill for the current form
    this.ensureValidSelectedSkill();

    this.enemies = this.level.enemies.map((e, i) => this.createEnemyEntity(e, i + 1));

    // Add Level Finale Boss at the end of Boss Stages, OR place the Sanctuary Chest & Golden Portal for Non-Boss Exploration Stages!
    const b = this.level.boss;
    if (b && !this.level.noBoss) {
      this.enemies.push({
        ...this.createEnemyEntity(b, 999),
        isBoss: true,
        phase: 1,
        maxBreach: 120,
        spawnX: b.x
      });
    } else {
      const portalX = this.level.width - 150;
      this.level.victoryPortal = { x: portalX, chestX: portalX - 260, chestOpened: false };
    }

    this.projectiles = [];
    this.particles = [];
    this.koEffects = [];
    this.floatingTexts = [];
    this.traps = [];
    this.mirrors = [];
    this.bunnies = [];

    // Scatter collectible Gems & Pizza across select upper platforms (Balanced Economy!)
    this.pickups = [];
    this.level.platforms.forEach((plat, idx) => {
      if (plat.y < 500 && idx % 2 === 0) {
        this.pickups.push({
          x: plat.x + plat.w * 0.5,
          y: plat.y - 24,
          type: idx % 6 === 0 ? 'pizza' : 'gem',
          value: idx % 6 === 0 ? 30 : 3
        });
      }
    });

    if (showDialogue && this.level.introDialogue && this.level.introDialogue.length > 0) {
      this.dialogueQueue = [...this.level.introDialogue];
      this.dialogueTotal = this.dialogueQueue.length;
      this.dialogueIndex = 0;
      this.nextDialogue();
    } else {
      this.dialogueQueue = [];
      this.dialogueTotal = 0;
      this.dialogueIndex = 0;
      this.activeDialogue = null;
      document.getElementById('dialogue-overlay').classList.add('hidden');
    }

    if (options.startAtBoss) {
      this.warpToStageEnd(true);
    }

    this.updateDevBarVisibility();
    this.updateHUD();
  }

  createEnemyEntity(e, id) {
    const spec = !e.isBoss ? MINOR_ENEMY_SPECS[e.type] : null;
    return {
      ...e,
      w: spec ? spec.w : e.w,
      h: spec ? spec.h : e.h,
      id,
      vx: 0,
      vy: 0,
      facing: -1,
      aiTimer: (spec ? spec.cooldown * 0.7 : 1.0) + Math.random() * 0.8,
      animTime: Math.random() * 6,
      dazedTimer: 0,
      snaredTimer: 0,
      markedTimer: 0,
      confusedTimer: 0,
      burningTimer: 0,
      hitFlashTimer: 0,
      windupTimer: 0,
      attackPoseTimer: 0,
      guardTimer: 0,
      moveStep: 0,
      isMoving: false,
      shieldsOpen: false,
      breach: 0,
      maxBreach: e.isBoss ? 110 : 45,
      knockbackVx: 0,
      dashVx: 0
    };
  }

  ensureValidSelectedSkill() {
    if (!this.player) return;
    const skills = window.SKILLS_DATA[this.player.form];
    if (this.unlockedSkills.has(skills[this.player.selectedSkillIndex]?.id)) return;
    const firstUnlocked = skills.findIndex((s) => this.unlockedSkills.has(s.id));
    this.player.selectedSkillIndex = firstUnlocked >= 0 ? firstUnlocked : 0;
  }

  cycleUnlockedSkill() {
    if (!this.player) return;
    const skills = window.SKILLS_DATA[this.player.form];
    for (let offset = 1; offset <= skills.length; offset++) {
      const idx = (this.player.selectedSkillIndex + offset) % skills.length;
      if (this.unlockedSkills.has(skills[idx].id)) {
        this.player.selectedSkillIndex = idx;
        window.sound.sfxGem();
        this.spawnFloatingText(
          this.player.x,
          this.player.y - 68,
          `EQUIPPED: ${skills[idx].icon} ${skills[idx].name.toUpperCase()}`,
          '#ffd166'
        );
        this.updateHUD();
        return;
      }
    }
  }

  skipDialogue() {
    if (this.typewriterTimer) {
      clearInterval(this.typewriterTimer);
      this.typewriterTimer = null;
    }
    const pFrame = document.getElementById('dialogue-portrait-frame');
    if (pFrame) pFrame.classList.remove('talking');
    this.dialogueQueue = [];
    this.activeDialogue = null;
    document.getElementById('dialogue-overlay').classList.add('hidden');
    window.sound.sfxDialoguePage();
    if (typeof this.onDialogueComplete === 'function') {
      const cb = this.onDialogueComplete;
      this.onDialogueComplete = null;
      cb();
      return;
    }
    this.showArcadeAlert('ADVANCE', 1600);
  }

  nextDialogue() {
    const textEl = document.getElementById('dialogue-text');
    const pFrame = document.getElementById('dialogue-portrait-frame');

    // If typewriter is still revealing letters, complete the line immediately on first click/Space!
    if (this.typewriterTimer && this.activeDialogue) {
      clearInterval(this.typewriterTimer);
      this.typewriterTimer = null;
      if (pFrame) pFrame.classList.remove('talking');
      if (textEl) textEl.textContent = this.activeDialogue.text;
      return;
    }

    if (this.dialogueQueue.length === 0) {
      this.activeDialogue = null;
      if (pFrame) pFrame.classList.remove('talking');
      document.getElementById('dialogue-overlay').classList.add('hidden');
      window.sound.sfxDialoguePage();
      if (typeof this.onDialogueComplete === 'function') {
        const cb = this.onDialogueComplete;
        this.onDialogueComplete = null;
        cb();
        return;
      }
      this.showArcadeAlert('ADVANCE', 1800);
      return;
    }

    this.activeDialogue = this.dialogueQueue.shift();
    this.dialogueIndex = (this.dialogueIndex || 0) + 1;
    const totalPips = Math.max(this.dialogueTotal || 0, this.dialogueIndex + this.dialogueQueue.length);

    const box = document.getElementById('dialogue-overlay');
    box.classList.remove('hidden');

    // Trigger subtle storybook slide & chime between cards
    box.classList.remove('page-turn');
    void box.offsetWidth;
    box.classList.add('page-turn');
    window.sound.sfxDialoguePage();

    const flash = document.getElementById('reality-flash');
    if (flash) {
      flash.style.opacity = '0.35';
      setTimeout(() => {
        flash.style.opacity = '0';
      }, 130);
    }

    // Update concise Chapter Header Ribbon
    const ribbon = document.getElementById('dialogue-chapter-ribbon');
    if (ribbon && this.level) {
      ribbon.textContent = this.level.title.toUpperCase();
    }

    const bgMap = {
      woods: 'assets/sprites/bg_woods_clean.jpg',
      castle: 'assets/art/castle_library.jpg',
      suburbs: 'assets/art/suburbs.jpg',
      sewer: 'assets/art/sewer.jpg',
      train: 'assets/art/suburbs.jpg',
      mcmansion: 'assets/art/mcmansion.jpg',
      boss_kimmy: 'assets/art/boss_kimmy.jpg',
      boss_gaxnar: 'assets/art/finale_juniper_bg.jpg'
    };
    const sceneBg = document.getElementById('dialogue-scene-bg');
    if (sceneBg && this.level) {
      sceneBg.src = bgMap[this.level.bgKey] || 'assets/sprites/bg_woods_clean.jpg';
    }

    const leftActor = document.getElementById('dialogue-actor-left');
    const rightActor = document.getElementById('dialogue-actor-right');
    const speakerUpper = (this.activeDialogue.speaker || '').toUpperCase();
    const isHeroSpeaking =
      speakerUpper.includes('MELITH') ||
      speakerUpper.includes('DAWN') ||
      speakerUpper.includes('SHREDDER') ||
      speakerUpper === '???';

    box.classList.remove('faction-melith', 'faction-dawn', 'faction-boss');
    if (speakerUpper.includes('MELITH')) {
      box.classList.add('faction-melith');
    } else if (speakerUpper.includes('DAWN') || speakerUpper === '???') {
      box.classList.add('faction-dawn');
    } else if (!speakerUpper.includes('SHREDDER')) {
      box.classList.add('faction-boss');
    }

    if (leftActor) {
      leftActor.src =
        this.activeDialogue.actorLeft ||
        (speakerUpper.includes('DAWN') || speakerUpper === '???'
          ? 'assets/sprites/dawn_swing1.png'
          : speakerUpper.includes('SHREDDER')
            ? 'assets/sprites/raccoon_idle.png'
            : 'assets/sprites/melith_bow.png');
      leftActor.className = `scene-actor actor-left ${isHeroSpeaking ? 'speaking' : 'listening'}`;
    }

    if (rightActor && this.level) {
      const bossType = this.level.boss ? this.level.boss.type : 'boss_kimmy';
      const rightSpriteMap = {
        boss_kimmy: 'assets/sprites/kimmy_idle.png',
        boss_gaxnar_shadow: 'assets/sprites/gaxnar_idle.png',
        boss_gaxnar_final: 'assets/sprites/gaxnar_cast.png',
        boss_salesman: 'assets/sprites/boss_salesman.png',
        boss_karen: 'assets/sprites/boss_karen.png',
        boss_pyramid: 'assets/sprites/boss_pyramid.png',
        boss_suzanna: 'assets/sprites/boss_suzanna.png'
      };
      rightActor.src =
        this.activeDialogue.actorRight ||
        rightSpriteMap[bossType] ||
        'assets/sprites/kimmy_idle.png';
      const mirrorClass = this.activeDialogue.reflection ? 'reflection-mirror' : '';
      rightActor.className = `scene-actor actor-right ${!isHeroSpeaking ? 'speaking' : 'listening'} ${mirrorClass}`.trim();
    }

    document.getElementById('dialogue-speaker').textContent = this.activeDialogue.speaker;
    document.getElementById('dialogue-portrait').src = this.activeDialogue.portrait;

    // Progress Pips
    const pipsEl = document.getElementById('dialogue-progress-pips');
    if (pipsEl) {
      pipsEl.innerHTML = '';
      for (let i = 1; i <= totalPips; i++) {
        const pip = document.createElement('span');
        pip.className = `dialogue-pip ${i < this.dialogueIndex ? 'done' : i === this.dialogueIndex ? 'active' : ''}`;
        pipsEl.appendChild(pip);
      }
    }

    // Typewriter reveal with animated portrait talk-bob
    const fullText = this.activeDialogue.text || '';
    if (textEl) textEl.textContent = '';
    if (pFrame) pFrame.classList.add('talking');
    let charIdx = 0;
    if (this.typewriterTimer) clearInterval(this.typewriterTimer);
    this.typewriterTimer = setInterval(() => {
      charIdx += 2;
      if (textEl) {
        textEl.textContent = fullText.slice(0, charIdx);
      }
      if (charIdx % 6 === 0) {
        window.sound.sfxDialogueTick(!isHeroSpeaking);
      }
      if (charIdx >= fullText.length) {
        clearInterval(this.typewriterTimer);
        this.typewriterTimer = null;
        if (pFrame) pFrame.classList.remove('talking');
      }
    }, 22);
  }

  getActiveStats() {
    const hasteMult = this.player.hasteTimer > 0 ? 1.35 : 1.0;
    const skateMult = this.player.skateboardTimer > 0 ? 1.35 : 1.0;
    const juniperMult = this.juniperMode ? 1.15 : 1.0;
    const webMult = this.player.webbedTimer > 0 ? 0.55 : 1.0;
    const sludgeMult = this.level.sludge && this.player.onFloor && this.player.y >= 535 ? 0.78 : 1.0;
    const totalMult = hasteMult * skateMult * juniperMult * webMult * sludgeMult;

    if (this.player.form === 'elf') {
      return {
        speed: (305 + this.bonusSpeed) * totalMult,
        jump: -575,
        dashSpeed: 800,
        maxJumps: this.player.webbedTimer > 0 ? 1 : 2,
        accel: 2400,
        friction: this.level.sludge && this.player.onFloor ? 380 : 3000
      };
    } else {
      return {
        speed: (298 + this.bonusSpeed) * totalMult,
        jump: -565,
        dashSpeed: 680,
        maxJumps: this.player.webbedTimer > 0 ? 1 : 2,
        accel: 2200,
        friction: this.level.sludge && this.player.onFloor ? 350 : 2600
      };
    }
  }

  swapCharacterForm() {
    const p = this.player;
    if (!p) return;

    // Story lock: in Ch.1–2 (Woods/Castle) only Melith exists; in Ch.3 (Cul-de-Sac) only Dawn exists until the reflection!
    if (!this.swapUnlocked || (this.level && this.level.soloForm)) {
      window.sound.sfxHit();
      if (p.form === 'elf') {
        this.spawnFloatingText(p.x, p.y - 70, '🔒 ONLY MELITH IN THE WOODS! (Dawn not found yet)', '#06d6a0');
      } else {
        this.spawnFloatingText(p.x, p.y - 70, '🔒 YOU ARE DAWN ON JUNIPER LANE! (Look for a reflection!)', '#e0aaff');
      }
      return;
    }

    p.form = p.form === 'elf' ? 'kid' : 'elf';
    this.ensureValidSelectedSkill();
    window.sound.sfxSwap();

    const flash = document.getElementById('reality-flash');
    flash.style.opacity = '0.85';
    setTimeout(() => {
      flash.style.opacity = '0';
    }, 150);

    for (let i = 0; i < 24; i++) {
      this.spawnParticle(
        p.x,
        p.y - 24,
        (Math.random() - 0.5) * 380,
        (Math.random() - 0.5) * 380,
        p.form === 'elf' ? '#ffd166' : '#b565f7',
        0.45
      );
    }

    // "SOLAR TAG-TEAM!" Air Combo when swapping to Melith while enemies are airborne/knocked back!
    if (p.form === 'elf') {
      const airborneTarget = this.enemies.find(
        (e) => Math.abs(e.x - p.x) < 440 && (Math.abs(e.knockbackVx) > 40 || e.dazedTimer > 0)
      );
      if (airborneTarget) {
        this.spawnFloatingText(p.x, p.y - 75, '☀️ SOLAR TAG-TEAM VOLLEY!!', '#ffd166');
        [-0.22, 0, 0.22].forEach((angle) => {
          this.fireArrowProjectile(p.x, p.y - 28, p.facing, 28 * this.bonusDamage, true, angle);
        });
      }
    }

    // If Rival Boss Suzanna is active, she immediately mirrors your transformation!
    this.enemies.forEach((e) => {
      if (e.type === 'boss_suzanna' && e.hp > 0) {
        e.mirrorForm = p.form;
        e.mirrorFlashTimer = 0.65;
        for (let i = 0; i < 20; i++) {
          this.spawnParticle(
            e.x,
            e.y - 44,
            (Math.random() - 0.5) * 340,
            (Math.random() - 0.5) * 340,
            p.form === 'elf' ? '#e0aaff' : '#b565f7',
            0.5
          );
        }
        this.spawnFloatingText(
          e.x,
          e.y - 118,
          p.form === 'elf'
            ? '🪞 DARK MIRROR SHIFT — SHADOW ARCHER!'
            : '🪞 DARK MIRROR SHIFT — SHADOW SCRAPPER!',
          '#e0aaff'
        );
      }
    });

    this.updateHUD();
  }

  selectAndCastSkillBySlot(idx) {
    const p = this.player;
    const skills = window.SKILLS_DATA[p.form];
    const skill = skills[idx];
    if (!skill) return;
    if (!this.unlockedSkills.has(skill.id)) {
      this.spawnFloatingText(p.x, p.y - 68, `🔒 ${skill.name.toUpperCase()} LOCKED! (Find Ancient Sun-Shrine!)`, '#adb5bd');
      return;
    }
    p.selectedSkillIndex = idx;
    this.castSelectedSkill();
  }

  castSelectedSkill() {
    const p = this.player;
    const skills = window.SKILLS_DATA[p.form];
    const skill = skills[p.selectedSkillIndex];
    if (!skill) return;

    if (!this.unlockedSkills.has(skill.id)) {
      this.spawnFloatingText(p.x, p.y - 68, `🔒 FIND ANCIENT SHRINE TO UNLOCK ${skill.name.toUpperCase()}!`, '#adb5bd');
      return;
    }

    if (p.sunlight < skill.cost) {
      this.spawnFloatingText(p.x, p.y - 60, `NEED ${skill.cost} SUNLIGHT! (Use Dawn Melee!)`, '#ff9f1c');
      return;
    }

    p.sunlight = Math.max(0, p.sunlight - skill.cost);
    p.castTimer = 0.45;
    window.sound.sfxSkillCast();
    this.showSkillCutIn(skill);
    this.spawnFloatingText(p.x, p.y - 68, `${skill.icon} ${skill.name.toUpperCase()}!`, '#ffd166');

    switch (skill.id) {
      case 'nova_rain':
        for (let i = 0; i < 16; i++) {
          this.projectiles.push({
            x: p.x + (i - 7.5) * 44,
            y: p.y - 340 - Math.random() * 140,
            vx: (Math.random() - 0.5) * 40,
            vy: 560,
            w: 10,
            h: 22,
            damage: 28 * this.bonusDamage,
            fromPlayer: true,
            pierce: false,
            color: '#e0aaff',
            life: 1.2
          });
        }
        break;

      case 'helios_snare':
        this.traps.push({
          x: p.x + p.facing * 95,
          y: p.y,
          radius: 80,
          life: 7.0
        });
        break;

      case 'solar_flare':
        this.triggerScreenShake(8, 0.25);
        this.enemies.forEach((e) => {
          if (Math.abs(e.x - p.x) < 520) {
            e.dazedTimer = 3.8;
            this.damageEnemy(e, 30 * this.bonusDamage, p.facing, 120, true);
            if (e.type === 'boss_karen') {
              e.burningTimer = 5.0;
              this.spawnFloatingText(e.x, e.y - 110, '🔥 HAIRSPRAY IGNITED!!', '#ff5400');
            }
          }
        });
        if (this.level.barricades) {
          this.level.barricades.forEach((bar) => {
            if (!bar.broken && bar.briar && Math.abs(bar.x - p.x) < 420) {
              this.shatterBarricade(bar);
            }
          });
        }
        p.webbedTimer = 0;
        break;

      case 'prism_mirror':
        this.mirrors.push({
          x: p.x + p.facing * 75,
          y: p.y - 60,
          w: 16,
          h: 68,
          life: 9.0
        });
        break;

      case 'sun_mark': {
        const target =
          this.enemies.find((e) => e.isBoss && Math.abs(e.x - p.x) < 650) ||
          this.enemies.find((e) => Math.abs(e.x - p.x) < 550);
        if (target) {
          target.markedTimer = 8.5;
          this.spawnFloatingText(target.x, target.y - target.h - 20, '🎯 SUN-TRACKER MARKED!', '#ffd166');
        }
        break;
      }

      case 'dawns_embrace':
        p.hp = Math.min(p.maxHp, p.hp + 40);
        p.hasteTimer = 8.0;
        this.spawnFloatingText(p.x, p.y - 50, '+40 HP & HASTE AURA!', '#06d6a0');
        break;

      case 'trashcan_rocket':
        p.rocketTimer = 0.65;
        p.vx = p.facing * 740;
        p.vy = 0;
        p.invulnTimer = 0.7;
        break;

      case 'recess_rumble':
        for (let i = -2; i <= 2; i++) {
          if (i === 0) continue;
          this.bunnies.push({
            x: p.x + i * 55,
            y: p.y,
            vx: i * 90,
            vy: -260,
            life: 4.5
          });
        }
        this.enemies.forEach((e) => {
          if (Math.abs(e.x - p.x) < 280) {
            e.dazedTimer = 3.2;
            this.damageEnemy(e, 26 * this.bonusDamage, p.facing, 90);
          }
        });
        break;

      case 'static_skateboard':
        p.skateboardTimer = 8.0;
        break;

      case 'cardboard_shield':
        p.parryTimer = 0.55;
        window.sound.sfxParry();
        break;

      case 'glitter_bomb':
        for (let i = 0; i < 32; i++) {
          this.spawnParticle(
            p.x + p.facing * 90 + (Math.random() - 0.5) * 140,
            p.y - 30 + (Math.random() - 0.5) * 80,
            (Math.random() - 0.5) * 90,
            (Math.random() - 0.5) * 90,
            '#e0aaff',
            1.1
          );
        }
        this.enemies.forEach((e) => {
          if (Math.abs(e.x - (p.x + p.facing * 90)) < 190) {
            e.confusedTimer = 5.0;
            this.damageEnemy(e, 24 * this.bonusDamage, p.facing, 80);
          }
        });
        break;

      case 'big_league_hr':
        p.homerunTimer = 0.45;
        window.sound.sfxBatSwing(3, true);
        this.triggerScreenShake(14, 0.35);
        this.hitStopTimer = 0.08;
        this.spawnFloatingText(p.x, p.y - 90, '⚾ BIG LEAGUE HOME RUN!!', '#ffd166');
        // Shatter nearby barricades too!
        if (this.level.barricades) {
          this.level.barricades.forEach((bar) => {
            if (!bar.broken && Math.abs(bar.x - p.x) < 220) {
              this.shatterBarricade(bar);
            }
          });
        }
        this.enemies.forEach((e) => {
          const dist = (e.x - p.x) * p.facing;
          if (dist > -40 && dist < 360 && Math.abs(e.y - p.y) < 150) {
            this.damageEnemy(e, 95 * this.bonusDamage, p.facing, 620, true);
          }
        });
        break;
    }

    this.updateHUD();
  }

  fireArrowProjectile(x, y, dir, damage, pierce = false, angleOffset = 0) {
    const speed = 790;
    this.projectiles.push({
      x,
      y,
      vx: Math.cos(angleOffset) * speed * dir,
      vy: Math.sin(angleOffset) * speed,
      w: pierce ? 36 : 22,
      h: pierce ? 10 : 6,
      damage,
      fromPlayer: true,
      pierce,
      hitIds: new Set(),
      splitDone: false,
      color: pierce ? '#ffd166' : '#b565f7',
      life: 1.45
    });
  }

  shatterBarricade(bar) {
    bar.broken = true;
    this.gems += 5;
    window.sound.sfxBatSwing(3, true);
    this.triggerScreenShake(9, 0.22);
    this.spawnFloatingText(bar.x, bar.y - 80, '💥 BARRICADE SHATTERED! (+5 💎)', '#ffd166');
    for (let i = 0; i < 20; i++) {
      this.spawnParticle(
        bar.x,
        bar.y - 50,
        (Math.random() - 0.5) * 320,
        -60 - Math.random() * 220,
        i % 2 === 0 ? '#ffd166' : '#8d5524',
        0.55
      );
    }
  }

  performBasicAttack() {
    const p = this.player;
    window.sound.init();

    // Attack pacing: ~25% slower than before so each shot/swing feels deliberate
    if (p.attackCooldown > 0) return;

    if (p.comboWindowTimer > 0) {
      p.comboStep = (p.comboStep + 1) % 3;
    } else {
      p.comboStep = 0;
    }
    p.comboWindowTimer = 0.95;
    p.attackTimer = 0.25;
    const finisher = p.comboStep === 2;
    p.attackCooldown = p.form === 'elf' ? (finisher ? 0.42 : 0.3) : finisher ? 0.5 : 0.36;

    let sweetSpotHit = false;
    if (p.sweetSpotActive && p.sweetSpotProgress >= 0.58 && p.sweetSpotProgress <= 0.95) {
      sweetSpotHit = true;
    }

    if (p.form === 'elf') {
      window.sound.sfxArrow(p.comboStep + 1);
      if (p.comboStep === 0) {
        this.fireArrowProjectile(p.x + p.facing * 18, p.y - 32, p.facing, 17 * this.bonusDamage, false, 0);
        p.sweetSpotActive = false;
      } else if (p.comboStep === 1) {
        this.fireArrowProjectile(p.x + p.facing * 18, p.y - 32, p.facing, 16 * this.bonusDamage, false, -0.1);
        this.fireArrowProjectile(p.x + p.facing * 18, p.y - 32, p.facing, 16 * this.bonusDamage, false, 0.1);
        p.sweetSpotActive = true;
        p.sweetSpotProgress = 0;
      } else {
        const mult = sweetSpotHit ? 1.55 : 1.15;
        this.fireArrowProjectile(p.x + p.facing * 20, p.y - 32, p.facing, 50 * this.bonusDamage * mult, true, 0);
        if (sweetSpotHit) {
          this.spawnFloatingText(p.x, p.y - 80, '✨ SWEET SPOT SOLSTICE FLARE!', '#ffd166');
          this.triggerScreenShake(7, 0.18);
        }
        p.sweetSpotActive = false;
      }
    } else {
      const isGrandSlam = p.comboStep === 2;
      const isSweet = isGrandSlam && (sweetSpotHit || p.sweetSpotProgress >= 0.52);
      window.sound.sfxBatSwing(p.comboStep + 1, isSweet);

      // Satisfying forward momentum lunge on every bat swing!
      p.vx += p.facing * (p.comboStep === 0 ? 135 : p.comboStep === 1 ? 195 : 265);
      p.attackTimer = isGrandSlam ? 0.34 : 0.28;

      if (p.comboStep === 1) {
        p.sweetSpotActive = true;
        p.sweetSpotProgress = 0;
      } else if (isGrandSlam) {
        p.sweetSpotActive = false;
      }

      // Juicy Solar Bat Sparks & Shockwave Ring!
      for (let i = 0; i < (isGrandSlam ? 18 : 10); i++) {
        this.spawnParticle(
          p.x + p.facing * (36 + i * 5),
          p.y - 28 + (Math.random() - 0.5) * 40,
          p.facing * (180 + Math.random() * 240),
          (Math.random() - 0.5) * 160,
          i % 2 === 0 ? '#ffd166' : '#ff9f1c',
          0.28
        );
      }

      // Check Cracked Barricades — ANY of Dawn's Sun-Bat swings shatters them (or 2 quick hits)!
      if (this.level.barricades) {
        this.level.barricades.forEach((bar) => {
          if (!bar.broken && Math.abs(bar.x - (p.x + p.facing * 65)) < 135 && Math.abs(bar.y - p.y) < 110) {
            bar.hits = (bar.hits || 0) + (isGrandSlam ? 2 : 1);
            if (bar.hits >= 2 || isGrandSlam) {
              this.shatterBarricade(bar);
            } else {
              bar.shakeTimer = 0.26;
              this.triggerScreenShake(5, 0.12);
              for (let i = 0; i < 8; i++) {
                this.spawnParticle(bar.x, p.y - 40, (Math.random() - 0.5) * 180, -80 - Math.random() * 110, '#e9c46a', 0.35);
              }
              this.spawnFloatingText(bar.x, bar.y - 70, '💥 CRACKED! SWING AGAIN TO SHATTER!', '#ffd166');
            }
          }
        });
      }

      // Check Sun-Bells — Dawn's Sun-Bat rings them and extends drawbridges!
      if (this.level.orbs) {
        this.level.orbs.forEach((orb) => {
          if (orb.bell && Math.abs(orb.x - (p.x + p.facing * 55)) < 95 && Math.abs(orb.y - p.y) < 85) {
            orb.swingTimer = 1.6;
            if (!orb.activated) {
              orb.activated = true;
              if (orb.bridgePlatform) {
                orb.bridgePlatform.style = 'lightbridge';
                this.level.platforms.push(orb.bridgePlatform);
                for (let k = 0; k < 16; k++) {
                  this.spawnParticle(
                    orb.bridgePlatform.x + (k / 16) * orb.bridgePlatform.w,
                    orb.bridgePlatform.y,
                    0,
                    -60 - Math.random() * 80,
                    k % 2 === 0 ? '#fae098' : '#2ec48f',
                    0.55
                  );
                }
              }
              window.sound.sfxSkillCast();
              this.triggerScreenShake(7, 0.2);
              this.showArcadeAlert('🔔 SUN-BELL RUNG! BRIDGE EXTENDED!', 2200);
              this.spawnFloatingText(orb.x, orb.y - 30, '🌉 LIGHT BRIDGE SUMMONED!', '#ffd166');
            } else {
              window.sound.sfxParry();
            }
          }
        });
      }

      const baseDmg = p.comboStep === 0 ? 25 : p.comboStep === 1 ? 32 : 58 * (isSweet ? 1.5 : 1.15);
      const knockback = isGrandSlam ? (isSweet ? 540 : 380) : 185;
      const sunGain = (p.comboStep === 0 ? 10 : p.comboStep === 1 ? 14 : 24) * this.sunGenMult;

      if (isSweet) {
        this.spawnFloatingText(p.x, p.y - 84, '💥 SWEET SPOT GRAND SLAM! (1.5x)', '#ffd166');
        this.triggerScreenShake(11, 0.25);
        this.hitStopTimer = 0.055;
      } else if (isGrandSlam) {
        this.triggerScreenShake(7, 0.16);
      }

      // Sun-Bat hitbox (112px standard reach, 145px Grand Slam reach)
      const reach = isGrandSlam ? 145 : 112;
      let hitAny = false;
      this.enemies.forEach((e) => {
        const dx = (e.x - p.x) * p.facing;
        const dy = Math.abs(e.y - p.y);
        if (dx >= -38 && dx <= reach + e.w * 0.5 && dy < 105) {
          hitAny = true;
          this.damageEnemy(e, baseDmg * this.bonusDamage, p.facing, knockback, isGrandSlam, 'melee');
        }
      });

      this.projectiles.forEach((proj) => {
        if (!proj.fromPlayer && Math.abs(proj.x - (p.x + p.facing * 58)) < 98 && Math.abs(proj.y - (p.y - 30)) < 80) {
          proj.fromPlayer = true;
          proj.vx = p.facing * 540;
          proj.damage *= 2.0;
          proj.color = '#ffd166';
          p.sunlight = Math.min(p.maxSunlight, p.sunlight + 15);
          window.sound.sfxParry();
          this.spawnFloatingText(proj.x, proj.y - 20, '⚾ HOME-RUN BAT REFLECT! +15 SUN', '#ffd166');
        }
      });

      if (hitAny) {
        p.sunlight = Math.min(p.maxSunlight, p.sunlight + sunGain);
        this.updateHUD();
      }
    }
  }

  damageEnemy(e, amount, dir, knockback, isHeavy = false, source = 'skill') {
    if (e.isBoss && e.introTimer > 0) return;

    // SOLAR ARMOR: Dawn's bat bounces off — arrows, parries & Specials crack it!
    if (e.isBoss && e.solarArmorActive) {
      if (source === 'melee') {
        this.player.sunlight = Math.min(this.player.maxSunlight, this.player.sunlight + 4);
        if (!(e.armorMsgCooldown > 0)) {
          e.armorMsgCooldown = 1.2;
          window.sound.sfxParry();
          this.spawnFloatingText(e.x, e.y - e.h - 50, '🛡️ BOUNCED! Use arrows [C] or a Special ☀️!', '#e0aaff');
        }
        return;
      }
      e.armorHitsLeft -= 1;
      window.sound.sfxParry();
      for (let i = 0; i < 10; i++) {
        this.spawnParticle(e.x, e.y - e.h * 0.5, (Math.random() - 0.5) * 300, (Math.random() - 0.5) * 300, '#e0aaff', 0.4);
      }
      if (e.armorHitsLeft <= 0) {
        e.solarArmorActive = false;
        e.dazedTimer = 3.5;
        e.telegraphing = false;
        this.hitStopTimer = 0.12;
        this.triggerScreenShake(14, 0.4);
        this.flashScreen(0.6);
        window.sound.sfxBatSwing(3, true);
        this.showArcadeAlert('⭐ ARMOR SHATTERED — BOSS STAGGERED! GO ALL OUT!', 2400);
      } else {
        this.spawnFloatingText(e.x, e.y - e.h - 50, `🛡️ ARMOR CRACKING! (${e.armorHitsLeft} left)`, '#ffd166');
      }
      return;
    }

    // Door Salesman Frontal Shield Block
    if (e.type === 'boss_salesman' && !e.shieldsOpen && !isHeavy && e.dazedTimer <= 0) {
      this.spawnFloatingText(e.x, e.y - 80, '🚪 BLOCKED BY OAK DOORS! (Dash Behind or Grand Slam!)', '#adb5bd');
      window.sound.sfxParry();
      return;
    }

    // Goblin wooden Shield Guard blocks 1 frontal non-heavy hit (follow-up or Heavy/Special breaks through!)
    if (e.type === 'goblin' && e.guardTimer > 0 && !isHeavy && e.dazedTimer <= 0 && dir !== (e.facing || -1)) {
      e.guardTimer = 0;
      e.knockbackVx = dir * 90;
      window.sound.sfxParry();
      for (let i = 0; i < 5; i++) {
        this.spawnParticle(e.x - dir * 12, e.y - 28, dir * (70 + Math.random() * 120), -60 - Math.random() * 90, '#ffd166', 0.3);
      }
      this.spawnFloatingText(e.x, e.y - e.h - 14, '🛡️ SHIELD BLOCKED!', '#ffd166');
      return;
    }

    let finalDmg = Math.round(amount);

    // Bosses can't be deleted in one burst: cap any single hit (bigger window while staggered)
    if (e.isBoss) {
      const cap = e.maxHp * (e.dazedTimer > 0 ? 0.09 : 0.055);
      finalDmg = Math.min(finalDmg, Math.round(cap));
      if (source === 'melee') {
        e.meleeStreak = (e.meleeStreak || 0) + 1;
        e.streakTimer = 1.6;
        if (e.meleeStreak >= 4 && e.onFloor && !(e.leapCooldown > 0) && e.dazedTimer <= 0) {
          e.meleeStreak = 0;
          e.leapCooldown = 3.0;
          e.leaping = true;
          e.vy = -680;
          e.knockbackVx = dir * 520;
          this.spawnFloatingText(e.x, e.y - e.h - 30, '💨 BOSS LEAPS AWAY! (Watch the landing!)', '#ff9f1c');
        }
      }
    }

    if (e.markedTimer > 0) {
      finalDmg = Math.round(finalDmg * 1.45);
      this.spawnFloatingText(e.x, e.y - e.h - 24, '☀️ MARK EXPLOSION!', '#ffd166');
    }

    if (e.type === 'boss_karen' && (this.player.form === 'elf' || e.burningTimer > 0)) {
      e.burningTimer = 4.0;
      finalDmg = Math.round(finalDmg * 1.5);
    }

    e.hp -= finalDmg;
    e.hitFlashTimer = 0.22;
    e.breach += isHeavy ? 35 : 14;
    if (e.breach >= e.maxBreach) {
      e.breach = 0;
      e.dazedTimer = 2.8;
      this.spawnFloatingText(e.x, e.y - e.h - 18, '⭐ BREACH STUNNED!', '#4cc9f0');
    }

    e.knockbackVx = dir * (e.isBoss ? knockback * 0.3 : knockback);
    window.sound.sfxHit();

    this.spawnFloatingText(
      e.x + (Math.random() - 0.5) * 20,
      e.y - e.h - 6,
      `-${finalDmg}`,
      isHeavy ? '#ffd166' : '#ffffff'
    );

    for (let i = 0; i < (isHeavy ? 14 : 6); i++) {
      this.spawnParticle(
        e.x,
        e.y - e.h * 0.5,
        dir * (80 + Math.random() * 220),
        -40 - Math.random() * 180,
        isHeavy ? '#ffd166' : '#e0aaff',
        0.35
      );
    }
  }

  triggerScreenShake(mag, duration) {
    this.shakeMag = mag;
    this.shakeTimer = duration;
  }

  spawnParticle(x, y, vx, vy, color, life = 0.4) {
    this.particles.push({ x, y, vx, vy, color, life, maxLife: life });
  }

  spawnDustPuff(x, y, count = 6, color = '#e6dce8', spreadVx = 110) {
    for (let i = 0; i < count; i++) {
      this.spawnParticle(
        x + (Math.random() - 0.5) * 18,
        y - 2,
        (Math.random() - 0.5) * spreadVx * 2,
        -20 - Math.random() * 65,
        color,
        0.24 + Math.random() * 0.14
      );
    }
  }

  spawnFloatingText(x, y, text, color = '#ffd166') {
    this.floatingTexts.push({ x, y, text, color, life: 1.05 });
  }

  update(dt) {
    this.time += dt;

    // Update ambient weather particles
    this.weatherParticles.forEach((wp) => {
      wp.x += (wp.vx + Math.sin(this.time * 2 + wp.phase) * 18) * dt;
      wp.y += wp.vy * dt;
      if (wp.x < 0) wp.x += this.width;
      if (wp.y > this.height) wp.y = -10;
    });

    if (this.shakeTimer > 0) this.shakeTimer -= dt;
    if (this.hitStopTimer > 0) {
      this.hitStopTimer -= dt;
      return;
    }

    // Pause gameplay when any modal <dialog> is open
    if (this.paused || this.activeDialogue || document.querySelector('dialog[open]')) {
      this.justPressed = {};
      return;
    }

    this.chapterTime = (this.chapterTime || 0) + dt;

    const p = this.player;
    const stats = this.getActiveStats();

    // Update Moving Platforms first
    if (this.level.movingPlatforms) {
      this.level.movingPlatforms.forEach((mp) => {
        mp.prevX = mp.x;
        mp.prevY = mp.y;
        const osc = (Math.sin(this.time * mp.speed) + 1) * 0.5;
        mp.x = mp.baseX + mp.dx * osc;
        mp.y = mp.baseY + mp.dy * osc;
      });
    }

    // Junie the Star-Bunny Companion Auto-Assist
    if (this.juniperMode) {
      this.junieBoltTimer -= dt;
      if (this.junieBoltTimer <= 0) {
        const target = this.enemies.find((e) => Math.abs(e.x - p.x) < 480);
        if (target) {
          this.junieBoltTimer = 1.25;
          const dir = Math.sign(target.x - p.x) || 1;
          this.projectiles.push({
            x: p.x - p.facing * 35,
            y: p.y - 32,
            vx: dir * 660,
            vy: 0,
            w: 16,
            h: 10,
            damage: 24 * this.bonusDamage,
            fromPlayer: true,
            pierce: false,
            color: '#06d6a0',
            life: 1.1
          });
        }
      }
    }

    // Timers
    if (p.coyoteTimer > 0) p.coyoteTimer -= dt;
    if (p.dashTimer > 0) p.dashTimer -= dt;
    if (p.dashCooldown > 0) p.dashCooldown -= dt;
    if (p.attackTimer > 0) p.attackTimer -= dt;
    if (p.attackCooldown > 0) p.attackCooldown -= dt;
    if (p.comboWindowTimer > 0) {
      p.comboWindowTimer -= dt;
      if (p.comboWindowTimer <= 0) p.sweetSpotActive = false;
    }
    if (p.sweetSpotActive) {
      p.sweetSpotProgress = (p.sweetSpotProgress + dt * 1.4) % 1.0;
    }
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.webbedTimer > 0) p.webbedTimer -= dt;
    if (p.hasteTimer > 0) p.hasteTimer -= dt;
    if (p.skateboardTimer > 0) {
      p.skateboardTimer -= dt;
      if (Math.random() < 0.45) {
        this.spawnParticle(p.x - p.facing * 14, p.y - 4, -p.facing * 40, -20, '#ffd166', 0.45);
      }
      this.enemies.forEach((e) => {
        if (Math.abs(e.x - p.x) < 65 && Math.abs(e.y - p.y) < 45) {
          e.hp -= 20 * dt;
          e.snaredTimer = Math.max(e.snaredTimer, 0.3);
        }
      });
    }
    if (p.rocketTimer > 0) {
      p.rocketTimer -= dt;
      // Trashcan Rocket also smashes Cracked Barricades!
      if (this.level.barricades) {
        this.level.barricades.forEach((bar) => {
          if (!bar.broken && Math.abs(bar.x - p.x) < 60 && Math.abs(bar.y - p.y) < 80) {
            this.shatterBarricade(bar);
          }
        });
      }
      this.enemies.forEach((e) => {
        if (Math.abs(e.x - p.x) < 52 && Math.abs(e.y - p.y) < 60) {
          this.damageEnemy(e, 40 * this.bonusDamage, p.facing, 380, true);
        }
      });
    }
    if (p.parryTimer > 0) p.parryTimer -= dt;
    if (p.homerunTimer > 0) p.homerunTimer -= dt;
    if (p.castTimer > 0) p.castTimer -= dt;
    if (p.hurtTimer > 0) p.hurtTimer -= dt;
    if (p.bouncedTimer > 0) p.bouncedTimer -= dt;

    // Tick In-World Prop Animations (Mushroom spring, Gates, Doors, Orbs/Bells, Chest)
    if (this.level.bouncers) {
      this.level.bouncers.forEach((b) => {
        if ((b.bounceAnim || 0) > 0) b.bounceAnim = Math.max(0, b.bounceAnim - dt * 1.85);
        if ((b.cooldown || 0) > 0) b.cooldown = Math.max(0, b.cooldown - dt);
      });
    }
    if (this.level.gates) {
      this.level.gates.forEach((g) => {
        if ((g.rattleTimer || 0) > 0) g.rattleTimer = Math.max(0, g.rattleTimer - dt);
        if (g.opening) {
          g.openAnim = Math.min(1, (g.openAnim || 0) + dt * 1.6);
          if (g.openAnim >= 1) {
            g.opening = false;
            g.opened = true;
          }
        }
      });
    }
    if (this.level.barricades) {
      this.level.barricades.forEach((bar) => {
        if ((bar.shakeTimer || 0) > 0) bar.shakeTimer = Math.max(0, bar.shakeTimer - dt);
      });
    }
    if (this.level.orbs) {
      this.level.orbs.forEach((orb) => {
        if ((orb.swingTimer || 0) > 0) orb.swingTimer = Math.max(0, orb.swingTimer - dt);
        if ((orb.beamTimer || 0) > 0) orb.beamTimer = Math.max(0, orb.beamTimer - dt);
      });
    }
    if (this.level.victoryPortal && this.level.victoryPortal.chestOpened) {
      const vp = this.level.victoryPortal;
      if ((vp.chestAnim || 0) < 1) vp.chestAnim = Math.min(1, (vp.chestAnim || 0) + dt * 2.8);
    }

    // 1. Character Swap Input (KeyC / KeyR / Tab)
    if (this.justPressed['KeyC'] || this.justPressed['KeyR'] || this.justPressed['Tab']) {
      this.swapCharacterForm();
    }

    // 2. Cycle Equipped Skill Input (KeyQ)
    if (this.justPressed['KeyQ']) {
      this.cycleUnlockedSkill();
    }

    // Mark shrines the player is standing near so their preview sign expands with full descriptions
    if (this.level.shrines) {
      this.level.shrines.forEach((sh) => {
        sh.playerNear = !sh.claimed && Math.abs(p.x - sh.x) < 170 && Math.abs(p.y - sh.y) < 160;
      });
    }

    // 3. Interact Input (KeyE): Ancient Sun-Shrines, Boss Chest, Golden Portal, or Shredder's Skate Ramp!
    if (this.justPressed['KeyE']) {
      let interacted = false;
      if (this.level.shrines) {
        this.level.shrines.forEach((sh) => {
          if (!sh.claimed && Math.abs(p.x - sh.x) < 95 && Math.abs(p.y - sh.y) < 95) {
            sh.claimed = true;
            interacted = true;
            const ids = [sh.rewardSkillId, sh.extraSkillId].filter(Boolean);
            ids.forEach((id) => this.unlockedSkills.add(id));
            this.ensureValidSelectedSkill();
            p.hp = p.maxHp;
            p.sunlight = 100;
            window.sound.sfxSkillCast();
            this.triggerScreenShake(6, 0.2);
            this.spawnFloatingText(sh.x, sh.y - 120, `✨ LEARNED: ${sh.rewardName}!`, '#ffd166');
            this.openShrineBlessing(ids);
          }
        });
      }
      const vp = this.level.victoryPortal;
      if (!interacted && vp) {
        if (!vp.chestOpened && Math.abs(p.x - vp.chestX) < 80 && p.y > 470) {
          interacted = true;
          this.openBossChest();
        } else if (Math.abs(p.x - vp.x) < 85 && p.y > 440) {
          interacted = true;
          this.openVictoryReadout();
        }
      }
      if (!interacted && Math.abs(p.x - this.level.raccoonX) < 105) {
        this.openDialog('dialog-shop');
      }
    }

    // 4. Anti-Gravity Dash Input (KeyL / KeyF / Shift — won't conflict with Mac Cmd+Shift+4 screenshots!)
    const dashPressed =
      this.justPressed['KeyL'] ||
      this.justPressed['KeyF'] ||
      this.justPressed['ShiftLeft'] ||
      this.justPressed['ShiftRight'];
    if (dashPressed && p.canDash && p.dashCooldown <= 0) {
      p.dashTimer = 0.21;
      p.dashCooldown = 0.36;
      p.canDash = false;
      p.vy = 0;
      p.vx = p.facing * stats.dashSpeed;
      window.sound.sfxDash();
      this.spawnDustPuff(p.x, p.y, 4, '#f6eedb', 130);
      for (let i = 0; i < 10; i++) {
        this.spawnParticle(p.x, p.y - 24, -p.facing * 160, (Math.random() - 0.5) * 80, '#ffd166', 0.25);
      }
    }

    // 5. Horizontal Movement & Asymmetric Jump Physics (Keyboard + Gamepad)
    const keyMoveDir =
      (this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0) -
      (this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0);
    const moveDir = keyMoveDir !== 0 ? keyMoveDir : (this.padMoveDir || 0);

    if (p.dashTimer <= 0 && p.rocketTimer <= 0) {
      if (moveDir !== 0) {
        p.facing = moveDir;
        const targetVx = moveDir * stats.speed;
        const step = stats.accel * dt;
        p.vx = p.vx < targetVx ? Math.min(targetVx, p.vx + step) : Math.max(targetVx, p.vx - step);
      } else {
        const step = stats.friction * dt;
        if (Math.abs(p.vx) <= step) p.vx = 0;
        else p.vx -= Math.sign(p.vx) * step;
      }

      if (this.level.windGusts) {
        const cyc = (this.chapterTime || 0) % 5.5;
        this.windGustWarning = cyc >= 3.5 && cyc < 4.1;
        this.windGustActive = cyc >= 4.1;
        const gustForce = this.windGustActive ? -165 : this.windGustWarning ? -65 : -48;
        p.vx += gustForce * dt * 3.2;
      } else {
        this.windGustWarning = false;
        this.windGustActive = false;
        if (this.level.windX) {
          p.vx += this.level.windX * dt * 3.2;
        }
      }

      const jumpPressed =
        this.justPressed['Space'] || this.justPressed['KeyW'] || this.justPressed['ArrowUp'];
      if (jumpPressed) {
        if (p.onFloor || p.coyoteTimer > 0) {
          p.vy = stats.jump;
          p.onFloor = false;
          p.coyoteTimer = 0;
          p.jumpsMade = 1;
          window.sound.sfxJump(false);
          this.spawnDustPuff(p.x, p.y, 6, '#e6dce8', 110);
        } else if (p.jumpsMade < stats.maxJumps) {
          p.vy = stats.jump * 0.95;
          p.jumpsMade++;
          window.sound.sfxJump(true);
          for (let i = 0; i < 12; i++) {
            this.spawnParticle(p.x, p.y, (Math.random() - 0.5) * 200, 60 + Math.random() * 80, '#ffd166', 0.3);
          }
        }
      }

      const jumpHeld = this.keys['Space'] || this.keys['KeyW'] || this.keys['ArrowUp'] || this.padJumpHeld;
      if (!jumpHeld && p.vy < -180 && (p.bouncedTimer || 0) <= 0) {
        p.vy *= 0.65;
      }

      const gravity = p.vy < 0 ? 1320 : 2000;
      p.vy += gravity * dt;
    }

    // Starlight & Atrium Updraft Columns (Ch. 6 & Ch. 7)
    if (this.level.updrafts && p.dashTimer <= 0 && p.rocketTimer <= 0) {
      for (const u of this.level.updrafts) {
        if (p.x >= u.x && p.x <= u.x + u.w && p.y <= u.y + 12 && p.y >= u.y - u.h) {
          const gravCancel = p.vy < 0 ? 1320 : 2000;
          p.vy = Math.max(-460, p.vy - (gravCancel + (u.lift || 1150)) * dt);
          p.onFloor = false;
          p.jumpsMade = Math.min(p.jumpsMade, 1);
          break;
        }
      }
    }

    // 6. Attack & Skill Inputs
    if (this.justPressed['KeyJ'] || this.justPressed['KeyX'] || this.justPressed['AttackClick']) {
      this.performBasicAttack();
    }
    if (this.justPressed['KeyK'] || this.justPressed['KeyZ']) {
      this.castSelectedSkill();
    }

    // 7. Move Player & Handle Barricades, Locked Gates, Platforms, Moving Platforms, Bouncers & Pit Falls!
    const prevY = p.y;
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // Clamp to Ambush Zone if active!
    if (this.activeAmbush) {
      p.x = Math.max(this.activeAmbush.lockMinX + 24, Math.min(this.activeAmbush.lockMaxX - 24, p.x));
    } else if (this.bossArena) {
      p.x = Math.max(this.bossArena.lockMinX + 24, Math.min(this.bossArena.lockMaxX - 24, p.x));
    } else {
      p.x = Math.max(24, Math.min(this.level.width - 24, p.x));
    }

    // Solid Cracked Barricades block horizontal passage until smashed by Dawn or burned by Melith!
    if (this.level.barricades) {
      this.level.barricades.forEach((bar) => {
        if (!bar.broken && Math.abs(p.x - bar.x) < 34 && p.y > bar.y - bar.h) {
          p.x = p.x < bar.x ? bar.x - 34 : bar.x + 34;
        }
      });
    }

    // Towering Locked Portcullis Gates unlock with a Golden Key!
    if (this.level.gates) {
      this.level.gates.forEach((g) => {
        if (!g.opened && !g.opening && Math.abs(p.x - g.x) < 38 && p.y > g.y - g.h) {
          if (this.keysCount > 0) {
            this.keysCount--;
            g.opening = true;
            g.openAnim = 0.01;
            if (typeof window.sound.sfxGateUnlock === 'function') window.sound.sfxGateUnlock();
            else window.sound.sfxGem();
            this.triggerScreenShake(6, 0.25);
            for (let i = 0; i < 26; i++) {
              this.spawnParticle(
                g.x,
                g.y - 84,
                (Math.random() - 0.5) * 320,
                -80 - Math.random() * 240,
                i % 2 === 0 ? '#fae098' : '#2ec48f',
                0.65
              );
            }
            this.showArcadeAlert('IRON GATE UNLOCKED!', 1800);
            this.spawnFloatingText(g.x, g.y - 110, '🗝️ IRON GATE UNLOCKED!', '#06d6a0');
          } else {
            p.x = p.x < g.x ? g.x - 38 : g.x + 38;
            if ((g.rattleTimer || 0) <= 0) {
              g.rattleTimer = 0.38;
              if (typeof window.sound.sfxGateLocked === 'function') window.sound.sfxGateLocked();
              this.spawnFloatingText(g.x, g.y - 120, 'LOCKED · CLEAR AMBUSH FOR KEY!', '#ffd166');
            }
          }
        }
      });
    }

    // Platform & Moving Platform Landing
    const wasOnFloor = p.onFloor;
    const preLandVy = p.vy;
    let landed = false;
    const allPlatforms = [
      ...this.level.platforms,
      ...(this.level.movingPlatforms || [])
    ];
    for (const plat of allPlatforms) {
      if (
        p.x + 14 > plat.x &&
        p.x - 14 < plat.x + plat.w &&
        prevY <= plat.y + 10 &&
        p.y >= plat.y &&
        p.vy >= 0
      ) {
        p.y = plat.y;
        p.vy = 0;
        landed = true;
        if (plat.prevX !== undefined) {
          p.x += plat.x - plat.prevX;
        }
        break;
      }
    }

    if (landed) {
      if (!wasOnFloor && preLandVy > 140) {
        const landDustColor = this.level.sludge && p.y >= 535
          ? '#80ed99'
          : this.level.reality === 'merged'
            ? '#fae098'
            : '#e6dce8';
        this.spawnDustPuff(p.x, p.y, 7, landDustColor, 130);
      }
      p.onFloor = true;
      p.coyoteTimer = 0.12;
      p.jumpsMade = 0;
      p.canDash = true;
    } else {
      p.onFloor = false;
    }

    // Bouncy Spore-Mushrooms (High Spring Launch + Squash-and-Stretch Animation!)
    if (this.level.bouncers) {
      const jumpHeldForBoost = this.keys['Space'] || this.keys['KeyW'] || this.keys['ArrowUp'] || this.padJumpHeld;
      this.level.bouncers.forEach((b) => {
        if ((b.cooldown || 0) <= 0 && Math.abs(p.x - b.x) < 38 && Math.abs(p.y - b.y) < 32 && p.vy >= -40) {
          const baseVy = Math.min(b.jumpVy || -940, -940);
          p.vy = jumpHeldForBoost ? baseVy - 75 : baseVy;
          p.bouncedTimer = 0.65;
          p.onFloor = false;
          p.jumpsMade = 0;
          p.canDash = true;
          b.bounceAnim = 1.0;
          b.cooldown = 0.16;
          if (typeof window.sound.sfxBounce === 'function') window.sound.sfxBounce();
          else window.sound.sfxJump(true);
          for (let i = 0; i < 14; i++) {
            this.spawnParticle(
              b.x + (Math.random() - 0.5) * 28,
              b.y - 24,
              (Math.random() - 0.5) * 220,
              -140 - Math.random() * 220,
              i % 2 === 0 ? '#e0aaff' : '#fae098',
              0.55
            );
          }
          this.spawnFloatingText(b.x, b.y - 54, '🍄 SUPER SPORE BOUNCE!', '#e0aaff');
        }
      });
    }

    // Sunfire Checkpoints
    if (this.level.checkpoints) {
      this.level.checkpoints.forEach((cp) => {
        if (!cp.active && Math.abs(p.x - cp.x) < 55) {
          cp.active = true;
          p.spawnX = cp.x;
          p.spawnY = cp.y - 20;
          p.hp = Math.min(p.maxHp, p.hp + 35);
          window.sound.sfxGem();
          this.spawnFloatingText(cp.x, cp.y - 80, '🔥 SUNFIRE CHECKPOINT SAVED! (+35 HP)', '#ffd166');
        }
      });
    }

    // Bottomless Chasm / Pit Fall Check!
    if (p.y > this.height + 60) {
      this.handlePlayerFallIntoChasm();
    }

    // TMNT Screen-Lock Ambush Zone Check!
    this.updateAmbushZones();

    // Boss Arena Entrance — Pomp & Circumstance!
    this.checkBossArenaEntrance();

    // Update Gadgets, Projectiles, Orbs & Enemies
    this.updateGadgetsAndEnemies(dt);

    // Smooth Camera Tracking (Locked during Ambush!)
    let targetCamX = p.x - this.width * 0.35;
    if (this.activeAmbush) {
      targetCamX = (this.activeAmbush.lockMinX + this.activeAmbush.lockMaxX - this.width) * 0.5;
    } else if (this.bossArena) {
      targetCamX = Math.max(this.bossArena.lockMinX, targetCamX);
    }
    targetCamX = Math.max(0, Math.min(this.level.width - this.width, targetCamX));
    this.cameraX += (targetCamX - this.cameraX) * Math.min(1, dt * 8);

    this.justPressed = {};
    this.updateHUD();
  }

  updateAmbushZones() {
    const p = this.player;
    if (!this.level.ambushes) return;

    // Trigger new Ambush when crossing triggerX
    if (!this.activeAmbush) {
      for (const amb of this.level.ambushes) {
        if (!amb.cleared && p.x >= amb.triggerX) {
          this.activeAmbush = amb;
          amb.waveIndex = 0;
          this.spawnAmbushWave(amb, 0);
          this.showArcadeAlert('⚔️ AMBUSH! DEFEAT THE SQUAD!', 2400);
          window.sound.sfxBossRoar();
          break;
        }
      }
    } else {
      // Check if all enemies in the active ambush wave are defeated
      const remaining = this.enemies.filter((e) => e.fromAmbush);
      if (remaining.length === 0) {
        this.activeAmbush.waveIndex++;
        if (this.activeAmbush.waveIndex < this.activeAmbush.waves.length) {
          this.spawnAmbushWave(this.activeAmbush, this.activeAmbush.waveIndex);
          this.showArcadeAlert(`⚔️ AMBUSH WAVE ${this.activeAmbush.waveIndex + 1}!`, 1800);
        } else {
          // Ambush Cleared!
          const clearedAmb = this.activeAmbush;
          clearedAmb.cleared = true;
          this.activeAmbush = null;
          if (clearedAmb.dropKey) {
            this.pickups.push({
              x: p.x + p.facing * 60,
              y: 505,
              type: 'key',
              value: 1
            });
            this.spawnFloatingText(p.x, p.y - 90, '🗝️ GOLDEN DUNGEON KEY DROPPED!', '#ffd166');
            this.showArcadeAlert('GO! ➔', 2200);
          } else if (clearedAmb.isSanctuaryGuard) {
            this.spawnTreasureFountain({ x: p.x + p.facing * 70, y: 500, spawnX: p.x }, 10, 2);
            this.showArcadeAlert('✨ SANCTUARY CLEARED! OPEN THE CHEST & ENTER THE GOLDEN PORTAL [E]! ➔', 3600);
          } else {
            this.showArcadeAlert('GO! ➔', 2200);
          }
        }
      }
    }
  }

  spawnAmbushWave(amb, waveIdx) {
    const wave = amb.waves[waveIdx] || [];
    wave.forEach((e, idx) => {
      const ent = this.createEnemyEntity(e, 500 + waveIdx * 20 + idx);
      ent.fromAmbush = true;
      this.enemies.push(ent);
      for (let i = 0; i < 12; i++) {
        this.spawnParticle(ent.x, ent.y - 30, (Math.random() - 0.5) * 200, -100, '#ffd166', 0.45);
      }
    });
  }

  handlePlayerFallIntoChasm() {
    const p = this.player;
    p.x = p.spawnX;
    p.y = p.spawnY - 30;
    p.vx = 0;
    p.vy = 0;
    this.damagePlayer(35, true);
    this.spawnFloatingText(p.x, p.y - 60, '⚠️ FELL INTO CHASM! (-35 HP)', '#ef476f');
  }

  updateGadgetsAndEnemies(dt) {
    const p = this.player;

    this.traps.forEach((t) => {
      t.life -= dt;
      this.enemies.forEach((e) => {
        if (Math.abs(e.x - t.x) < t.radius) {
          e.snaredTimer = Math.max(e.snaredTimer, 0.5);
        }
      });
    });
    this.traps = this.traps.filter((t) => t.life > 0);

    this.mirrors.forEach((m) => {
      m.life -= dt;
      this.projectiles.forEach((proj) => {
        if (Math.abs(proj.x - m.x) < 24 && proj.y > m.y && proj.y < m.y + m.h) {
          if (!proj.fromPlayer) {
            proj.life = 0;
            this.spawnFloatingText(m.x, m.y, '💎 MIRROR BLOCKED!', '#4cc9f0');
          } else if (!proj.splitDone) {
            proj.splitDone = true;
            const dir = Math.sign(proj.vx) || 1;
            this.fireArrowProjectile(proj.x, proj.y, dir, proj.damage * 0.85, proj.pierce, -0.24);
            this.fireArrowProjectile(proj.x, proj.y, dir, proj.damage * 0.85, proj.pierce, 0.24);
            this.spawnFloatingText(m.x, m.y - 10, '💎 PRISM TRIPLE SHOT!', '#ffd166');
          }
        }
      });
    });
    this.mirrors = this.mirrors.filter((m) => m.life > 0);

    this.bunnies.forEach((b) => {
      b.life -= dt;
      b.x += b.vx * dt;
      b.vy += 980 * dt;
      b.y += b.vy * dt;
      if (b.y >= 540) {
        b.y = 540;
        b.vy = -240;
        b.vx = -b.vx;
      }
    });
    this.bunnies = this.bunnies.filter((b) => b.life > 0);

    // Overhead Acid Drip Spouts (Ch. 4 Sewer)
    if (this.level.acidDrips) {
      this.level.acidDrips.forEach((drip) => {
        if (this.chapterTime >= (drip.nextDropTime || 0)) {
          drip.nextDropTime = (drip.nextDropTime || this.chapterTime) + (drip.period || 2.6);
          if (Math.abs(drip.x - p.x) < 920) {
            this.projectiles.push({
              x: drip.x,
              y: (drip.y || 120) + 8,
              vx: 0,
              vy: 110,
              gravity: 520,
              w: 14,
              h: 16,
              damage: drip.damage || 12,
              fromPlayer: false,
              style: 'acid',
              color: '#70e000',
              life: 1.35
            });
          }
        }
      });
    }

    // Pickups: Gems, Pizza, and Golden Keys (🗝️)!
    this.pickups.forEach((item) => {
      // Treasure-fountain loot arcs through the air and settles on the floor
      if (item.vy !== undefined) {
        item.vy += 1400 * dt;
        item.x += item.vx * dt;
        item.y += item.vy * dt;
        item.x = Math.max(item.minX || 40, Math.min(item.maxX || this.level.width - 40, item.x));
        if (item.y >= 512) {
          item.y = 512;
          item.vy = undefined;
        }
      }
      // Gentle magnetic pull on dropped Golden Gate Keys so they snap cleanly into reach
      if (item.type === 'key' && item.vy === undefined) {
        const dx = p.x - item.x;
        const dy = (p.y - 26) - item.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 105 && dist > 1) {
          item.x += dx * Math.min(1, dt * 7);
          item.y += dy * Math.min(1, dt * 7);
        }
      }
      if (Math.abs(p.x - item.x) < 38 && Math.abs(p.y - 24 - item.y) < 44) {
        item.collected = true;
        window.sound.sfxGem();
        if (item.type === 'pizza') {
          p.hp = Math.min(p.maxHp, p.hp + item.value);
          this.spawnFloatingText(item.x, item.y - 15, `+${item.value} HP`, '#06d6a0');
        } else if (item.type === 'key') {
          this.keysCount += 1;
          this.spawnFloatingText(item.x, item.y - 20, '🗝️ GOLDEN GATE KEY!', '#ffd166');
        } else {
          this.gems += item.value;
          this.spawnFloatingText(item.x, item.y - 15, `+${item.value} GEMS`, '#4cc9f0');
        }
      }
    });
    this.pickups = this.pickups.filter((i) => !i.collected);

    // Projectiles + Sun-Crystal Orb Activation!
    const projectilePlatforms = [
      ...this.level.platforms,
      ...(this.level.movingPlatforms || [])
    ];
    this.projectiles.forEach((proj) => {
      proj.life -= dt;
      if (proj.gravity) proj.vy += proj.gravity * dt;
      proj.x += proj.vx * dt;
      proj.y += proj.vy * dt;

      if (proj.bounces > 0 && proj.vy > 0) {
        for (const plat of projectilePlatforms) {
          if (
            proj.x >= plat.x &&
            proj.x <= plat.x + plat.w &&
            proj.y >= plat.y &&
            proj.y - proj.vy * dt <= plat.y + 18
          ) {
            proj.y = plat.y - 2;
            proj.vy = -Math.max(180, Math.abs(proj.vy) * 0.58);
            proj.bounces--;
            for (let k = 0; k < 4; k++) {
              this.spawnParticle(proj.x, plat.y - 2, (Math.random() - 0.5) * 140, -50 - Math.random() * 90, '#70e000', 0.35);
            }
            break;
          }
        }
      }

      if (proj.fromPlayer) {
        // Check if Melith's arrow hits a Sun-Crystal Orb!
        if (this.level.orbs) {
          this.level.orbs.forEach((orb) => {
            if (!orb.activated && Math.abs(proj.x - orb.x) < 34 && Math.abs(proj.y - orb.y) < 34) {
              orb.activated = true;
              orb.beamTimer = 0.9;
              proj.life = 0;
              if (orb.bridgePlatform) {
                orb.bridgePlatform.style = 'lightbridge';
                this.level.platforms.push(orb.bridgePlatform);
                for (let k = 0; k < 16; k++) {
                  this.spawnParticle(
                    orb.bridgePlatform.x + (k / 16) * orb.bridgePlatform.w,
                    orb.bridgePlatform.y,
                    0,
                    -60 - Math.random() * 80,
                    k % 2 === 0 ? '#fae098' : '#2ec48f',
                    0.55
                  );
                }
              }
              window.sound.sfxSkillCast();
              this.triggerScreenShake(7, 0.2);
              this.showArcadeAlert('SUN-BRIDGE EXTENDED!', 1900);
              this.spawnFloatingText(orb.x, orb.y - 30, 'LIGHT BRIDGE SUMMONED!', '#06d6a0');
            }
          });
        }

        // Check if Melith's arrow hits a Briar Bramble barricade!
        if (this.level.barricades) {
          this.level.barricades.forEach((bar) => {
            if (!bar.broken && bar.briar && Math.abs(proj.x - bar.x) < 32 && proj.y > bar.y - bar.h && proj.y < bar.y) {
              proj.life = 0;
              bar.hits = (bar.hits || 0) + 1;
              if (bar.hits >= 2) {
                this.shatterBarricade(bar);
              } else {
                bar.shakeTimer = 0.26;
                this.triggerScreenShake(4, 0.12);
                for (let i = 0; i < 10; i++) {
                  this.spawnParticle(bar.x, proj.y, (Math.random() - 0.5) * 140, -60 - Math.random() * 80, '#ff5400', 0.35);
                }
                this.spawnFloatingText(bar.x, bar.y - 70, 'BRIARS IGNITED! SHOOT AGAIN!', '#ff9f1c');
              }
            }
          });
        }

        this.enemies.forEach((e) => {
          if (proj.hitIds && proj.hitIds.has(e.id)) return;
          if (
            Math.abs(proj.x - e.x) < e.w * 0.6 + proj.w * 0.5 &&
            proj.y > e.y - e.h - 10 &&
            proj.y < e.y + 10
          ) {
            if (proj.hitIds) proj.hitIds.add(e.id);
            this.damageEnemy(e, proj.damage, Math.sign(proj.vx) || 1, proj.pierce ? 220 : 95, proj.pierce, 'arrow');
            if (!proj.pierce) proj.life = 0;
          }
        });
      } else {
        if (Math.abs(proj.x - p.x) < 22 && proj.y > p.y - 52 && proj.y < p.y) {
          if (p.parryTimer > 0) {
            proj.fromPlayer = true;
            proj.style = null;
            proj.bounces = 0;
            proj.vx = -proj.vx * 1.5;
            proj.damage *= 2.2;
            proj.color = '#ffd166';
            p.sunlight = Math.min(p.maxSunlight, p.sunlight + 25);
            window.sound.sfxParry();
            this.spawnFloatingText(p.x, p.y - 65, '🛡️ PARRIED! +25 SUNLIGHT!', '#ffd166');
          } else if (p.invulnTimer <= 0 && p.dashTimer <= 0) {
            proj.life = 0;
            if (proj.isWeb) {
              p.webbedTimer = 3.5;
              this.spawnFloatingText(p.x, p.y - 58, '🕸️ WEBBED! (Double-Jump Grounded!)', '#e0aaff');
            }
            this.damagePlayer(proj.damage);
          }
        }
      }
    });
    this.projectiles = this.projectiles.filter((pr) => pr.life > 0);

    // Enemy Gravity, Platform Grounding, Ledge Awareness & Boss Phases
    const allPlatforms = [
      ...this.level.platforms,
      ...(this.level.movingPlatforms || [])
    ];
    const hasSupportAt = (xPos, yPos) => {
      for (const plat of allPlatforms) {
        if (xPos + 8 >= plat.x && xPos - 8 <= plat.x + plat.w && Math.abs(yPos - plat.y) <= 18) {
          return plat;
        }
      }
      return null;
    };

    this.enemies.forEach((e) => {
      e.animTime = (e.animTime || 0) + dt;
      if (e.dazedTimer > 0) e.dazedTimer -= dt;
      if (e.snaredTimer > 0) e.snaredTimer -= dt;
      if (e.markedTimer > 0) e.markedTimer -= dt;
      if (e.confusedTimer > 0) e.confusedTimer -= dt;
      if (e.hitFlashTimer > 0) e.hitFlashTimer -= dt;
      if (e.attackPoseTimer > 0) e.attackPoseTimer -= dt;
      if (e.guardTimer > 0) e.guardTimer -= dt;
      if (e.mirrorFlashTimer > 0) e.mirrorFlashTimer -= dt;
      if (e.type === 'boss_suzanna') e.mirrorForm = p.form;
      if (e.burningTimer > 0) {
        e.burningTimer -= dt;
        if (!e.solarArmorActive) e.hp -= 18 * dt;
      }
      if (e.isBoss && e.hp > 0) this.checkBossPhase(e);

      if (Math.abs(e.knockbackVx) > 10) {
        e.x += e.knockbackVx * dt;
        e.knockbackVx *= Math.pow(0.08, dt);
        if (Math.abs(e.knockbackVx) > 160) {
          this.enemies.forEach((other) => {
            if (other !== e && Math.abs(other.x - e.x) < 44 && Math.abs(other.y - e.y) < 55) {
              other.hp -= 30;
              other.knockbackVx = e.knockbackVx * 0.85;
              this.spawnFloatingText(other.x, other.y - 55, '🎳 BOWLING STRIKE! -30', '#ffd166');
            }
          });
        }
      }

      if (Math.abs(e.dashVx || 0) > 10) {
        const dashStepDir = Math.sign(e.dashVx);
        const nextDashX = e.x + e.dashVx * dt;
        if (!e.onFloor || hasSupportAt(nextDashX + dashStepDir * 14, e.y) !== null) {
          e.x = nextDashX;
        } else {
          e.dashVx = 0;
        }
        e.dashVx *= Math.pow(0.06, dt);
      }

      // Apply Real Gravity & Platform Landing so Enemies NEVER Float in Mid-Air!
      const prevEy = e.y;
      e.vy = (e.vy || 0) + 1750 * dt;
      e.y += e.vy * dt;

      let enemyLanded = false;
      for (const plat of allPlatforms) {
        if (
          e.x + 12 >= plat.x &&
          e.x - 12 <= plat.x + plat.w &&
          prevEy <= plat.y + 16 &&
          e.y >= plat.y &&
          e.vy >= 0
        ) {
          e.y = plat.y;
          e.vy = 0;
          enemyLanded = true;
          if (plat.prevX !== undefined) {
            e.x += plat.x - plat.prevX;
          }
          break;
        }
      }
      e.onFloor = enemyLanded;

      // Boss leap landing => ground shockwave the player must jump over!
      if (e.isBoss && e.leaping && enemyLanded) {
        e.leaping = false;
        this.bossShockwave(e);
      }

      // If an enemy is knocked into a bottomless chasm, defeat them! (Bosses leap back onto the stage)
      if (e.y > this.height + 70) {
        if (e.isBoss) {
          e.y = 320;
          e.vy = 0;
          e.x = Math.max(200, Math.min(this.level.width - 300, p.x + 180));
        } else {
          e.hp = 0;
          this.spawnFloatingText(e.x, this.height - 40, '💥 RING OUT!', '#ffd166');
          return;
        }
      }

      e.x = Math.max(40, Math.min(this.level.width - 40, e.x));

      if (e.isBoss) {
        if (e.armorMsgCooldown > 0) e.armorMsgCooldown -= dt;
        if (e.leapCooldown > 0) e.leapCooldown -= dt;
        if (e.streakTimer > 0) {
          e.streakTimer -= dt;
          if (e.streakTimer <= 0) e.meleeStreak = 0;
        }
        // Frozen during the dramatic title-card entrance
        if (e.introTimer > 0) {
          e.introTimer -= dt;
          e.facing = Math.sign(p.x - e.x) || -1;
          return;
        }
        // Telegraphed attack wind-up resolves into the real attack
        if (e.telegraphing) {
          if (e.dazedTimer > 0 || e.snaredTimer > 0) {
            e.telegraphing = false;
            e.aiTimer = 1.0;
          } else {
            e.telegraphTimer -= dt;
            if (e.telegraphTimer <= 0) {
              e.telegraphing = false;
              this.runEnemySpecialAI(e);
              if (e.phase >= 2 && Math.random() < (e.phase >= 3 ? 0.55 : 0.35)) {
                this.bossShockwave(e);
              }
            }
          }
        }
      }

      if (e.dazedTimer > 0 || e.snaredTimer > 0) {
        e.windupTimer = 0;
        e.guardTimer = 0;
        e.isMoving = false;
        return;
      }

      const distToPlayer = p.x - e.x;
      e.facing = distToPlayer >= 0 ? 1 : -1;

      if (e.confusedTimer > 0) {
        e.isMoving = false;
        e.windupTimer = 0;
        const nextX = e.x + Math.sin(this.time * 10 + e.id) * 90 * dt;
        if (!e.onFloor || hasSupportAt(nextX, e.y)) {
          e.x = nextX;
        }
        return;
      }

      if (Math.abs(distToPlayer) < 720) {
        const enraged = e.isBoss && e.hp < e.maxHp * 0.5;
        const minorSpec = !e.isBoss ? MINOR_ENEMY_SPECS[e.type] : null;
        const baseSpeed = e.isBoss ? (enraged ? 128 : 94) : (minorSpec ? minorSpec.speed : 102);
        const slowMult = (!e.isBoss && (e.windupTimer > 0 || e.guardTimer > 0)) ? 0.25 : 1;
        const moveSpeed = baseSpeed * slowMult;
        let movedThisFrame = false;

        if (Math.abs(distToPlayer) > 48 && Math.abs(p.y - e.y) < 160) {
          const stepDir = Math.sign(distToPlayer);
          const nextX = e.x + stepDir * moveSpeed * dt;
          // Ledge Awareness: If enemy is on an elevated ledge (above y=530) or facing a chasm,
          // only step off if the player is below them and it's a safe drop onto the ground floor (not a chasm!),
          // otherwise patrol to the ledge edge without walking into thin air!
          const currentSupport = hasSupportAt(e.x + stepDir * 16, e.y);
          const groundBelowDrop = hasSupportAt(nextX + stepDir * 24, 540);
          const wantsToDropToPlayer = p.y > e.y + 35 && groundBelowDrop !== null;
          if (!e.onFloor || currentSupport !== null || wantsToDropToPlayer) {
            e.x = nextX;
            movedThisFrame = true;
          }
        }
        e.isMoving = movedThisFrame;

        if (Math.abs(distToPlayer) < (e.isBoss ? 54 : 32) && Math.abs(p.y - e.y) < 56) {
          if (p.parryTimer > 0) {
            this.damageEnemy(e, e.atk * 2.0, -e.facing, 320, true);
            p.sunlight = Math.min(p.maxSunlight, p.sunlight + 25);
            window.sound.sfxParry();
            this.spawnFloatingText(p.x, p.y - 65, '🛡️ PARRIED! +25 SUNLIGHT!', '#ffd166');
            p.parryTimer = 0;
          } else if (p.invulnTimer <= 0 && p.dashTimer <= 0) {
            this.damagePlayer(e.atk);
          }
        }

        if (e.isBoss) {
          e.aiTimer -= dt;
          if (e.aiTimer <= 0 && !e.telegraphing) {
            e.telegraphing = true;
            e.telegraphTimer = e.phase >= 3 ? 0.45 : e.phase >= 2 ? 0.55 : 0.7;
            e.aiTimer = 99;
          }
        } else if (e.windupTimer > 0) {
          e.windupTimer -= dt;
          if (e.windupTimer <= 0) {
            e.windupTimer = 0;
            e.attackPoseTimer = 0.28;
            this.runEnemySpecialAI(e);
          }
        } else {
          e.aiTimer -= dt;
          const triggerRange = minorSpec ? minorSpec.range : 520;
          if (e.aiTimer <= 0 && Math.abs(distToPlayer) <= triggerRange && Math.abs(p.y - e.y) < 180) {
            if (minorSpec) {
              e.windupTimer = minorSpec.windup;
              e.aiTimer = 99;
            } else {
              this.runEnemySpecialAI(e);
            }
          }
        }
      } else {
        e.isMoving = false;
        e.windupTimer = 0;
      }
    });

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hp <= 0) {
        this.handleEnemyDefeated(e);
        this.enemies.splice(i, 1);
      }
    }

    this.koEffects.forEach((ko) => {
      ko.life -= dt;
      ko.vy += 1200 * dt;
      ko.x += ko.vx * dt;
      ko.y += ko.vy * dt;
      ko.rot += ko.rotSpeed * dt;
    });
    this.koEffects = this.koEffects.filter((ko) => ko.life > 0);

    this.particles.forEach((pt) => {
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    });
    this.particles = this.particles.filter((pt) => pt.life > 0);

    this.floatingTexts.forEach((ft) => {
      ft.life -= dt;
      ft.y -= 38 * dt;
    });
    this.floatingTexts = this.floatingTexts.filter((ft) => ft.life > 0);
  }

  runEnemySpecialAI(e) {
    const p = this.player;
    const dir = Math.sign(p.x - e.x) || -1;
    const enraged = e.isBoss && e.hp < e.maxHp * 0.5;

    const step = (e.attackStep = ((e.attackStep || 0) + 1) % 3);

    if (e.type === 'boss_kimmy') {
      e.aiTimer = enraged ? 1.45 : 2.0;
      if (step === 0) {
        // Move 1: Moss-Spider Web Spray (spread of 2 when enraged)
        const offsets = enraged ? [-22, 22] : [0];
        offsets.forEach((vyOff) => {
          this.projectiles.push({
            x: e.x + dir * 36,
            y: e.y - 44,
            vx: dir * 390,
            vy: vyOff,
            w: 20,
            h: 18,
            damage: e.atk,
            fromPlayer: false,
            isWeb: true,
            color: '#e0aaff',
            life: 2.2
          });
        });
        this.spawnFloatingText(e.x, e.y - 96, '🕸️ MOSS-SPIDER WEB SPRAY!', '#e0aaff');
      } else if (step === 1) {
        // Move 2: Arcing Dynamite Barrage!
        const count = enraged ? 3 : 2;
        for (let i = 0; i < count; i++) {
          this.projectiles.push({
            x: e.x + dir * 36,
            y: e.y - 58,
            vx: dir * (270 + i * 95),
            vy: -240 - i * 35,
            gravity: 540,
            w: 18,
            h: 18,
            damage: e.atk + 4,
            fromPlayer: false,
            color: '#ef233c',
            life: 2.2
          });
        }
        this.spawnFloatingText(e.x, e.y - 96, '🧨 KIMMY DYNAMITE BARRAGE!', '#ffd166');
      } else {
        // Move 3: Spider Fang Leap-Slam Charge!
        e.leaping = true;
        e.vy = -520;
        e.knockbackVx = dir * 440;
        this.spawnFloatingText(e.x, e.y - 96, '🕷️ FANG LEAP-SLAM CHARGE!!', '#ff9f1c');
      }
    } else if (e.type === 'boss_salesman') {
      e.aiTimer = enraged ? 1.55 : 2.1;
      if (step === 0) {
        // Move 1: Golden Contract Fan Volley (Doors Swing OPEN -> vulnerable!)
        e.shieldsOpen = true;
        this.spawnFloatingText(e.x, e.y - 102, '📋 GOLDEN CONTRACT VOLLEY! (Doors Open!)', '#06d6a0');
        [-38, 0, 38].forEach((vyOff) => {
          this.projectiles.push({
            x: e.x + dir * 34,
            y: e.y - 54,
            vx: dir * 420,
            vy: vyOff,
            w: 22,
            h: 14,
            damage: e.atk,
            fromPlayer: false,
            color: '#ffd166',
            life: 2.1
          });
        });
      } else if (step === 1) {
        // Move 2: Double Oak Door Bulldozer Rush (Doors Guarding!)
        e.shieldsOpen = false;
        e.knockbackVx = dir * 460;
        this.bossShockwave(e);
        this.spawnFloatingText(e.x, e.y - 102, '🚪 DOUBLE OAK DOOR BULLDOZER!!', '#ff9f1c');
      } else {
        // Move 3: Heavy Leather Briefcase Lob (Doors Open!)
        e.shieldsOpen = true;
        this.spawnFloatingText(e.x, e.y - 102, '💼 HEAVY BRIEFCASE BOMB! (Doors Open!)', '#ffd166');
        [0, enraged ? 1 : -1].forEach((idx) => {
          if (idx < 0) return;
          this.projectiles.push({
            x: e.x + dir * 34,
            y: e.y - 66,
            vx: dir * (310 + idx * 110),
            vy: -290,
            gravity: 600,
            w: 26,
            h: 22,
            damage: e.atk + 5,
            fromPlayer: false,
            color: '#e09f3e',
            life: 2.3
          });
        });
      }
    } else if (e.type === 'boss_karen') {
      e.aiTimer = enraged ? 1.55 : 2.15;
      if (step === 0) {
        // Move 1: Sonic Megaphone Shout Ring-Burst
        this.spawnFloatingText(e.x, e.y - 115, '📢 "SPEAK TO YOUR MANAGER!!"', '#f72585');
        [-45, -15, 15, 45].forEach((vyOff) => {
          this.projectiles.push({
            x: e.x + dir * 34,
            y: e.y - 56,
            vx: dir * 430,
            vy: vyOff,
            w: 22,
            h: 22,
            damage: e.atk,
            fromPlayer: false,
            color: '#f72585',
            life: 2.0
          });
        });
      } else if (step === 1) {
        // Move 2: Flammable Aqua-Net Aerosol Flamethrower Cloud!
        this.spawnFloatingText(e.x, e.y - 115, '🧴 FLAMMABLE HAIRSPRAY CLOUD!', '#4cc9f0');
        [-25, 0, 25].forEach((vyOff, idx) => {
          this.projectiles.push({
            x: e.x + dir * 38,
            y: e.y - 58,
            vx: dir * (280 + idx * 55),
            vy: vyOff,
            w: 28,
            h: 26,
            damage: e.atk,
            fromPlayer: false,
            isWeb: true,
            color: e.burningTimer > 0 ? '#ff5400' : '#4cc9f0',
            life: 2.4
          });
        });
      } else {
        // Move 3: HOA Citation Leap-Slam Lunge!
        e.leaping = true;
        e.vy = -510;
        e.knockbackVx = dir * 460;
        this.spawnFloatingText(e.x, e.y - 115, '👠 POWER-WALK STOMP LUNGE!!', '#ffd166');
      }
    } else if (e.type === 'boss_pyramid') {
      e.aiTimer = enraged ? 1.5 : 2.05;
      if (step === 0) {
        // Move 1: Dad's Golden Pyramid Laser Tri-Beam!
        this.spawnFloatingText(e.x, e.y - 118, '📐 DAD’S GOLDEN PYRAMID TRI-BEAM!', '#ffd166');
        [-36, 0, 36].forEach((vyOff) => {
          this.projectiles.push({
            x: e.x + dir * 40,
            y: e.y - 62,
            vx: dir * 480,
            vy: vyOff,
            w: 32,
            h: 12,
            damage: e.atk,
            fromPlayer: false,
            color: '#ffd166',
            life: 2.1
          });
        });
      } else if (step === 1) {
        // Move 2: Mom's Herbal Supplement Shaker Lob!
        this.spawnFloatingText(e.x, e.y - 118, '🥤 MOM’S HERBAL SHAKER BARRAGE!', '#80ed99');
        [0, 1, 2].forEach((i) => {
          this.projectiles.push({
            x: e.x + dir * 34,
            y: e.y - 68,
            vx: dir * (240 + i * 95),
            vy: -270 - i * 30,
            gravity: 580,
            w: 20,
            h: 24,
            damage: e.atk + 3,
            fromPlayer: false,
            color: '#80ed99',
            life: 2.3
          });
        });
      } else {
        // Move 3: Kid's Kick-Scooter Wheelie Blitz!
        e.leaping = true;
        e.vy = -440;
        e.knockbackVx = dir * 520;
        this.spawnFloatingText(e.x, e.y - 118, '🛴 KID’S KICK-SCOOTER WHEELIE BLITZ!!', '#ff4d6d');
      }
    } else if (e.type === 'boss_suzanna') {
      e.aiTimer = enraged ? 1.35 : 1.85;
      e.mirrorForm = p.form;
      if (e.mirrorForm === 'elf') {
        // DARK MIRROR ARCHER MOVESET (when player is Melith!)
        if (step === 0) {
          this.spawnFloatingText(e.x, e.y - 112, '🏹 SHADOW PIERCING TRI-VOLLEY!', '#e0aaff');
          [-45, 0, 45].forEach((vyOff) => {
            this.projectiles.push({
              x: e.x + dir * 36,
              y: e.y - 52,
              vx: dir * 540,
              vy: vyOff,
              w: 30,
              h: 8,
              damage: e.atk,
              fromPlayer: false,
              color: '#e0aaff',
              life: 2.1
            });
          });
        } else if (step === 1) {
          this.spawnFloatingText(e.x, e.y - 112, '🌧️ DARK NOVA RAIN (STARFALL)!', '#b565f7');
          for (let i = -3; i <= 3; i++) {
            this.projectiles.push({
              x: p.x + i * 52,
              y: p.y - 320 - Math.abs(i) * 22,
              vx: (Math.random() - 0.5) * 30,
              vy: 470,
              w: 10,
              h: 24,
              damage: e.atk,
              fromPlayer: false,
              color: '#b565f7',
              life: 1.4
            });
          }
        } else {
          // Shadow Backstep + Snare Shot
          e.vy = -340;
          e.knockbackVx = -dir * 340;
          this.spawnFloatingText(e.x, e.y - 112, '⛓️ SHADOW SNARE BACKSTEP!', '#ff4d6d');
          this.projectiles.push({
            x: e.x + dir * 32,
            y: e.y - 48,
            vx: dir * 490,
            vy: 0,
            w: 24,
            h: 16,
            damage: e.atk,
            fromPlayer: false,
            isWeb: true,
            color: '#ff4d6d',
            life: 2.0
          });
        }
      } else {
        // DARK MIRROR SCRAPPER MOVESET (when player is Dawn!)
        if (step === 0) {
          this.spawnFloatingText(e.x, e.y - 112, '🏏 SHADOW-BAT CRESCENT SLASH!', '#b565f7');
          [-28, 28].forEach((vyOff) => {
            this.projectiles.push({
              x: e.x + dir * 38,
              y: e.y - 52,
              vx: dir * 470,
              vy: vyOff,
              w: 30,
              h: 26,
              damage: e.atk + 2,
              fromPlayer: false,
              color: '#b565f7',
              life: 2.0
            });
          });
        } else if (step === 1) {
          e.leaping = true;
          e.vy = -520;
          e.knockbackVx = dir * 500;
          this.spawnFloatingText(e.x, e.y - 112, '⚾ DARK GRAND-SLAM LEAP!!', '#e0aaff');
        } else {
          e.knockbackVx = dir * 560;
          this.bossShockwave(e);
          this.spawnFloatingText(e.x, e.y - 112, '🛹 SHADOW BLITZ RUSH!!', '#ff4d6d');
        }
      }
    } else if (e.isBoss) {
      // TROLL KING GAX'NAR (Castle Shadow & Finale Reality Breaker)
      e.aiTimer = enraged ? 1.4 : 1.9;
      window.sound.sfxBossRoar();
      if (e.type === 'boss_gaxnar_final') {
        const bgCycle = ['boss_gaxnar', 'woods', 'suburbs'];
        const nextIdx = (bgCycle.indexOf(this.level.bgKey) + 1) % bgCycle.length;
        this.level.bgKey = bgCycle[nextIdx];
        this.spawnFloatingText(e.x, e.y - 165, '⚡ REALITY TEAR SHIFT!!', '#00f5d4');
      }
      if (step === 0) {
        // Move 1: Dark Void Vortex Volley
        [-50, -25, 0, 25, 50].forEach((vyOff, idx) => {
          if (!enraged && idx % 2 === 1) return;
          this.projectiles.push({
            x: e.x + dir * 44,
            y: e.y - 78,
            vx: dir * 460,
            vy: vyOff,
            w: 28,
            h: 14,
            damage: e.atk,
            fromPlayer: false,
            color: idx % 2 === 0 ? '#00f5d4' : '#b565f7',
            life: 2.2
          });
        });
      } else if (step === 1) {
        // Move 2: Colossal Staff Ground-Slam Leap!
        e.leaping = true;
        e.vy = -660;
        e.knockbackVx = dir * 360;
        this.spawnFloatingText(e.x, e.y - 140, '🔨 COLOSSAL VOID SLAM!!', '#ffd166');
      } else {
        // Move 3: Eclipse Meteor Rain from above!
        this.spawnFloatingText(e.x, e.y - 140, '☄️ ECLIPSE METEOR RAIN!!', '#ff4d6d');
        for (let i = -2; i <= 2; i++) {
          this.projectiles.push({
            x: p.x + i * 70,
            y: p.y - 340 - Math.abs(i) * 30,
            vx: dir * 40,
            vy: 440,
            w: 20,
            h: 26,
            damage: e.atk + 3,
            fromPlayer: false,
            color: '#00f5d4',
            life: 1.5
          });
        }
      }
    } else {
      const spec = MINOR_ENEMY_SPECS[e.type];
      e.aiTimer = spec ? spec.cooldown : 2.2;
      e.moveStep = (e.moveStep || 0) + 1;

      if (e.type === 'goblin') {
        if (e.moveStep % 2 === 1) {
          e.guardTimer = 1.35;
          this.spawnFloatingText(e.x, e.y - e.h - 14, '🛡️ SHIELD UP!', '#ffd166');
        } else {
          e.dashVx = dir * 290;
          if (e.onFloor) e.vy = -170;
          this.spawnFloatingText(e.x, e.y - e.h - 14, '🏏 LUNGE!', '#80ed99');
        }
      } else if (e.type === 'spider') {
        if (Math.abs(p.x - e.x) > 130) {
          this.projectiles.push({
            x: e.x + dir * 20,
            y: e.y - 24,
            vx: dir * 320,
            vy: -50,
            gravity: 160,
            w: 18,
            h: 18,
            damage: e.atk,
            fromPlayer: false,
            isWeb: true,
            style: 'web',
            color: '#e0aaff',
            life: 2.0
          });
        } else {
          e.vy = -310;
          e.dashVx = dir * 310;
        }
      } else if (e.type === 'mushroom') {
        const vxList = [85, 165, 240];
        const vyList = [-260, -310, -240];
        const dmg = Math.max(8, Math.round(e.atk * 0.85));
        for (let i = 0; i < 3; i++) {
          this.projectiles.push({
            x: e.x + dir * 10,
            y: e.y - e.h + 6,
            vx: dir * vxList[i],
            vy: vyList[i],
            gravity: 210,
            w: 14,
            h: 14,
            damage: dmg,
            fromPlayer: false,
            style: 'spore',
            color: '#a7f3d0',
            life: 2.3
          });
        }
      } else if (e.type === 'rabbit') {
        if (e.onFloor) e.vy = -420;
        e.dashVx = dir * 290;
      } else if (e.type === 'trashcan') {
        if (e.moveStep % 2 === 1) {
          e.dashVx = dir * 330;
          this.spawnFloatingText(e.x, e.y - e.h - 12, '🗑️ TRASH ROLL!', '#adb5bd');
        } else {
          this.projectiles.push({
            x: e.x + dir * 16,
            y: e.y - e.h + 8,
            vx: dir * 270,
            vy: -290,
            gravity: 560,
            w: 16,
            h: 16,
            damage: e.atk,
            fromPlayer: false,
            style: 'trash',
            color: '#ffd166',
            life: 2.0
          });
        }
      } else if (e.type === 'mailman') {
        const offsets = e.moveStep % 3 === 0 ? [-35, 20] : [0];
        offsets.forEach((vyOff) => {
          this.projectiles.push({
            x: e.x + dir * 22,
            y: e.y - 36,
            vx: dir * 370,
            vy: vyOff,
            w: 20,
            h: 14,
            damage: e.atk,
            fromPlayer: false,
            style: 'envelope',
            color: '#ffffff',
            life: 1.8
          });
        });
      } else if (e.type === 'joggers') {
        e.dashVx = dir * 390;
        this.spawnFloatingText(e.x, e.y - e.h - 12, '🏃 STROLLER SPRINT!', '#ff758f');
      } else if (e.type === 'slime') {
        this.projectiles.push({
          x: e.x + dir * 20,
          y: e.y - 26,
          vx: dir * 280,
          vy: -240,
          gravity: 520,
          bounces: 1,
          w: 18,
          h: 18,
          damage: e.atk,
          fromPlayer: false,
          style: 'acid',
          color: '#70e000',
          life: 2.2
        });
        if (e.onFloor) e.vy = -210;
      } else if (e.type === 'rat') {
        if (e.onFloor) e.vy = -300;
        e.dashVx = dir * 370;
      } else if (e.type === 'luggage') {
        e.dashVx = dir * 340;
        if (e.onFloor) e.vy = -210;
        this.spawnFloatingText(e.x, e.y - e.h - 12, '🧳 BAGGAGE RAM!', '#ffd166');
      } else if (e.type === 'cerealbox') {
        const shapes = ['heart', 'star', 'moon'];
        const colors = ['#ff758f', '#ffd166', '#4cc9f0'];
        const vys = [-90, -10, 60];
        const dmg = Math.max(8, Math.round(e.atk * 0.8));
        for (let i = 0; i < 3; i++) {
          this.projectiles.push({
            x: e.x + dir * 22,
            y: e.y - 36,
            vx: dir * 310,
            vy: vys[i],
            w: 14,
            h: 14,
            damage: dmg,
            fromPlayer: false,
            style: 'marshmallow',
            charmShape: shapes[i],
            charmColor: colors[i],
            color: colors[i],
            life: 1.7
          });
        }
      }
    }

    if (this.shredderAlly && e.isBoss && Math.random() < 0.65) {
      this.damageEnemy(e, 38, -dir, 120, false);
      this.spawnFloatingText(e.x, e.y - e.h - 32, '🦝🍕 SHREDDER PIZZA ASSIST! -38', '#ffd166');
    }
  }

  handleEnemyDefeated(e) {
    const gemDrop = e.isBoss ? 35 : 4;
    this.gems += gemDrop;
    this.chapterKills = (this.chapterKills || 0) + 1;
    window.sound.sfxGem();
    this.spawnFloatingText(e.x, e.y - 52, `💎 +${gemDrop}`, '#4cc9f0');

    if (!e.isBoss) {
      const awayDir = this.player && e.x < this.player.x ? -1 : 1;
      this.koEffects.push({
        type: e.type,
        x: e.x,
        y: e.y,
        h: e.h || 44,
        facing: e.facing || -1,
        vx: awayDir * (140 + Math.random() * 80),
        vy: -310,
        rot: 0,
        rotSpeed: awayDir * 9.5,
        life: 0.42,
        maxLife: 0.42
      });
      for (let i = 0; i < 10; i++) {
        this.spawnParticle(
          e.x,
          e.y - (e.h || 40) * 0.5,
          (Math.random() - 0.5) * 260,
          -60 - Math.random() * 200,
          i % 3 === 0 ? '#ffd166' : i % 3 === 1 ? '#ffffff' : '#e0aaff',
          0.42
        );
      }
      this.hitStopTimer = Math.max(this.hitStopTimer || 0, 0.032);
      this.triggerScreenShake(3.5, 0.09);
    }

    if (e.type === 'rabbit') {
      this.rescuedBunnies++;
      window.sound.sfxBunnyPurify();
      this.spawnFloatingText(e.x, e.y - 36, '🐰 PURIFIED SUN-BUNNY RESCUED!', '#ffd166');
      this.bunnies.push({ x: e.x, y: e.y, vx: 80, vy: -220, life: 3.5 });
      for (let i = 0; i < 16; i++) {
        this.spawnParticle(
          e.x,
          e.y - 24,
          (Math.random() - 0.5) * 280,
          -90 - Math.random() * 220,
          i % 3 === 0 ? '#06d6a0' : i % 3 === 1 ? '#ffd166' : '#ffffff',
          0.55
        );
      }
    }

    if (e.isBoss && e.id === 999) {
      this.onChapterBossDefeated(e);
    } else if (e.isBoss) {
      // Boss Rush gauntlet mini-boss
      this.triggerScreenShake(14, 0.4);
      this.flashScreen(0.5);
      this.showArcadeAlert(`🏆 ${this.cleanBossName(e.name)} DOWN! KEEP GOING ➔`, 2400);
      this.spawnTreasureFountain(e, 6, 1);
    }
  }

  cleanBossName(name = '') {
    return name.replace(/^.*?(BOSS|GAUNTLET[^:]*):\s*/i, '').trim();
  }

  flashScreen(opacity = 0.6, ms = 160) {
    const flash = document.getElementById('reality-flash');
    if (!flash) return;
    flash.style.opacity = String(opacity);
    setTimeout(() => {
      flash.style.opacity = '0';
    }, ms);
  }

  showBossBanner(stripeText, e, hintText, duration = 3200) {
    const banner = document.getElementById('boss-intro-banner');
    if (!banner) return;
    const meta = (window.BOSS_META && window.BOSS_META[e.type]) || {};
    const stripe = document.getElementById('boss-intro-stripe');
    if (stripe) stripe.textContent = stripeText;
    const portrait = document.getElementById('boss-intro-portrait');
    if (portrait) portrait.src = e.portrait || meta.portrait || 'assets/sprites/portrait_kimmy.png?v=3';
    const sub = document.getElementById('boss-intro-subtitle');
    if (sub) sub.textContent = e.titleCardSub || meta.titleCardSub || 'CHAPTER BOSS';
    const nm = document.getElementById('boss-intro-name');
    if (nm) nm.textContent = this.cleanBossName(e.name);
    const hint = document.getElementById('boss-intro-hint');
    if (hint) hint.textContent = hintText || e.mechanicHint || meta.mechanicHint || '';
    // Restart pop animation
    banner.classList.add('hidden');
    void banner.offsetWidth;
    banner.classList.remove('hidden');
    if (this.bossBannerTimeout) clearTimeout(this.bossBannerTimeout);
    this.bossBannerTimeout = setTimeout(() => banner.classList.add('hidden'), duration);
  }

  // BOSS ARENA ENTRANCE: title card, roar, music swap, arena seal
  checkBossArenaEntrance() {
    if (!this.enemies || !this.player) return;
    const p = this.player;
    this.enemies.forEach((e) => {
      if (!e.isBoss || e.introShown || e.hp <= 0) return;
      if (Math.abs(p.x - e.x) > 760) return;
      e.introShown = true;
      e.introTimer = 2.6;
      e.aiTimer = 1.2;
      window.sound.setMode('boss');
      window.sound.sfxBossRoar();
      setTimeout(() => window.sound.sfxBossRoar(), 450);
      this.triggerScreenShake(16, 0.7);
      this.flashScreen(0.7, 220);
      this.hitStopTimer = 0.25;
      const isChapterBoss = e.id === 999;
      this.showBossBanner(
        isChapterBoss ? '⚠️ BOSS ENCOUNTER — ARENA SEALED ⚠️' : '⚔️ GAUNTLET CHALLENGER ⚔️',
        e,
        null,
        3400
      );
      if (isChapterBoss) {
        const sx = e.spawnX || e.x;
        const ground = this.level.platforms.find((pl) => pl.y >= 530 && sx >= pl.x && sx <= pl.x + pl.w);
        const lockMinX = Math.max(ground ? ground.x : 0, sx - 1100);
        this.bossArena = { lockMinX, lockMaxX: this.level.width };
        p.spawnX = lockMinX + 90;
        p.spawnY = 540;
      }
    });
  }

  // PHASE TRANSITIONS: 60% => Phase 2 (Solar Armor + minions), 30% => Phase 3 (Final Fury)
  checkBossPhase(e) {
    const pct = e.hp / e.maxHp;
    if ((e.phase || 1) < 2 && pct <= 0.6) this.triggerBossPhase(e, 2);
    else if ((e.phase || 1) < 3 && pct <= 0.3) this.triggerBossPhase(e, 3);
  }

  triggerBossPhase(e, n) {
    e.phase = n;
    e.solarArmorActive = true;
    e.armorHitsLeft = n === 2 ? 3 : 5;
    e.dazedTimer = 0;
    e.breach = 0;
    e.telegraphing = false;
    e.aiTimer = 1.4;
    e.leaping = true;
    e.vy = -720;
    const center = this.bossArena ? (this.bossArena.lockMinX + this.bossArena.lockMaxX) / 2 : this.player.x;
    e.knockbackVx = (e.x < center ? 1 : -1) * 300;
    window.sound.sfxBossRoar();
    this.triggerScreenShake(18, 0.8);
    this.flashScreen(0.75, 240);
    this.hitStopTimer = 0.3;

    // Summon reinforcements dropping in from the sky
    const types = e.minions || ['goblin', 'spider'];
    const count = n === 2 ? 2 : 3;
    const minX = this.bossArena ? this.bossArena.lockMinX + 80 : e.x - 400;
    const maxX = this.bossArena ? this.bossArena.lockMaxX - 80 : e.x + 400;
    for (let i = 0; i < count; i++) {
      const type = types[i % types.length];
      const baseHp = 70 + this.currentLevelIndex * 10;
      const mx = Math.max(minX, Math.min(maxX, this.player.x + (i % 2 === 0 ? -1 : 1) * (260 + i * 60)));
      const minion = this.createEnemyEntity(
        { type, x: mx, y: 200, hp: baseHp, maxHp: baseHp, atk: 12 + this.currentLevelIndex, w: 32, h: 44 },
        700 + n * 10 + i
      );
      minion.bossMinion = true;
      this.enemies.push(minion);
      for (let k = 0; k < 10; k++) {
        this.spawnParticle(mx, 220, (Math.random() - 0.5) * 220, Math.random() * 120, '#ef476f', 0.5);
      }
    }

    this.showBossBanner(
      n === 3 ? '🔥 PHASE 3 — FINAL FURY 🔥' : '🔥 PHASE 2 — SOLAR ARMOR AWAKENS 🔥',
      e,
      n === 3
        ? 'Faster attacks & more shockwaves! Crack the 5-hit armor with arrows 🏹 or Specials ☀️ — then go all out!'
        : 'Dawn’s bat BOUNCES off the armor! Swap to Melith [C] for arrows, or cast a Special [K] / [1-6] to crack it.',
      3000
    );
  }

  bossShockwave(e) {
    const dmg = Math.round(e.atk * 0.8);
    [-1, 1].forEach((d) => {
      this.projectiles.push({
        x: e.x + d * 40,
        y: e.y - 12,
        vx: d * 430,
        vy: 0,
        w: 36,
        h: 18,
        damage: dmg,
        fromPlayer: false,
        color: '#ff9f1c',
        life: 1.7
      });
    });
    this.triggerScreenShake(9, 0.25);
    for (let i = 0; i < 14; i++) {
      this.spawnParticle(e.x, e.y - 4, (Math.random() - 0.5) * 360, -Math.random() * 180, '#ffd166', 0.45);
    }
    this.spawnFloatingText(e.x, e.y - e.h - 12, '💥 SHOCKWAVE — JUMP!', '#ff9f1c');
  }

  spawnTreasureFountain(e, gemCount = 14, pizzaCount = 2) {
    const minX = (e.spawnX || e.x) - 700;
    for (let i = 0; i < gemCount + pizzaCount; i++) {
      const isPizza = i >= gemCount;
      this.pickups.push({
        x: e.x,
        y: e.y - 60,
        vx: (Math.random() - 0.5) * 760,
        vy: -520 - Math.random() * 380,
        minX,
        maxX: this.level.width - 40,
        type: isPizza ? 'pizza' : 'gem',
        value: isPizza ? 35 : 2
      });
    }
  }

  onChapterBossDefeated(e) {
    this.chapterBossDefeated = true;
    this.bossArena = null;
    this.lastBossName = this.cleanBossName(e.name);
    this.lastBossReward = e.rewardName || '';
    if (e.rewardSkillId) this.unlockSkill(e.rewardSkillId, e.rewardName);

    // Dramatic finish: freeze-frame, huge shake, white flash, double roar
    this.hitStopTimer = 0.55;
    this.triggerScreenShake(22, 0.9);
    this.flashScreen(0.9, 300);
    window.sound.sfxBossRoar();
    setTimeout(() => window.sound.sfxBatSwing(3, true), 200);
    for (let i = 0; i < 60; i++) {
      this.spawnParticle(
        e.x,
        e.y - e.h * 0.5,
        (Math.random() - 0.5) * 700,
        (Math.random() - 0.8) * 600,
        i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#ffd166' : '#ff9f1c',
        1.1
      );
    }
    this.showArcadeAlert(`🏆 ${this.lastBossName} VANQUISHED!`, 3200);

    // Boss-summoned reinforcements flee
    this.enemies.forEach((m) => {
      if (m.bossMinion) m.hp = 0;
    });

    // Special finale for Chapter 7 (Troll King Gax'nar):
    if (this.level && this.level.isFinale) {
      const finaleRank = this.computeChapterRank();
      this.recordChapterRank(this.level.id, finaleRank);
      this.saveCampaignProgress(this.currentLevelIndex);
      this.triggerScreenShake(24, 1.2);
      for (let i = 0; i < 140; i++) {
        this.spawnParticle(
          e.x,
          e.y - 120,
          (Math.random() - 0.5) * 900,
          (Math.random() - 0.5) * 800,
          i % 4 === 0 ? '#ffd166' : i % 4 === 1 ? '#06d6a0' : i % 4 === 2 ? '#b565f7' : '#ffffff',
          2.0
        );
      }
      this.spawnFloatingText(e.x, e.y - 140, '✨ REALITY HEALED! THE ETERNAL EMBER DESCENDS!', '#ffd166');
      window.sound.sfxSkillCast();
      setTimeout(() => {
        this.openEndingCutscene();
      }, 3000);
      return;
    }

    // Treasure fountain + chest + golden portal — player decides when to leave
    this.spawnTreasureFountain(e, 14, 2);
    const portalX = this.level.width - 150;
    this.level.victoryPortal = { x: portalX, chestX: portalX - 260, chestOpened: false };
    window.sound.setMode(this.level.music === 'boss' ? 'fantasy' : this.level.music || 'fantasy');

    setTimeout(() => {
      if (this.chapterBossDefeated) {
        this.showArcadeAlert('✨ Grab the loot & open the chest — then step into the Golden Portal [E]', 4200);
      }
    }, 3400);
  }

  openBossChest() {
    const vp = this.level.victoryPortal;
    if (!vp || vp.chestOpened) return;
    const p = this.player;
    vp.chestOpened = true;
    this.gems += 20;
    p.hp = p.maxHp;
    p.sunlight = p.maxSunlight;
    if (typeof window.sound.sfxPurchase === 'function') window.sound.sfxPurchase();
    this.triggerScreenShake(8, 0.25);
    for (let i = 0; i < 30; i++) {
      this.spawnParticle(vp.chestX, 500, (Math.random() - 0.5) * 300, -120 - Math.random() * 320, i % 2 ? '#4cc9f0' : '#ffd166', 0.9);
    }
    const chestMsg =
      this.level && this.level.noBoss
        ? '🎁 SANCTUARY CHEST! +20 💎 & FULL RESTORE!'
        : '🎁 BOSS CHEST! +20 💎 & FULL RESTORE!';
    this.spawnFloatingText(vp.chestX - 60, 440, chestMsg, '#ffd166');
    this.updateHUD();
  }

  openVictoryReadout() {
    if (this.level && this.level.outroDialogue && !this.level.outroPlayed) {
      this.level.outroPlayed = true;
      this.dialogueQueue = [...this.level.outroDialogue];
      this.dialogueTotal = this.dialogueQueue.length;
      this.dialogueIndex = 0;
      this.onDialogueComplete = () => {
        if (this.level && this.level.unlocksSwapOnClear) {
          this.swapUnlocked = true;
          this.showArcadeAlert('REALITY SWAP UNLOCKED! Press [C] to trade forms', 4500);
        }
        this.openVictoryReadout();
      };
      this.nextDialogue();
      return;
    }

    const dlg = document.getElementById('dialog-victory');
    if (!dlg || !this.level) return;
    const idx = this.currentLevelIndex;
    const set = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    const rank = this.computeChapterRank();
    this.recordChapterRank(this.level.id, rank);
    const t = Math.floor(this.chapterTime || 0);
    const timeStr = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    const gemsEarned = this.gems - (this.chapterGemsStart || 0) + (this.chapterGemsSpent || 0);
    const next = window.LEVELS_DATA[idx + 1];
    const saveNextIdx = next && !next.isBossRush && !this.level.isFinale && !this.level.isBossRush ? idx + 1 : idx;
    this.saveCampaignProgress(saveNextIdx);
    this.populateModals();

    const victoryTitleEl = document.getElementById('victory-title');
    if (victoryTitleEl) {
      const trophySvg = window.sprites ? window.sprites.getUiIconSvg('trophy', 18) : '';
      victoryTitleEl.innerHTML = `${trophySvg} ${this.level.title.toUpperCase()} — COMPLETE`;
    }
    set('victory-rank-letter', rank);
    if (this.level.noBoss || !this.level.boss) {
      set('victory-boss-slain', 'SANCTUARY REACHED — TRAIL OPENED');
    } else {
      set('victory-boss-slain', `DEFEATED: ${this.lastBossName || this.cleanBossName(this.level.boss.name)}`);
    }
    set(
      'victory-unlock-line',
      (this.lastBossReward ? `Unlocked: ${this.lastBossReward}  ·  ` : '') + `Time ${timeStr}`
    );
    set('victory-stat-gems', `${gemsEarned} Gems`);
    set('victory-stat-kills', `${this.chapterKills || 0} Foes`);
    set('victory-stat-lives', `${this.emberLives} Sparks`);
    set('victory-stat-skills', `${this.unlockedSkills.size} / 12`);

    // Hide Shredder's Pizza Shop button in Chapters 1 & 2 where Shredder hasn't been met yet
    const victoryShopBtn = document.getElementById('btn-victory-shop');
    if (victoryShopBtn) {
      victoryShopBtn.style.display = this.level.raccoonX ? '' : 'none';
    }

    const nextBtn = document.getElementById('btn-victory-next');
    if (next && !next.isBossRush && !this.level.isFinale && !this.level.isBossRush) {
      set('victory-next-title', `${next.title} — ${next.subtitle}`);
      if (nextBtn) nextBtn.textContent = 'Continue to Next Stage [Space] ▶';
    } else if (this.level.isFinale) {
      set('victory-next-title', 'THE GOLDEN DAWN — Finale');
      if (nextBtn) nextBtn.textContent = 'Witness the Golden Dawn [Space] ▶';
    } else {
      set('victory-next-title', 'Return to Title Screen');
      if (nextBtn) nextBtn.textContent = 'Return to Title [Space] ▶';
    }

    if (typeof window.sound.sfxPurchase === 'function') window.sound.sfxPurchase();
    if (!dlg.open) dlg.showModal();
  }

  continueFromVictory() {
    const dlg = document.getElementById('dialog-victory');
    if (dlg && dlg.open) dlg.close();
    const idx = this.currentLevelIndex;
    const next = window.LEVELS_DATA[idx + 1];
    if (next && !next.isBossRush && !this.level.isFinale && !this.level.isBossRush) {
      this.loadLevel(idx + 1, true);
    } else if (this.level && this.level.isFinale) {
      this.openEndingCutscene();
    } else {
      this.returnToTitleScreen();
    }
  }

  openEndingCutscene() {
    const dlg = document.getElementById('dialog-ending');
    if (!dlg) return;

    this.endingScenes = [
      {
        art: '✨🔥☀️',
        title: 'THE ETERNAL EMBER RESTORED',
        text: 'With Troll King Gax\'nar vanquished, the fractured ring of reality shatters into warm golden starlight. The Eternal Ember floats gently down into the joined hands of Melith and Dawn.'
      },
      {
        art: '🌳🌟✨',
        title: 'THE SACRED JUNIPER TREE BLOOMS',
        text: 'Melith returns to the heart of the Whispering Woods, cradling the warm golden Ember. As it touches the sacred roots, ancient branches burst into radiant emerald needles and golden starlight blossoms.'
      },
      {
        art: '🏡☀️🚗',
        title: 'MORNING ON JUNIPER LANE',
        text: 'Across reality on Juniper Lane, the strange eclipse fades. Warm golden morning sunlight washes over the cul-de-sac. Birds chirp in the trees, sprinklers whir to life, and the neighborhood wakes up peaceful and bright.'
      },
      {
        art: '🪞🤝💫',
        title: 'TWO WORLDS, ONE HEART',
        text: 'Dawn stands by her bedroom window, holding her glowing Juniper Sun-Bat. In the glass reflection, Melith smiles back and offers a silent elven salute. Two worlds, forever connected by courage and friendship.'
      },
      {
        art: '🦝🍕🐰',
        title: 'A CELEBRATORY SLICE',
        text: 'At the neighborhood skate ramp, Shredder the Raccoon shares a smoking-hot victory pizza with Junie the Star-Bunny. The dawn has finally arrived!'
      }
    ];
    this.endingSceneIndex = 0;

    const renderScene = () => {
      const s = this.endingScenes[this.endingSceneIndex];
      const artEl = document.getElementById('ending-scene-art');
      const titleEl = document.getElementById('ending-scene-title');
      const textEl = document.getElementById('ending-scene-text');
      const counterEl = document.getElementById('ending-slide-counter');
      const nextBtn = document.getElementById('btn-ending-next');

      if (artEl) artEl.textContent = s.art;
      if (titleEl) titleEl.textContent = s.title;
      if (textEl) textEl.textContent = s.text;
      if (counterEl) counterEl.textContent = `Scene ${this.endingSceneIndex + 1} of ${this.endingScenes.length}`;
      if (nextBtn) {
        nextBtn.textContent = this.endingSceneIndex === this.endingScenes.length - 1
          ? 'Roll Credits [Space] ▶'
          : 'Next Scene [Space] ▶';
      }
    };

    renderScene();

    // Animate 16-bit Pixel Diorama on #ending-scene-canvas while dialog is open
    const endingCanvas = document.getElementById('ending-scene-canvas');
    if (this.endingAnimFrame) cancelAnimationFrame(this.endingAnimFrame);
    const animateEnding = (now) => {
      if (!dlg.open) return;
      if (endingCanvas && window.sprites && typeof window.sprites.drawEndingScene === 'function') {
        const ectx = endingCanvas.getContext('2d');
        window.sprites.drawEndingScene(
          ectx,
          this.endingSceneIndex || 0,
          now / 1000,
          endingCanvas.width,
          endingCanvas.height
        );
      }
      this.endingAnimFrame = requestAnimationFrame(animateEnding);
    };

    const nextBtn = document.getElementById('btn-ending-next');
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (this.endingSceneIndex < this.endingScenes.length - 1) {
          this.endingSceneIndex++;
          renderScene();
          window.sound.sfxDialoguePage();
        } else {
          if (this.endingAnimFrame) cancelAnimationFrame(this.endingAnimFrame);
          dlg.close();
          this.openCreditsRoll();
        }
      };
    }

    if (!dlg.open) dlg.showModal();
    this.endingAnimFrame = requestAnimationFrame(animateEnding);
  }

  openCreditsRoll() {
    const dlg = document.getElementById('dialog-credits');
    if (!dlg) return;

    window.sound.setMode('fantasy');

    const restartBtn = document.getElementById('btn-credits-restart');
    if (restartBtn) {
      restartBtn.onclick = () => {
        dlg.close();
        this.startBossGauntlet();
      };
    }

    const titleBtn = document.getElementById('btn-credits-title');
    if (titleBtn) {
      titleBtn.onclick = () => {
        this.returnToTitleScreen();
      };
    }

    if (!dlg.open) dlg.showModal();
  }

  // SHRINE BLESSING SCREEN: live animated demo + concise 1-line read
  openShrineBlessing(ids) {
    const wrap = document.getElementById('shrine-skill-cards');
    if (!wrap) return;
    wrap.innerHTML = '';
    const sunSvg = window.sprites ? window.sprites.getUiIconSvg('sun', 12) : '';
    ids.forEach((id) => {
      const isElf = window.SKILLS_DATA.elf.some((s) => s.id === id);
      const s = (isElf ? window.SKILLS_DATA.elf : window.SKILLS_DATA.kid).find((sk) => sk.id === id);
      if (!s) return;
      const tip = (window.SKILL_TIPS && window.SKILL_TIPS[id]) || { does: s.desc };
      const tagsHtml = (s.tags || []).map((t) => `<span class="skill-tag">${t}</span>`).join('');
      const card = document.createElement('div');
      card.className = `shrine-skill-card shrine-reveal ${isElf ? 'owner-elf' : 'owner-kid'}`;
      card.innerHTML = `
        <div class="shrine-skill-head">
          <div class="shrine-skill-title-group">
            <div class="shrine-skill-name">${s.name}</div>
            <div class="shrine-skill-owner">${isElf ? 'MELITH' : 'DAWN'} · SPECIAL [${s.key}]</div>
          </div>
          <span class="shrine-skill-cost">${sunSvg} ${s.cost > 0 ? s.cost + ' SUN' : 'FREE'}</span>
        </div>
        <div class="skill-demo-stage">
          <canvas class="skill-demo-canvas" data-skill-preview="${s.id}" width="280" height="126"></canvas>
        </div>
        <p class="shrine-skill-desc">${tip.does}</p>
        <div class="skill-tags-row">
          <div class="skill-tag-group">${tagsHtml}</div>
          <kbd>Key ${s.key}</kbd>
        </div>
      `;
      wrap.appendChild(card);
    });
    const countEl = document.getElementById('shrine-count');
    if (countEl) countEl.textContent = String(ids.length);
    this.openDialog('dialog-shrine');
    this.renderPreviewCanvases(0.4);
  }

  damagePlayer(amount, fromPit = false) {
    const p = this.player;
    p.hp = Math.max(0, p.hp - amount);
    p.invulnTimer = 1.0;
    p.hurtTimer = 0.28;
    this.triggerScreenShake(8, 0.2);
    window.sound.sfxHit();
    if (!fromPit) {
      this.spawnFloatingText(p.x, p.y - 56, `-${amount} HP`, '#ef476f');
    }

    if (p.hp <= 0) {
      this.emberLives--;
      if (this.emberLives > 0) {
        p.hp = p.maxHp;
        p.sunlight = Math.max(p.sunlight, 75);
        p.x = p.spawnX;
        p.y = p.spawnY - 20;
        p.vx = 0;
        p.vy = 0;
        this.showArcadeAlert(`EMBER SPARK USED (${this.emberLives} LEFT)`, 2200);
        this.spawnFloatingText(p.x, p.y - 80, 'RESPAWNED AT SUNFIRE CHECKPOINT', '#ffd166');
      } else {
        // Real Game Over — Restart Current Chapter with 3 Fresh Ember Lives!
        this.emberLives = 3;
        this.showArcadeAlert('ECLIPSE FALLEN — RETRYING CHAPTER', 2600);
        this.loadLevel(this.currentLevelIndex, false);
      }
    }
    this.updateHUD();
  }

  updateHUD() {
    if (!this.player) return;
    const p = this.player;

    document.getElementById('hud-char-name').textContent = p.form === 'elf' ? 'MELITH' : 'DAWN';
    const badgeEl = document.getElementById('hud-form-badge');
    if (badgeEl) {
      if (!this.swapUnlocked || (this.level && this.level.soloForm)) {
        badgeEl.textContent = p.form === 'elf' ? 'ELF [SOLO]' : 'KID [SOLO]';
      } else {
        badgeEl.textContent = p.form === 'elf' ? 'ELF [C]' : 'KID [C]';
      }
    }
    document.getElementById('hud-portrait-img').src =
      p.form === 'elf' ? 'assets/sprites/portrait_melith.png?v=3' : 'assets/sprites/portrait_dawn.png?v=3';

    const livesEl = document.getElementById('hud-lives');
    if (livesEl) {
      const emberSvg = window.sprites ? window.sprites.getUiIconSvg('ember', 13) : '*';
      livesEl.innerHTML = this.emberLives > 0 ? emberSvg.repeat(Math.max(0, this.emberLives)) : '0';
    }

    const hpPct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
    document.getElementById('hud-hp-fill').style.width = `${hpPct}%`;
    document.getElementById('hud-hp-text').textContent = `HP ${Math.ceil(p.hp)} / ${p.maxHp}`;

    const sunPct = Math.max(0, Math.min(100, (p.sunlight / p.maxSunlight) * 100));
    document.getElementById('hud-sun-fill').style.width = `${sunPct}%`;
    document.getElementById('hud-sun-text').textContent = `SUN ${Math.floor(p.sunlight)} / 100`;

    document.getElementById('hud-gems').textContent = this.gems;
    const keysEl = document.getElementById('hud-keys');
    if (keysEl) keysEl.textContent = this.keysCount;
    document.getElementById('hud-bunnies').textContent = this.rescuedBunnies;

    // Equipped Skill Slot in Top-Left HUD
    const skills = window.SKILLS_DATA[p.form];
    const activeSkill = skills[p.selectedSkillIndex] || skills[0];
    if (activeSkill) {
      const skIcon = document.getElementById('hud-sk-icon');
      const skName = document.getElementById('hud-sk-name');
      const skCost = document.getElementById('hud-sk-cost');
      if (skIcon) {
        skIcon.innerHTML = window.sprites ? window.sprites.getUiIconSvg(p.form === 'elf' ? 'bow' : 'bat', 20) : '';
      }
      if (skName) skName.textContent = activeSkill.name;
      if (skCost) skCost.textContent = `${activeSkill.cost} [K/Q]`;
    }

    // Dynamic Act Indicator in Top-Right Stage Pill
    if (this.level) {
      const progress = p.x / this.level.width;
      const finalActLabel = this.level.noBoss || !this.level.boss ? 'ACT IV: SANCTUARY' : 'BOSS ACT IV';
      const actLabel = progress < 0.26 ? 'ACT I' : progress < 0.54 ? 'ACT II' : progress < 0.8 ? 'ACT III' : finalActLabel;
      document.getElementById('hud-level-title').textContent = `${this.level.title.toUpperCase()} — ${actLabel}`;
    }

    // Closest Boss HUD
    const boss = this.enemies.find((e) => e.isBoss && Math.abs(e.x - p.x) < 1050);
    const bossHud = document.getElementById('boss-hud');
    if (boss) {
      bossHud.classList.remove('hidden');
      document.getElementById('boss-name-label').textContent = boss.name;
      document.getElementById('boss-hp-label').textContent = `${Math.max(0, Math.ceil(boss.hp))} / ${boss.maxHp}`;
      document.getElementById('boss-hp-fill').style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
      document.getElementById('boss-breach-fill').style.width = `${Math.min(100, (boss.breach / boss.maxBreach) * 100)}%`;
    } else {
      bossHud.classList.add('hidden');
    }

    // Live Developer Coordinate Readout
    if (this.devMode && !this.paused) {
      const coordsText = `X: ${Math.round(p.x)} · Y: ${Math.round(p.y)}`;
      if (coordsText !== this._lastDevCoords) {
        this._lastDevCoords = coordsText;
        const coordsEl = document.getElementById('dev-coords');
        if (coordsEl) coordsEl.textContent = coordsText;
      }
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.save();

    if (this.shakeTimer > 0) {
      const dx = (Math.random() - 0.5) * this.shakeMag * 2;
      const dy = (Math.random() - 0.5) * this.shakeMag * 2;
      ctx.translate(dx, dy);
    }

    // 1. Clean Cropped Parallax Concept-Art Background & Atmospheric God-Rays + Weather
    this.drawEnvironmentBackground(ctx);

    ctx.save();
    ctx.translate(-Math.round(this.cameraX), 0);

    // 2. Platforms, Moving Platforms & Chasm Borders
    this.drawPlatforms(ctx);

    // 3. Zelda / TMNT Interactive World Objects (Orbs, Barricades, Gates, Checkpoints, Shrines, Bouncers)
    if (this.level) {
      window.sprites.drawWorldInteractables(ctx, this.level, this.time);
    }

    // 4. Shredder the Skateboarding Raccoon Shopkeeper
    if (this.level && this.level.raccoonX) {
      window.sprites.drawRaccoon(ctx, { x: this.level.raccoonX, y: 540 }, this.time);
    }

    // 5. Helios Snare Traps & Prism Mirrors
    this.traps.forEach((t) => {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(t.x, t.y, t.radius, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    this.mirrors.forEach((m) => {
      const grad = ctx.createLinearGradient(m.x, m.y, m.x + m.w, m.y + m.h);
      grad.addColorStop(0, 'rgba(255, 209, 102, 0.85)');
      grad.addColorStop(0.5, 'rgba(224, 170, 255, 0.9)');
      grad.addColorStop(1, 'rgba(76, 201, 240, 0.85)');
      ctx.fillStyle = grad;
      ctx.fillRect(m.x, m.y, m.w, m.h);
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(m.x, m.y, m.w, m.h);
    });

    // 6. 16-Bit Pixel-Art Pickups (Golden Keys, Gems, Pizza)
    this.pickups.forEach((item) => {
      window.sprites.drawPickup(ctx, item, this.time);
    });

    // 7. Rescued Sun-Bunnies
    this.bunnies.forEach((b) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(b.x - 8, b.y - 14, 16, 14);
      ctx.fillRect(b.x - 5, b.y - 22, 4, 8);
      ctx.fillRect(b.x + 2, b.y - 22, 4, 8);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(b.x + 2, b.y - 10, 3, 3);
    });

    // 8. Enemies & Bosses (Rendered with Extracted 16-Bit Sprites!) + Minor KO Spin-Outs
    this.enemies.forEach((e) => {
      window.sprites.drawEnemy(ctx, e, this.time);
    });
    this.koEffects.forEach((ko) => {
      window.sprites.drawKoEffect(ctx, ko);
    });

    // 9. Protagonist (Melith or Dawn) + Junie the Star-Bunny Companion!
    if (this.player) {
      if (this.juniperMode) {
        window.sprites.drawJunieCompanion(ctx, this.player, this.time);
      }
      window.sprites.drawPlayer(ctx, this.player, this.time, this.juniperMode);
    }

    // 10. Projectiles (Custom 16-bit sprites for minor enemy shots + Additive Bloom for bolts/arrows)
    this.projectiles.forEach((pr) => {
      window.sprites.drawProjectile(ctx, pr, this.time);
    });

    // 11. Particles with Additive Bloom
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    this.particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - 3, pt.y - 3, 6, 6);
    });
    ctx.restore();

    // 12. Floating Combat Numbers & Callouts
    this.floatingTexts.forEach((ft) => {
      ctx.font = 'bold 14px Courier New';
      ctx.fillStyle = '#000000';
      ctx.fillText(ft.text, ft.x - 28 + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x - 28, ft.y);
    });

    ctx.restore();
    ctx.restore();
  }

  drawEnvironmentBackground(ctx) {
    // Rich Twilight-to-Forest Gradient Sky Fallback (Never renders black even if image hasn't loaded!)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, this.height);
    if (this.level && this.level.reality === 'suburbs') {
      skyGrad.addColorStop(0, '#181136');
      skyGrad.addColorStop(0.55, '#3b235a');
      skyGrad.addColorStop(1, '#6c3b6e');
    } else {
      skyGrad.addColorStop(0, '#0f2027');
      skyGrad.addColorStop(0.55, '#203a43');
      skyGrad.addColorStop(1, '#2c5364');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    const key = this.level ? this.level.bgKey : 'woods';
    if (key === 'train' && window.sprites && typeof window.sprites.drawTrainBackground === 'function') {
      window.sprites.drawTrainBackground(
        ctx,
        this.cameraX,
        this.time,
        this.width,
        this.height,
        this.windGustActive || this.windGustWarning
      );
    } else {
      const img = window.sprites.bgImages[key];
      if (img && img.complete && img.naturalWidth > 0) {
        const autoOffset = this.level && this.level.bgScrollSpeed ? this.time * this.level.bgScrollSpeed : 0;
        const rawP = -(this.cameraX * 0.25 + autoOffset) % this.width;
        const parallaxX = rawP > 0 ? rawP - this.width : rawP;
        ctx.globalAlpha = 0.78;
        ctx.drawImage(img, parallaxX, 0, this.width, this.height);
        ctx.drawImage(img, parallaxX + this.width, 0, this.width, this.height);
        ctx.globalAlpha = 1.0;
      } else {
        // Procedural Silhouette Trees / Suburbs Skyline if image is still decoding
        ctx.fillStyle = 'rgba(12, 24, 30, 0.65)';
        for (let tx = 0; tx < this.width; tx += 140) {
          ctx.fillRect(tx, 260, 42, 300);
          ctx.beginPath();
          ctx.arc(tx + 21, 250, 65, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Atmospheric Golden / Amethyst Stained-Glass Sunbeams
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const beamX = ((i * 380 - this.cameraX * 0.15) % (this.width + 300)) - 100;
      const grad = ctx.createLinearGradient(beamX, 0, beamX + 140, this.height);
      const beamColor = key === 'mcmansion'
        ? 'rgba(181, 101, 247, 0.14)'
        : this.player && this.player.form === 'elf'
          ? 'rgba(255, 209, 102, 0.14)'
          : 'rgba(181, 101, 247, 0.12)';
      grad.addColorStop(0, beamColor);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(beamX, 0);
      ctx.lineTo(beamX + 120, 0);
      ctx.lineTo(beamX + 260, this.height);
      ctx.lineTo(beamX + 60, this.height);
      ctx.closePath();
      ctx.fill();
    }

    this.weatherParticles.forEach((wp, idx) => {
      ctx.fillStyle = this.juniperMode
        ? idx % 2 === 0
          ? 'rgba(6, 214, 160, 0.65)'
          : 'rgba(255, 209, 102, 0.75)'
        : this.level && this.level.reality === 'merged'
          ? idx % 2 === 0
            ? 'rgba(6, 214, 160, 0.62)'
            : 'rgba(255, 209, 102, 0.68)'
          : this.level && this.level.reality === 'suburbs'
            ? 'rgba(255, 159, 28, 0.5)'
            : 'rgba(255, 209, 102, 0.55)';
      ctx.fillRect(wp.x, wp.y, wp.size, wp.size);
    });

    // Chapter-specific ambient atmosphere overlays
    if (this.level && (this.level.bgScrollSpeed > 0 || this.level.windGusts)) {
      const streakCount = this.windGustActive ? 14 : 7;
      const streakSpeed = this.windGustActive ? 920 : 540;
      ctx.fillStyle = this.windGustActive ? 'rgba(255, 243, 198, 0.45)' : 'rgba(224, 170, 255, 0.25)';
      for (let i = 0; i < streakCount; i++) {
        const sx = ((this.width - ((this.time * streakSpeed + i * 211) % (this.width + 160))) + 80) % (this.width + 80) - 80;
        const sy = 90 + ((i * 79) % 410);
        ctx.fillRect(sx, sy, this.windGustActive ? 68 : 38, 2);
      }
    }
    if (this.level && this.level.sludge) {
      ctx.fillStyle = 'rgba(112, 224, 0, 0.45)';
      for (let b = 0; b < 8; b++) {
        const bx = ((b * 173 - this.cameraX * 0.35) % this.width + this.width) % this.width;
        const by = this.height - ((this.time * 28 + b * 19) % 58);
        ctx.beginPath();
        ctx.arc(bx, by, 3 + (b % 3), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    if (this.level && this.level.windGusts && (this.windGustActive || this.windGustWarning) && !this.paused) {
      ctx.save();
      ctx.font = 'bold 12px Courier New';
      ctx.textAlign = 'center';
      const msg = this.windGustActive ? '💨 GALE HEADWIND — DASH [SHIFT]!' : '💨 WIND RISING...';
      ctx.fillStyle = 'rgba(13, 16, 28, 0.82)';
      ctx.fillRect(this.width * 0.5 - 128, 76, 256, 24);
      ctx.strokeStyle = this.windGustActive ? '#ff9f1c' : '#fae098';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(this.width * 0.5 - 128, 76, 256, 24);
      ctx.fillStyle = this.windGustActive ? '#ff9f1c' : '#fae098';
      ctx.fillText(msg, this.width * 0.5, 92);
      ctx.restore();
    }
  }

  drawPlatforms(ctx) {
    if (!this.level) return;
    const allPlats = [
      ...this.level.platforms,
      ...(this.level.movingPlatforms || [])
    ];
    allPlats.forEach((plat) => {
      const x = Math.round(plat.x);
      const y = Math.round(plat.y);
      const w = Math.round(plat.w);
      const h = Math.round(plat.h);
      const st = plat.style || 'stone';

      if (st === 'lightbridge') {
        // Summoned Hard-Light Sun-Bridge (pulsing golden-emerald energy runes)
        const pulse = 0.72 + Math.sin(this.time * 5) * 0.14;
        ctx.fillStyle = `rgba(46, 196, 143, ${pulse * 0.42})`;
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = `rgba(250, 224, 152, ${pulse * 0.9})`;
        ctx.fillRect(x, y, w, 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, y, w, 2);
        ctx.fillStyle = '#fae098';
        for (let lx = x + 12; lx < x + w - 16; lx += 32) {
          ctx.fillRect(lx, y + 8, 16, 4);
        }
        ctx.fillStyle = '#2ec48f';
        ctx.fillRect(x, y, 4, h);
        ctx.fillRect(x + w - 4, y, 4, h);
      } else if (st === 'grass') {
        // Rich soil earth + root pebbles + lush overhanging grass blades
        ctx.fillStyle = '#261710';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#3b2416';
        for (let px = x + 8; px < x + w - 12; px += 28) {
          ctx.fillRect(px, y + 14, 12, 6);
          if (h > 30) ctx.fillRect(px + 10, y + 26, 8, 5);
        }
        ctx.fillStyle = '#386641';
        ctx.fillRect(x, y, w, 10);
        ctx.fillStyle = '#6a994e';
        ctx.fillRect(x, y, w, 4);
        for (let gx = x + 4; gx < x + w - 6; gx += 12) {
          ctx.fillRect(gx, y + 4, 4, 5);
        }
      } else if (st === 'wood') {
        // Timber bridge planks with woodgrain & iron bolt rivets
        ctx.fillStyle = '#4a2c11';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#7f4f24';
        ctx.fillRect(x, y, w, Math.min(h, 14));
        ctx.fillStyle = '#a66c38';
        ctx.fillRect(x, y, w, 3);
        ctx.fillStyle = '#2b1808';
        for (let bx = x + 36; bx < x + w; bx += 36) {
          ctx.fillRect(bx, y, 2, h);
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(bx - 5, y + 4, 3, 3);
          ctx.fillStyle = '#2b1808';
        }
      } else if (st === 'stone') {
        // Castle library carved masonry blocks with mortar lines
        ctx.fillStyle = '#231d36';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#3d345b';
        for (let bx = x + 2; bx < x + w - 4; bx += 32) {
          ctx.fillRect(bx, y + 4, Math.min(28, x + w - bx - 2), Math.min(14, h - 4));
        }
        ctx.fillStyle = '#7b6d9e';
        ctx.fillRect(x, y, w, 3);
      } else if (st === 'concrete') {
        // Suburban sidewalk & asphalt curb with yellow street striping
        ctx.fillStyle = '#2b2d42';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#8d99ae';
        ctx.fillRect(x, y, w, 10);
        ctx.fillStyle = '#edf2f4';
        ctx.fillRect(x, y, w, 2);
        ctx.fillStyle = '#4a4e69';
        for (let cx = x + 48; cx < x + w; cx += 48) {
          ctx.fillRect(cx, y, 2, 10);
        }
        if (h >= 40) {
          ctx.fillStyle = '#ffd166';
          for (let sx = x + 16; sx < x + w - 24; sx += 56) {
            ctx.fillRect(sx, y + 20, 28, 4);
          }
        }
      } else if (st === 'fence') {
        // White-and-cedar suburban picket fence rail
        ctx.fillStyle = '#5c3d2e';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#d4a373';
        ctx.fillRect(x, y, w, 6);
        ctx.fillStyle = '#faedcd';
        for (let fx = x + 6; fx < x + w - 8; fx += 18) {
          ctx.fillRect(fx, y - 3, 8, h + 3);
        }
      } else if (st === 'roof') {
        // Terracotta / slate rooftop shingles
        ctx.fillStyle = '#3d2645';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#6c3b6e';
        for (let rx = x; rx < x + w - 4; rx += 20) {
          ctx.fillRect(rx + 2, y + 2, 16, 8);
        }
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(x, y, w, 2);
      } else if (st === 'sewer') {
        // Subterranean mossy wet brick & glowing green toxic sludge rim
        ctx.fillStyle = '#142129';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#1f3440';
        for (let sx = x + 4; sx < x + w - 8; sx += 30) {
          ctx.fillRect(sx, y + 10, 24, 9);
        }
        const isSludgeFloor = this.level.sludge && y >= 535;
        ctx.fillStyle = isSludgeFloor ? '#38b000' : '#3a506b';
        ctx.fillRect(x, y, w, 9);
        ctx.fillStyle = isSludgeFloor ? '#80ed99' : '#5bc0be';
        ctx.fillRect(x, y, w, 3);
      } else if (st === 'pipe') {
        // Cylindrical riveted iron drainage pipe with end flanges
        ctx.fillStyle = '#1d2d2a';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#2d4a43';
        ctx.fillRect(x, y + 3, w, Math.max(4, h - 8));
        ctx.fillStyle = '#52b788';
        ctx.fillRect(x, y + 2, w, 3);
        // Pipe flanges & rivets
        ctx.fillStyle = '#40685e';
        ctx.fillRect(x, y - 2, 8, h + 4);
        ctx.fillRect(x + w - 8, y - 2, 8, h + 4);
        for (let rx = x + 22; rx < x + w - 16; rx += 26) {
          ctx.fillStyle = '#74c69d';
          ctx.fillRect(rx, y + 6, 4, 4);
        }
      } else if (st === 'marble') {
        // Polished cream-and-lavender McMansion foyer marble with gold-leaf molding & mahogany trim
        ctx.fillStyle = '#2d1e2f';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#432e4a';
        ctx.fillRect(x, y, w, Math.min(h, 24));
        const tileW = 28;
        for (let mx = x; mx < x + w; mx += tileW) {
          const idx = Math.floor((mx - x) / tileW);
          ctx.fillStyle = idx % 2 === 0 ? '#e6dce8' : '#7e6691';
          ctx.fillRect(mx, y + 4, Math.min(tileW, x + w - mx), Math.min(10, Math.max(4, h - 8)));
        }
        // Gold-leaf top trim
        ctx.fillStyle = '#e9c46a';
        ctx.fillRect(x, y, w, 4);
        ctx.fillStyle = '#fff3b0';
        ctx.fillRect(x, y, w, 1);
      } else if (st === 'chandelier') {
        // Ornate gilded brass hanging platform suspended by chains, candles & dangling crystal prisms
        const leftChainX = x + 18;
        const rightChainX = x + w - 22;
        ctx.fillStyle = '#8a621c';
        for (let cy = 0; cy < y; cy += 10) {
          ctx.fillRect(leftChainX, cy, 4, 6);
          ctx.fillRect(rightChainX, cy, 4, 6);
          ctx.fillStyle = '#e9c46a';
          ctx.fillRect(leftChainX + 1, cy + 1, 2, 3);
          ctx.fillRect(rightChainX + 1, cy + 1, 2, 3);
          ctx.fillStyle = '#8a621c';
        }
        // Brass chandelier deck
        ctx.fillStyle = '#5e4319';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#d4a373';
        ctx.fillRect(x, y, w, Math.min(h, 9));
        ctx.fillStyle = '#fae098';
        ctx.fillRect(x, y, w, 3);
        // Candle tips along top & crystal prisms hanging below
        for (let cx = x + 28; cx < x + w - 24; cx += 48) {
          const flk = Math.sin(this.time * 16 + cx) > 0 ? '#fff3b0' : '#ff9f1c';
          ctx.fillStyle = '#f8f9fa';
          ctx.fillRect(cx - 2, y - 7, 4, 7);
          ctx.fillStyle = flk;
          ctx.fillRect(cx - 2, y - 11, 4, 4);
          // Crystal prism teardrop underneath
          ctx.fillStyle = '#e0aaff';
          ctx.fillRect(cx - 3, y + h, 6, 8);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(cx - 1, y + h + 2, 2, 4);
        }
      } else if (st === 'sky_shard') {
        // Fractured floating twilight island: emerald Juniper moss + gold rune rim + tapered crystal bedrock
        ctx.fillStyle = '#2d1e40';
        ctx.beginPath();
        ctx.moveTo(x + 6, y + h);
        ctx.lineTo(x + w - 6, y + h);
        ctx.lineTo(x + w * 0.72, y + h + 22);
        ctx.lineTo(x + w * 0.48, y + h + 30);
        ctx.lineTo(x + w * 0.24, y + h + 18);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#3c2a59';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#2ec48f';
        ctx.fillRect(x, y, w, 7);
        ctx.fillStyle = '#fae098';
        ctx.fillRect(x, y + 7, w, 2);
        for (let gx = x + 12; gx < x + w - 16; gx += 32) {
          ctx.fillStyle = '#9d4edd';
          ctx.fillRect(gx, y + 12, 10, 6);
        }
      } else {
        // 'train': Commuter car rooftop (h>=60) with glowing passenger windows & couplers, or HVAC unit (h<60)
        if (h >= 60) {
          // Car body & dark undercarriage
          ctx.fillStyle = '#1b1d30';
          ctx.fillRect(x, y, w, h);
          ctx.fillStyle = '#495057';
          ctx.fillRect(x, y, w, 16);
          ctx.fillStyle = '#adb5bd';
          ctx.fillRect(x, y, w, 4);
          // Caution yellow/black roof edge stripe
          ctx.fillStyle = '#ffd166';
          for (let tx = x + 4; tx < x + w - 8; tx += 22) {
            ctx.fillRect(tx, y + 12, 12, 3);
          }
          // Glowing amber commuter windows along side of car
          for (let wx = x + 28; wx < x + w - 44; wx += 58) {
            ctx.fillStyle = '#101321';
            ctx.fillRect(wx - 2, y + 26, 36, 24);
            ctx.fillStyle = '#ff9f1c';
            ctx.fillRect(wx, y + 28, 32, 20);
            ctx.fillStyle = '#fff3b0';
            ctx.fillRect(wx + 2, y + 30, 12, 8);
          }
          // Coupler bumpers on car ends
          ctx.fillStyle = '#6c757d';
          ctx.fillRect(x - 6, y + 26, 6, 14);
          ctx.fillRect(x + w, y + 26, 6, 14);
        } else {
          // Elevated stainless HVAC train-roof vent unit with louvers & pulsing red roof beacon
          ctx.fillStyle = '#2b3042';
          ctx.fillRect(x, y, w, h);
          ctx.fillStyle = '#6c757d';
          ctx.fillRect(x, y, w, 6);
          ctx.fillStyle = '#dee2e6';
          ctx.fillRect(x, y, w, 2);
          ctx.fillStyle = '#161925';
          for (let vx = x + 14; vx < x + w - 20; vx += 26) {
            ctx.fillRect(vx, y + 8, 16, Math.max(4, h - 12));
          }
          const beacon = Math.sin(this.time * 5 + x) > 0 ? '#ef233c' : '#ff9f1c';
          ctx.fillStyle = beacon;
          ctx.fillRect(x + w - 12, y - 4, 5, 4);
        }
      }
    });
  }

  pollGamepad() {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return;
    const pads = navigator.getGamepads();
    const gp = pads ? Array.from(pads).find(Boolean) : null;
    if (!gp) {
      this.padMoveDir = 0;
      this.padJumpHeld = false;
      this.prevPadButtons = {};
      return;
    }

    this.gamepadConnected = true;
    const axisX = gp.axes && gp.axes.length > 0 ? gp.axes[0] : 0;
    const dpadLeft = Boolean(gp.buttons[14]?.pressed);
    const dpadRight = Boolean(gp.buttons[15]?.pressed);
    if (dpadLeft !== dpadRight) {
      this.padMoveDir = dpadRight ? 1 : -1;
    } else if (Math.abs(axisX) > 0.26) {
      this.padMoveDir = Math.sign(axisX);
    } else {
      this.padMoveDir = 0;
    }

    this.padJumpHeld = Boolean(gp.buttons[0]?.pressed);

    const isFresh = (idx) => {
      const pressed = Boolean(gp.buttons[idx]?.pressed);
      const fresh = pressed && !this.prevPadButtons[idx];
      this.prevPadButtons[idx] = pressed;
      return fresh;
    };

    const aFresh = isFresh(0);
    const bFresh = isFresh(1);
    const xFresh = isFresh(2);
    const yFresh = isFresh(3);
    const lbFresh = isFresh(4);
    const rbFresh = isFresh(5);
    const ltFresh = isFresh(6);
    const rtFresh = isFresh(7);
    const startFresh = isFresh(9);

    if (aFresh) {
      const titleScreen = document.getElementById('title-screen');
      const onTitle = Boolean(titleScreen && !titleScreen.classList.contains('hidden'));
      const victoryDlg = document.getElementById('dialog-victory');
      const shrineDlg = document.getElementById('dialog-shrine');
      const endingDlg = document.getElementById('dialog-ending');
      const openModal = document.querySelector('dialog[open]');

      if (onTitle && !openModal) {
        const continueBtn = document.getElementById('btn-continue-campaign');
        if (continueBtn && !continueBtn.classList.contains('hidden')) {
          continueBtn.click();
        } else {
          document.getElementById('btn-start-campaign')?.click();
        }
      } else if (this.activeDialogue) {
        this.nextDialogue();
      } else if (victoryDlg && victoryDlg.open) {
        this.continueFromVictory();
      } else if (shrineDlg && shrineDlg.open) {
        this.closeTopLayer(shrineDlg);
      } else if (endingDlg && endingDlg.open) {
        document.getElementById('btn-ending-next')?.click();
      } else if (!this.paused && !openModal) {
        this.justPressed['Space'] = true;
      }
    }

    if (xFresh) this.justPressed['KeyJ'] = true;
    if (bFresh) this.justPressed['KeyK'] = true;
    if (yFresh) this.justPressed['KeyE'] = true;
    if (lbFresh) this.justPressed['KeyC'] = true;
    if (rbFresh) this.justPressed['KeyQ'] = true;
    if (ltFresh || rtFresh) this.justPressed['ShiftLeft'] = true;

    if (startFresh) {
      const openModal = document.querySelector('dialog[open]');
      if (openModal) {
        this.closeTopLayer(openModal);
      } else if (this.activeDialogue) {
        this.skipDialogue();
      } else if (!this.paused) {
        this.openDialog('dialog-pause');
      }
    }
  }

  loop(now) {
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    this.pollGamepad();
    this.update(dt);
    this.render();
    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.game = new SunlightGame();
});
