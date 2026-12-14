// 16-Bit Cropped Sprite & Interactive World Object Renderer (with Instant Procedural Fallbacks)
class SpriteRenderer {
  constructor() {
    this.bgImages = {};
    const bgPaths = {
      woods: 'assets/sprites/bg_woods_clean.jpg',
      castle: 'assets/art/castle_library.jpg',
      suburbs: 'assets/art/suburbs.jpg',
      sewer: 'assets/art/sewer.jpg',
      mcmansion: 'assets/art/mcmansion.jpg',
      boss_kimmy: 'assets/art/boss_kimmy.jpg',
      boss_gaxnar: 'assets/art/finale_juniper_bg.jpg'
    };
    Object.entries(bgPaths).forEach(([key, src]) => {
      const img = new Image();
      img.src = src;
      this.bgImages[key] = img;
    });

    this.sheets = {};
    const spritePaths = {
      melith_idle: 'assets/sprites/melith_idle.png',
      melith_run: 'assets/sprites/melith_run.png',
      melith_bow: 'assets/sprites/melith_bow.png',
      dawn_idle: 'assets/sprites/dawn_idle.png',
      dawn_swing1: 'assets/sprites/dawn_swing1.png',
      dawn_swing2: 'assets/sprites/dawn_swing2.png',
      dawn_slam: 'assets/sprites/dawn_slam.png',
      kimmy_idle: 'assets/sprites/kimmy_idle.png',
      kimmy_charge: 'assets/sprites/kimmy_charge.png',
      kimmy_hurt: 'assets/sprites/kimmy_hurt.png',
      gaxnar_idle: 'assets/sprites/gaxnar_idle.png',
      gaxnar_cast: 'assets/sprites/gaxnar_cast.png',
      gaxnar_slam: 'assets/sprites/gaxnar_slam.png',
      gaxnar_hurt: 'assets/sprites/gaxnar_hurt.png',
      gaxnar_vortex: 'assets/sprites/gaxnar_vortex.png',
      boss_salesman: 'assets/sprites/boss_salesman.png',
      boss_salesman_attack: 'assets/sprites/boss_salesman_attack.png',
      boss_karen: 'assets/sprites/boss_karen.png',
      boss_karen_attack: 'assets/sprites/boss_karen_attack.png',
      boss_pyramid: 'assets/sprites/boss_pyramid.png',
      boss_pyramid_attack: 'assets/sprites/boss_pyramid_attack.png',
      boss_suzanna: 'assets/sprites/boss_suzanna.png',
      boss_suzanna_attack: 'assets/sprites/boss_suzanna_attack.png',
      enemy_slime: 'assets/sprites/enemy_slime.png',
      enemy_rat: 'assets/sprites/enemy_rat.png',
      enemy_goblin: 'assets/sprites/enemy_goblin.png',
      enemy_rabbit: 'assets/sprites/enemy_rabbit.png',
      enemy_trashcan: 'assets/sprites/enemy_trashcan.png',
      enemy_mailman: 'assets/sprites/enemy_mailman.png',
      enemy_joggers: 'assets/sprites/enemy_joggers.png',
      enemy_spider: 'assets/sprites/enemy_spider.png',
      enemy_mushroom: 'assets/sprites/enemy_mushroom.png',
      enemy_luggage: 'assets/sprites/enemy_luggage.png',
      enemy_cerealbox: 'assets/sprites/enemy_cerealbox.png',
      raccoon_idle: 'assets/sprites/raccoon_idle.png',
      prop_stump: 'assets/sprites/prop_stump.png',
      prop_stump_glow: 'assets/sprites/prop_stump_glow.png',
      prop_arch: 'assets/sprites/prop_arch.png',
      prop_mushrooms: 'assets/sprites/prop_mushrooms.png'
    };
    Object.entries(spritePaths).forEach(([key, src]) => {
      const img = new Image();
      img.src = src;
      this.sheets[key] = img;
    });

    this.minorEnemyMeta = {
      rat: { key: 'enemy_rat', h: 40, faceLeftNatural: false, freq: 14, yOff: 4 },
      spider: { key: 'enemy_spider', h: 44, faceLeftNatural: false, freq: 13, yOff: 4 },
      rabbit: { key: 'enemy_rabbit', h: 46, faceLeftNatural: false, freq: 13, yOff: 4 },
      slime: { key: 'enemy_slime', h: 50, faceLeftNatural: false, freq: 7.5, yOff: 3 },
      mushroom: { key: 'enemy_mushroom', h: 54, faceLeftNatural: false, freq: 8, yOff: 4 },
      goblin: { key: 'enemy_goblin', h: 62, faceLeftNatural: true, freq: 10, yOff: 4 },
      luggage: { key: 'enemy_luggage', h: 62, faceLeftNatural: false, freq: 10, yOff: 4 },
      trashcan: { key: 'enemy_trashcan', h: 66, faceLeftNatural: false, freq: 9, yOff: 4 },
      cerealbox: { key: 'enemy_cerealbox', h: 68, faceLeftNatural: false, freq: 10, yOff: 4 },
      mailman: { key: 'enemy_mailman', h: 78, faceLeftNatural: false, freq: 10, yOff: 4 },
      joggers: { key: 'enemy_joggers', h: 84, faceLeftNatural: false, freq: 14, yOff: 4 }
    };
  }

  px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  drawSpriteImg(ctx, key, x, y, targetH, flipX = false) {
    const img = this.sheets[key];
    if (!img || !img.complete || img.naturalWidth === 0) return false;
    const aspect = img.naturalWidth / img.naturalHeight;
    const targetW = targetH * aspect;
    ctx.save();
    if (x) ctx.translate(x, 0);
    if (flipX) ctx.scale(-1, 1);
    ctx.drawImage(img, -targetW * 0.5, y - targetH, targetW, targetH);
    ctx.restore();
    return true;
  }

  // Draw Protagonist: Melith (Elf) or Dawn (Kid) using extracted 16-bit sprites + procedural fallback!
  drawPlayer(ctx, p, time, juniperMode = false) {
    ctx.save();
    ctx.translate(Math.round(p.x), Math.round(p.y));

    if (p.invulnTimer > 0 && Math.floor(time * 25) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    // Ground Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Active Haste / Embrace / Juniper Golden Aura
    if (p.hasteTimer > 0 || juniperMode) {
      const grad = ctx.createRadialGradient(0, -38, 6, 0, -38, 52);
      grad.addColorStop(0, juniperMode ? 'rgba(6, 214, 160, 0.42)' : 'rgba(255, 215, 102, 0.5)');
      grad.addColorStop(1, 'rgba(255, 215, 102, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, -38, 52, 0, Math.PI * 2);
      ctx.fill();
    }

    const moving = Math.abs(p.vx) > 20;
    const walkBob = p.onFloor && moving ? Math.abs(Math.sin(time * 15)) * -5 : 0;
    const airTilt = !p.onFloor ? Math.max(-0.22, Math.min(0.22, p.vy * 0.00035)) * p.facing : 0;
    const hurtTilt = p.hurtTimer > 0 ? -0.22 * p.facing : 0;
    const castLift = p.castTimer > 0 ? -6 * Math.sin((p.castTimer / 0.45) * Math.PI) : 0;
    const tilt = (p.onFloor && moving ? Math.sin(time * 15) * 0.05 * p.facing : 0) + airTilt + hurtTilt;

    // Spell-casting rune circle beneath feet + upward energy flare
    if (p.castTimer > 0) {
      ctx.save();
      const castColor = p.form === 'elf' ? '#06d6a0' : '#b565f7';
      ctx.strokeStyle = castColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, -2, 34 + Math.sin(time * 25) * 4, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -2, 22, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const rx = Math.cos(time * 12 + i * 1.57) * 24;
        const ry = -12 - ((time * 90 + i * 18) % 58);
        this.px(ctx, rx - 2, ry, 4, 10, i % 2 === 0 ? '#ffd166' : castColor);
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(0, walkBob + castLift);
    ctx.rotate(tilt);
    if (p.hurtTimer > 0) {
      ctx.filter = 'brightness(1.85) contrast(1.35) saturate(1.6)';
    }

    const flipLeft = p.facing < 0;

    if (p.form === 'elf') {
      let key = 'melith_idle';
      let h = 82;
      if (p.hurtTimer > 0) {
        key = 'melith_run';
        h = 78;
      } else if (p.attackTimer > 0 || p.castTimer > 0) {
        key = 'melith_bow';
        h = p.castTimer > 0 ? 86 : 84;
      } else if (moving || !p.onFloor) {
        key = Math.floor(time * 10) % 2 === 0 ? 'melith_run' : 'melith_bow';
        h = 82;
      }
      if (!this.drawSpriteImg(ctx, key, 0, 4, h, flipLeft)) {
        // Procedural fallback if sprite PNG hasn't decoded yet
        this.px(ctx, -12, -56, 24, 42, '#1b998b');
        this.px(ctx, -10, -72, 20, 18, '#ffd166');
      }
    } else {
      let key = 'dawn_idle';
      let h = 82;
      if (p.hurtTimer > 0) {
        key = 'dawn_swing1';
        h = 78;
      } else if (p.castTimer > 0) {
        key = 'dawn_slam';
        h = 84;
      } else if (p.attackTimer > 0 || p.homerunTimer > 0) {
        if (p.comboStep === 2 || p.homerunTimer > 0) {
          key = 'dawn_slam';
          h = 74;
        } else {
          key = p.comboStep === 1 ? 'dawn_swing2' : 'dawn_swing1';
          h = 86;
        }
      } else if (moving || !p.onFloor) {
        key = Math.floor(time * 9) % 2 === 0 ? 'dawn_swing1' : 'dawn_idle';
        h = 82;
      }
      if (!this.drawSpriteImg(ctx, key, 0, 4, h, flipLeft)) {
        this.px(ctx, -12, -52, 24, 38, '#7b2cbf');
        this.px(ctx, -10, -68, 20, 16, '#5a3825');
      }

      // Solar crescent slash arc on Dawn attack (tightened to match her 112px–145px reach)
      if (p.attackTimer > 0 || p.homerunTimer > 0) {
        ctx.save();
        ctx.scale(p.facing, 1);
        const isSlam = p.comboStep === 2 || p.homerunTimer > 0;
        const radius = p.homerunTimer > 0 ? 125 : isSlam ? 104 : 82;
        const arcA = isSlam ? 0.95 : 0.8;

        // Outer glowing solar crescent fill
        const slashGrad = ctx.createRadialGradient(18, -36, radius * 0.4, 18, -36, radius);
        slashGrad.addColorStop(0, 'rgba(255, 209, 102, 0)');
        slashGrad.addColorStop(0.65, isSlam ? 'rgba(255, 159, 28, 0.42)' : 'rgba(181, 101, 247, 0.32)');
        slashGrad.addColorStop(1, isSlam ? 'rgba(255, 243, 176, 0.92)' : 'rgba(255, 209, 102, 0.85)');
        ctx.fillStyle = slashGrad;
        ctx.beginPath();
        ctx.arc(18, -36, radius, -arcA, arcA);
        ctx.arc(18, -36, radius * 0.55, arcA, -arcA, true);
        ctx.closePath();
        ctx.fill();

        // Bright cutting edge
        ctx.strokeStyle = isSlam ? '#fff3b0' : '#ffd166';
        ctx.lineWidth = isSlam ? 6 : 4;
        ctx.beginPath();
        ctx.arc(18, -36, radius, -arcA + 0.05, arcA - 0.05);
        ctx.stroke();
        ctx.restore();
      }

      // Cardboard Shield Parry Overlay
      if (p.parryTimer > 0) {
        ctx.save();
        ctx.scale(p.facing, 1);
        this.px(ctx, 16, -64, 12, 52, '#d4a373');
        this.px(ctx, 18, -60, 8, 44, '#faedcd');
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 3;
        ctx.strokeRect(15, -65, 14, 54);
        ctx.restore();
      }
    }

    // Static Skateboard under feet
    if (p.skateboardTimer > 0) {
      this.px(ctx, -24, -4, 48, 5, '#ff5400');
      this.px(ctx, -20, -6, 40, 2, '#ffd166');
      this.px(ctx, -16, 0, 6, 6, '#e0aaff');
      this.px(ctx, 10, 0, 6, 6, '#e0aaff');
    }

    // Trashcan Rocket Overlay
    if (p.rocketTimer > 0) {
      ctx.save();
      ctx.scale(p.facing, 1);
      this.px(ctx, -58 - Math.random() * 14, -36, 34, 18, '#ff9f1c');
      this.px(ctx, -28, -44, 56, 30, '#7f8c8d');
      this.px(ctx, -24, -40, 48, 5, '#bdc3c7');
      ctx.restore();
    }

    // Juniper's Golden Berry Crown
    if (juniperMode) {
      this.px(ctx, -10, -86, 20, 5, '#ffd166');
      this.px(ctx, -9, -91, 4, 5, '#ffd166');
      this.px(ctx, -2, -93, 5, 7, '#ffd166');
      this.px(ctx, 5, -91, 4, 5, '#ffd166');
      this.px(ctx, -1, -85, 3, 3, '#06d6a0');
    }

    ctx.restore();

    // Power wind-up for the finisher: a gathering sun-charge that flashes when the PERFECT window opens
    if (p.sweetSpotActive) {
      const prog = p.sweetSpotProgress;
      const inWindow = prog >= 0.58 && prog <= 0.95;
      const weaponX = p.facing * 18;
      const r = 6 + prog * 20;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(weaponX, -44, 1, weaponX, -44, r * 1.8);
      g.addColorStop(0, inWindow ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 209, 102, 0.8)');
      g.addColorStop(0.5, inWindow ? 'rgba(6, 214, 160, 0.7)' : 'rgba(255, 159, 28, 0.45)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(weaponX, -44, r * 1.8, 0, Math.PI * 2);
      ctx.fill();
      // Converging sparks spiralling into the weapon
      for (let i = 0; i < 6; i++) {
        const a = time * 9 + (i * Math.PI) / 3;
        const d = (1 - prog) * 34 + 6;
        ctx.fillStyle = inWindow ? '#80ed99' : '#ffd166';
        ctx.fillRect(weaponX + Math.cos(a) * d - 2, -44 + Math.sin(a) * d - 2, 4, 4);
      }
      ctx.restore();
      if (inWindow) {
        ctx.strokeStyle = '#06d6a0';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(weaponX, -44, r * 1.4 + Math.sin(time * 40) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#80ed99';
        ctx.font = 'bold 13px Courier New';
        ctx.fillText('NOW!', -16, -100);
      }
    }

    ctx.restore();
  }

  // Draw Junie the Legendary Star-Bunny Companion
  drawJunieCompanion(ctx, p, time) {
    const jx = p.x - p.facing * 48 + Math.sin(time * 5) * 6;
    const jy = p.y - 14 + Math.abs(Math.sin(time * 9)) * -16;
    ctx.save();
    ctx.translate(Math.round(jx), Math.round(jy));
    const grad = ctx.createRadialGradient(0, -12, 2, 0, -12, 24);
    grad.addColorStop(0, 'rgba(255, 209, 102, 0.85)');
    grad.addColorStop(1, 'rgba(6, 214, 160, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -12, 24, 0, Math.PI * 2);
    ctx.fill();

    this.px(ctx, -9, -16, 18, 14, '#ffffff');
    this.px(ctx, -6, -28, 4, 12, '#ffd166');
    this.px(ctx, 2, -28, 4, 12, '#ffd166');
    this.px(ctx, 3, -12, 3, 3, '#06d6a0');
    this.px(ctx, -3, -20, 6, 3, '#ff9f1c');
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 9px Courier New';
    ctx.fillText('✨ JUNIE', -20, -32);
    ctx.restore();
  }

  // Compact Gilded Slate Micro-Plate for In-World Prop Callouts (Zero OS Emojis)
  drawWorldBadge(ctx, x, y, text, accentColor = '#e9c46a') {
    ctx.save();
    ctx.font = '700 10px "Trebuchet MS", "Avenir Next", sans-serif';
    const w = Math.ceil(ctx.measureText(text).width) + 14;
    const h = 18;
    const bx = Math.round(x - w * 0.5);
    const by = Math.round(y - h * 0.5);
    ctx.fillStyle = 'rgba(8, 9, 16, 0.85)';
    ctx.fillRect(bx - 1, by - 1, w + 2, h + 2);
    ctx.fillStyle = 'rgba(16, 19, 33, 0.94)';
    ctx.fillRect(bx, by, w, h);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx + 0.5, by + 0.5, w - 1, h - 1);
    ctx.fillStyle = accentColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, Math.round(x), Math.round(y + 0.5));
    ctx.restore();
  }

  // Draw Interactive 16-Bit World Props (Mushrooms, Gates, Doors, Briars, Orbs, Shrines, Checkpoints, Chests, Portals)
  drawWorldInteractables(ctx, level, time) {
    if (level.decorations) {
      level.decorations.forEach((d) => {
        ctx.save();
        ctx.translate(d.x, d.y);
        if (!this.drawSpriteImg(ctx, d.sprite, 0, 4, d.h || 95, false)) {
          this.px(ctx, -28, -45, 56, 45, '#4a3525');
        }
        ctx.restore();
      });
    }

    // A. Themed Bouncers (Mushroom, Pressurized Steam Valve, Velvet Trampoline, Dimensional Rift Geyser)
    if (level.bouncers) {
      level.bouncers.forEach((b) => {
        ctx.save();
        ctx.translate(Math.round(b.x), Math.round(b.y));

        const style = b.style || 'mushroom';
        let scaleX = 1;
        let scaleY = 1;
        const anim = b.bounceAnim || 0;
        if (anim > 0) {
          const t = 1 - anim;
          if (t < 0.22) {
            const p = t / 0.22;
            scaleX = 1 + 0.42 * p;
            scaleY = 1 - 0.44 * p;
          } else {
            const rt = t - 0.22;
            const decay = Math.max(0, 1 - rt / 0.78);
            const osc = Math.sin(rt * 28) * decay;
            scaleX = 1 - osc * 0.28;
            scaleY = 1 + osc * 0.42;
          }
        } else {
          const breathe = Math.sin(time * 4 + b.x * 0.05) * 0.04;
          scaleX = 1 - breathe;
          scaleY = 1 + breathe;
        }

        const glowPalette = {
          mushroom: ['rgba(224, 170, 255, 0.55)', 'rgba(157, 78, 221, 0.34)'],
          steam: ['rgba(144, 224, 239, 0.52)', 'rgba(72, 202, 228, 0.28)'],
          velvet: ['rgba(255, 209, 102, 0.5)', 'rgba(224, 70, 100, 0.3)'],
          rift: ['rgba(6, 214, 160, 0.58)', 'rgba(255, 209, 102, 0.34)']
        }[style] || ['rgba(224, 170, 255, 0.55)', 'rgba(157, 78, 221, 0.34)'];

        const capGlow = ctx.createRadialGradient(0, -24, 4, 0, -24, anim > 0 ? 52 : 36);
        capGlow.addColorStop(0, anim > 0 ? glowPalette[0] : glowPalette[1]);
        capGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = capGlow;
        ctx.beginPath();
        ctx.arc(0, -24, anim > 0 ? 52 : 36, 0, Math.PI * 2);
        ctx.fill();

        if (anim > 0.25) {
          const ringR = 18 + (1 - anim) * 46;
          ctx.strokeStyle = style === 'steam'
            ? `rgba(224, 247, 250, ${anim * 0.85})`
            : style === 'rift'
              ? `rgba(6, 214, 160, ${anim * 0.88})`
              : `rgba(250, 224, 152, ${anim * 0.85})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(0, -20, ringR, ringR * 0.32, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (style === 'mushroom') {
          this.px(ctx, -18, -5, 36, 5, '#2d5a36');
          this.px(ctx, -14, -8, 6, 4, '#52b788');
          this.px(ctx, 9, -7, 5, 3, '#52b788');
        } else if (style === 'steam') {
          this.px(ctx, -26, -6, 52, 6, '#2b3340');
          this.px(ctx, -22, -9, 4, 3, '#b38736');
          this.px(ctx, 18, -9, 4, 3, '#b38736');
        } else if (style === 'velvet') {
          this.px(ctx, -28, -5, 56, 5, '#5e4319');
        } else if (style === 'rift') {
          this.px(ctx, -28, -6, 56, 6, '#1b263b');
          this.px(ctx, -24, -4, 48, 2, '#06d6a0');
        }

        ctx.save();
        ctx.scale(scaleX, scaleY);

        if (style === 'steam') {
          // Pressurized brass steam-vent cylinder & pulsing iron grate
          this.px(ctx, -20, -24, 40, 20, '#495057');
          this.px(ctx, -16, -24, 10, 20, '#6c757d');
          this.px(ctx, -24, -32, 48, 9, '#b38736');
          this.px(ctx, -20, -35, 40, 4, '#fae098');
          for (let gx = -16; gx <= 12; gx += 7) {
            this.px(ctx, gx, -30, 4, 5, '#1b1e28');
          }
          // Pressure gauge dial
          this.px(ctx, -6, -18, 12, 10, '#101321');
          this.px(ctx, -4, -16, 8, 6, '#f8f9fa');
          this.px(ctx, 0, -15, 2, 4, '#ef233c');
        } else if (style === 'velvet') {
          // Ornate gilded brass frame + plush tufted velvet trampoline pad
          this.px(ctx, -22, -18, 5, 16, '#8a621c');
          this.px(ctx, 17, -18, 5, 16, '#8a621c');
          this.px(ctx, -15, -16, 30, 12, '#2d1e2f');
          this.px(ctx, -28, -28, 56, 12, '#751b32');
          this.px(ctx, -24, -33, 48, 7, '#a4133c');
          this.px(ctx, -20, -35, 40, 3, '#ff758f');
          // Gold corner tassels & velvet tuft buttons
          this.px(ctx, -30, -28, 5, 10, '#e9c46a');
          this.px(ctx, 25, -28, 5, 10, '#e9c46a');
          for (let tx = -14; tx <= 14; tx += 14) {
            this.px(ctx, tx - 1, -31, 3, 3, '#fae098');
          }
        } else if (style === 'rift') {
          // Golden-emerald dimensional rift geyser ring & floating rune prongs
          this.px(ctx, -18, -20, 36, 16, '#231942');
          this.px(ctx, -26, -32, 52, 12, '#06d6a0');
          this.px(ctx, -20, -37, 40, 7, '#80ffdb');
          this.px(ctx, -12, -40, 24, 4, '#ffffff');
          this.px(ctx, -28, -36, 6, 14, '#e9c46a');
          this.px(ctx, 22, -36, 6, 14, '#e9c46a');
        } else {
          // Default bioluminescent mushroom stem & cap
          this.px(ctx, -11, -28, 22, 26, '#c7b8e6');
          this.px(ctx, -7, -28, 12, 26, '#efe9ff');
          this.px(ctx, -11, -28, 22, 5, '#8c76b8');

          this.px(ctx, -30, -34, 60, 10, '#5a189a');
          this.px(ctx, -27, -42, 54, 10, '#7b2cbf');
          this.px(ctx, -21, -48, 42, 7, '#9d4edd');
          this.px(ctx, -13, -52, 26, 5, '#c77dff');

          for (let gx = -24; gx <= 20; gx += 6) {
            this.px(ctx, gx, -27, 3, 3, '#fae098');
          }

          const spotGlow = Math.sin(time * 6 + b.x) > 0 ? '#fff3b0' : '#fae098';
          this.px(ctx, -20, -40, 7, 5, spotGlow);
          this.px(ctx, -4, -46, 8, 6, spotGlow);
          this.px(ctx, 13, -40, 6, 5, spotGlow);
          this.px(ctx, -11, -36, 4, 3, '#e0aaff');
          this.px(ctx, 7, -35, 4, 3, '#e0aaff');
        }

        ctx.restore();

        // Ambient rising motes / steam + upward chevron glint
        const moteColorA = style === 'steam' ? '#edf6f9' : style === 'rift' ? '#80ffdb' : '#e0aaff';
        const moteColorB = style === 'steam' ? '#90e0ef' : '#fae098';
        for (let i = 0; i < 3; i++) {
          const sx = Math.sin(time * 2.2 + i * 2.1 + b.x) * 18;
          const sy = -44 - ((time * (style === 'steam' ? 30 : 22) + i * 11) % 26);
          this.px(ctx, sx, sy, style === 'steam' ? 4 : 3, style === 'steam' ? 4 : 3, i % 2 === 0 ? moteColorA : moteColorB);
        }
        const chevBob = Math.sin(time * 6) * 2;
        this.px(ctx, -5, -56 + chevBob, 2, 2, '#fae098');
        this.px(ctx, -3, -58 + chevBob, 6, 2, '#fae098');
        this.px(ctx, 3, -56 + chevBob, 2, 2, '#fae098');

        ctx.restore();
      });
    }

    // B. Sun-Crystal Orbs & Swinging Brass Sun-Bells
    if (level.orbs) {
      level.orbs.forEach((orb) => {
        ctx.save();
        ctx.translate(Math.round(orb.x), Math.round(orb.y + Math.sin(time * 3.5) * 4));

        if (orb.bell) {
          // Cast-iron hanging bracket + damped pendulum Brass Sun-Bell
          this.px(ctx, -3, -28, 6, 12, '#3b4259');
          this.px(ctx, -7, -28, 14, 4, '#5e6887');

          const swingT = orb.swingTimer || 0;
          const angle = swingT > 0 ? Math.sin(swingT * 22) * (swingT / 1.6) * 0.42 : 0;

          if (swingT > 0.2) {
            ctx.strokeStyle = `rgba(250, 224, 152, ${Math.min(1, swingT * 0.7)})`;
            ctx.lineWidth = 2;
            const wr = 20 + (1.6 - swingT) * 26;
            ctx.beginPath();
            ctx.arc(0, 0, wr, -0.5, 0.5);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(0, 0, wr, Math.PI - 0.5, Math.PI + 0.5);
            ctx.stroke();
          }

          ctx.save();
          ctx.translate(0, -16);
          ctx.rotate(angle);
          // Domed 16-bit brass bell
          this.px(ctx, -10, 0, 20, 6, orb.activated ? '#2ec48f' : '#b38736');
          this.px(ctx, -13, 6, 26, 12, orb.activated ? '#52e5b2' : '#e9c46a');
          this.px(ctx, -16, 18, 32, 5, orb.activated ? '#9bf5d0' : '#fae098');
          this.px(ctx, -6, 8, 5, 8, '#fff6cc'); // Specular sheen
          this.px(ctx, -3, 23, 6, 5, '#5e4319'); // Clapper
          ctx.restore();

          this.drawWorldBadge(
            ctx,
            0,
            -42,
            orb.activated ? 'BRIDGE ACTIVE' : 'DAWN BAT',
            orb.activated ? '#2ec48f' : '#e9c46a'
          );
        } else {
          // Sun-Crystal Astrolabe Orb (activates distant Light Bridges on Arrow hit)
          if (orb.beamTimer > 0) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const beam = ctx.createLinearGradient(0, 0, 0, 230);
            beam.addColorStop(0, 'rgba(46, 196, 143, 0.75)');
            beam.addColorStop(1, 'rgba(250, 224, 152, 0)');
            ctx.fillStyle = beam;
            ctx.fillRect(-10, 0, 20, 230);
            ctx.restore();
          }

          const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
          grad.addColorStop(0, orb.activated ? 'rgba(46, 196, 143, 0.85)' : 'rgba(250, 224, 152, 0.8)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, 30, 0, Math.PI * 2);
          ctx.fill();

          // Rotating brass astrolabe gyro ring
          ctx.save();
          ctx.rotate(time * (orb.activated ? 3.8 : 1.1));
          ctx.strokeStyle = orb.activated ? '#9bf5d0' : '#e9c46a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 17, 0.3, Math.PI * 1.45);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, 17, Math.PI + 0.3, Math.PI * 2.45);
          ctx.stroke();
          ctx.restore();

          // Faceted crystal diamond center
          const cMain = orb.activated ? '#2ec48f' : '#ffd166';
          const cLight = orb.activated ? '#9bf5d0' : '#fff6cc';
          ctx.fillStyle = cMain;
          ctx.beginPath();
          ctx.moveTo(0, -13);
          ctx.lineTo(10, 0);
          ctx.lineTo(0, 13);
          ctx.lineTo(-10, 0);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = cLight;
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(-7, 0);
          ctx.lineTo(0, 0);
          ctx.closePath();
          ctx.fill();

          this.drawWorldBadge(
            ctx,
            0,
            -32,
            orb.activated ? 'BRIDGE ACTIVE' : 'MELITH ARROW',
            orb.activated ? '#2ec48f' : '#e9c46a'
          );
        }
        ctx.restore();
      });
    }

    // C. Full-Span Breakable Doors & Briar Bramble Walls
    if (level.barricades) {
      level.barricades.forEach((bar) => {
        if (bar.broken) return;
        ctx.save();
        const shakeX = bar.shakeTimer > 0 ? Math.sin(time * 65) * 4 : 0;
        ctx.translate(Math.round(bar.x + shakeX), Math.round(bar.y));
        const h = bar.h || 240;

        if (bar.briar) {
          // Mossy stone frame pillars spanning full gap height
          this.px(ctx, -24, -h, 7, h, '#2c353d');
          this.px(ctx, 17, -h, 7, h, '#2c353d');
          this.px(ctx, -26, -h, 52, 8, '#3d4a54');

          // Deep forest shadow core + crisscrossing thorny briar vines
          this.px(ctx, -17, -h + 8, 34, h - 8, '#132419');
          ctx.strokeStyle = '#2d6a4f';
          ctx.lineWidth = 4;
          for (let seg = 0; seg < h; seg += 72) {
            const topY = -Math.min(h - 6, seg + 72);
            const botY = -seg;
            ctx.beginPath();
            ctx.moveTo(-14, botY);
            ctx.bezierCurveTo(14, (botY + topY) * 0.5, -14, topY + 12, 14, topY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(14, botY);
            ctx.bezierCurveTo(-14, (botY + topY) * 0.5, 14, topY + 12, -14, topY);
            ctx.stroke();
          }

          // Vivid crimson thorns & glowing amber buds
          for (let ty = -h + 14; ty < -10; ty += 16) {
            const side = Math.abs(Math.floor(ty / 16)) % 2 === 0 ? 1 : -1;
            ctx.fillStyle = '#e04664';
            ctx.beginPath();
            ctx.moveTo(side * 6, ty);
            ctx.lineTo(side * 18, ty - 4);
            ctx.lineTo(side * 6, ty - 8);
            ctx.fill();
            this.px(ctx, -side * 5, ty - 4, 4, 4, '#fae098');
          }

          // Burning embers & animated flame tongues after 1 hit!
          if ((bar.hits || 0) >= 1) {
            for (let fy = -24; fy > -Math.min(h, 220); fy -= 28) {
              const flk = Math.sin(time * 22 + fy) * 3;
              this.px(ctx, -10 + flk, fy - 12, 10, 14, '#ff5400');
              this.px(ctx, -6 - flk, fy - 8, 7, 10, '#fae098');
              this.px(ctx, 4 + flk, fy - 16, 8, 12, '#ff9f1c');
            }
          }

          this.drawWorldBadge(
            ctx,
            0,
            -Math.min(h - 24, 178),
            (bar.hits || 0) >= 1 ? 'BURNING · SHOOT AGAIN' : 'MELITH ARROW TO BURN',
            (bar.hits || 0) >= 1 ? '#ff9f1c' : '#2ec48f'
          );
        } else {
          // Heavy Reinforced Timber Doorway spanning full gap height (no jumping over!)
          this.px(ctx, -26, -h, 8, h, '#3d3448');
          this.px(ctx, 18, -h, 8, h, '#3d3448');
          this.px(ctx, -28, -h, 56, 10, '#4f445c');

          // Vertical oak planks with bevel & wood seams
          this.px(ctx, -18, -h + 10, 36, h - 10, '#5c3b20');
          this.px(ctx, -15, -h + 12, 9, h - 14, '#7a502d');
          this.px(ctx, -4, -h + 12, 9, h - 14, '#6d4525');
          this.px(ctx, 7, -h + 12, 9, h - 14, '#7a502d');

          // Riveted iron cross-straps spaced cleanly up the door
          for (let sy = -36; sy > -h + 24; sy -= 68) {
            this.px(ctx, -18, sy, 36, 8, '#2d3348');
            this.px(ctx, -14, sy + 2, 3, 3, '#b7ae9c');
            this.px(ctx, 11, sy + 2, 3, 3, '#b7ae9c');
          }

          // Brass ring handle at waist height
          this.px(ctx, 6, -54, 8, 8, '#e9c46a');
          this.px(ctx, 8, -52, 4, 4, '#2d3348');

          // Glowing fracture cracks (widen sharply after 1 hit!)
          const cracked = (bar.hits || 0) >= 1;
          ctx.strokeStyle = cracked ? '#fff6cc' : '#e9c46a';
          ctx.lineWidth = cracked ? 3.5 : 2;
          ctx.beginPath();
          ctx.moveTo(-10, -108);
          ctx.lineTo(8, -74);
          ctx.lineTo(-7, -42);
          ctx.lineTo(6, -16);
          ctx.stroke();
          if (cracked) {
            this.px(ctx, -6, -86, 12, 6, '#101321');
            this.px(ctx, -2, -56, 10, 5, '#101321');
          }

          this.drawWorldBadge(
            ctx,
            0,
            -Math.min(h - 24, 178),
            cracked ? 'CRACKED · HIT AGAIN' : 'DAWN BAT TO SMASH',
            cracked ? '#fae098' : '#e9c46a'
          );
        }
        ctx.restore();
      });
    }

    // D. Towering Locked Iron Portcullis Archway (with Lift-Up Opening Animation & Padlock Crest)
    if (level.gates) {
      level.gates.forEach((g) => {
        ctx.save();
        const rattleX = !g.opened && !g.opening && (g.rattleTimer || 0) > 0 ? Math.sin(time * 55) * 3.5 : 0;
        ctx.translate(Math.round(g.x + rattleX), Math.round(g.y));
        const h = g.h || 540;

        // Twin carved stone archway pillars remain standing even once unlocked!
        this.px(ctx, -28, -h, 10, h, '#282d40');
        this.px(ctx, 18, -h, 10, h, '#282d40');
        this.px(ctx, -26, -h, 3, h, '#5b6687');
        this.px(ctx, 20, -h, 3, h, '#5b6687');
        // Pillar lanterns at shoulder height
        const lampColor = g.opened || g.opening ? '#2ec48f' : '#e9c46a';
        this.px(ctx, -26, -130, 6, 8, lampColor);
        this.px(ctx, 20, -130, 6, 8, lampColor);

        if (!g.opened) {
          const openAnim = g.opening ? g.openAnim || 0 : 0;
          const liftY = Math.round(openAnim * 270);

          ctx.save();
          ctx.translate(0, -liftY);

          // Heavy top portcullis beam
          this.px(ctx, -22, -h, 44, 14, '#1b1f30');
          // 5 Vertical Wrought-Iron Bars with forged spikes at bottom
          for (let bx = -16; bx <= 16; bx += 8) {
            this.px(ctx, bx - 2, -h, 4, h - 6, '#23293d');
            this.px(ctx, bx - 1, -h, 1, h - 6, '#6c7899');
            // Bottom spike
            ctx.fillStyle = '#4f5a7a';
            ctx.beginPath();
            ctx.moveTo(bx - 3, -8);
            ctx.lineTo(bx + 3, -8);
            ctx.lineTo(bx, 0);
            ctx.closePath();
            ctx.fill();
          }

          // Horizontal crossbars with rivets
          for (let cy = -28; cy > -h + 30; cy -= 64) {
            this.px(ctx, -20, cy, 40, 7, '#1b1f30');
            this.px(ctx, -18, cy + 2, 36, 2, '#5b6687');
          }

          // Crossed Iron Chains + Ornate Golden Padlock Crest at chest height
          if (openAnim < 0.35) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - openAnim * 3);
            ctx.strokeStyle = '#5e4319';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-22, -108);
            ctx.lineTo(22, -62);
            ctx.moveTo(22, -108);
            ctx.lineTo(-22, -62);
            ctx.stroke();

            // Glowing Golden Padlock Crest
            this.px(ctx, -7, -102, 14, 10, '#b7ae9c');
            this.px(ctx, -4, -99, 8, 7, '#101321');
            this.px(ctx, -11, -92, 22, 20, '#b38736');
            this.px(ctx, -9, -90, 18, 16, '#fae098');
            this.px(ctx, -2, -85, 4, 6, '#101321');
            ctx.restore();
          }

          ctx.restore();

          if (!g.opening) {
            this.drawWorldBadge(ctx, 0, -138, 'LOCKED · NEED KEY', '#fae098');
          }
        } else {
          this.drawWorldBadge(ctx, 0, -138, 'GATE OPEN', '#2ec48f');
        }
        ctx.restore();
      });
    }

    // E. Carved Stone Sunfire Brazier Checkpoints
    if (level.checkpoints) {
      level.checkpoints.forEach((cp) => {
        ctx.save();
        ctx.translate(Math.round(cp.x), Math.round(cp.y));

        // Stepped carved stone pedestal & rune pillar
        this.px(ctx, -18, -8, 36, 8, '#32384d');
        this.px(ctx, -13, -14, 26, 6, '#495270');
        this.px(ctx, -7, -40, 14, 26, '#3b4259');
        this.px(ctx, -2, -32, 4, 10, cp.active ? '#2ec48f' : '#5e4319');
        // Flared iron & brass brazier bowl
        this.px(ctx, -14, -46, 28, 7, '#b38736');
        this.px(ctx, -11, -40, 22, 4, '#23293d');

        if (cp.active) {
          const glow = ctx.createRadialGradient(0, -56, 3, 0, -56, 40);
          glow.addColorStop(0, 'rgba(250, 224, 152, 0.85)');
          glow.addColorStop(0.55, 'rgba(255, 159, 28, 0.38)');
          glow.addColorStop(1, 'rgba(255, 159, 28, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, -56, 40, 0, Math.PI * 2);
          ctx.fill();

          // Multi-layered animated pixel flame
          const f1 = Math.sin(time * 16 + cp.x) * 2;
          const f2 = Math.cos(time * 20 + cp.x) * 2;
          this.px(ctx, -9 + f1, -60, 18, 14, '#e04664');
          this.px(ctx, -6 - f2, -68, 12, 18, '#ff9f1c');
          this.px(ctx, -3 + f1 * 0.5, -73, 6, 16, '#fae098');
          for (let e = 0; e < 3; e++) {
            const ey = -64 - ((time * 28 + e * 9) % 24);
            this.px(ctx, -5 + e * 5 + f2, ey, 2, 3, '#fff6cc');
          }
          this.drawWorldBadge(ctx, 0, -90, 'CHECKPOINT SAVED', '#2ec48f');
        } else {
          this.px(ctx, -8, -48, 16, 3, '#752b3b');
          this.px(ctx, -4, -49, 6, 2, '#ff9f1c');
          this.drawWorldBadge(ctx, 0, -68, 'CHECKPOINT', '#b7ae9c');
        }
        ctx.restore();
      });
    }

    // F. Ancient Sun-Shrine Archways (Clean Transparent Center + Hovering Sun-Crystal!)
    if (level.shrines) {
      level.shrines.forEach((sh) => {
        ctx.save();
        ctx.translate(Math.round(sh.x), Math.round(sh.y));

        const grad = ctx.createRadialGradient(0, -62, 4, 0, -62, 54);
        grad.addColorStop(0, sh.claimed ? 'rgba(46, 196, 143, 0.3)' : 'rgba(250, 224, 152, 0.65)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, -62, 54, 0, Math.PI * 2);
        ctx.fill();

        if (!this.drawSpriteImg(ctx, 'prop_arch', 0, 6, 138, false)) {
          this.px(ctx, -40, -116, 80, 116, '#5a4685');
        }

        // Floating glowing Sun-Crystal Altar inside the open archway
        if (!sh.claimed) {
          const hoverY = -56 + Math.sin(time * 3.8) * 5;
          ctx.fillStyle = '#fae098';
          ctx.beginPath();
          ctx.moveTo(0, hoverY - 14);
          ctx.lineTo(10, hoverY);
          ctx.lineTo(0, hoverY + 14);
          ctx.lineTo(-10, hoverY);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(0, hoverY - 10);
          ctx.lineTo(-6, hoverY);
          ctx.lineTo(0, hoverY);
          ctx.closePath();
          ctx.fill();
          // Orbiting golden rune motes
          for (let m = 0; m < 3; m++) {
            const ang = time * 2.5 + (m * Math.PI * 2) / 3;
            this.px(ctx, Math.cos(ang) * 20 - 1, hoverY + Math.sin(ang) * 8, 3, 3, '#2ec48f');
          }
          const nearPulse = sh.playerNear && Math.sin(time * 8) > 0;
          this.drawWorldBadge(
            ctx,
            0,
            -146,
            `[E] SUN-SHRINE · ${(sh.rewardName || 'SPECIAL').toUpperCase()}`,
            nearPulse ? '#ffffff' : '#fae098'
          );
        } else {
          this.drawWorldBadge(ctx, 0, -146, 'SHRINE BLESSED', '#2ec48f');
        }
        ctx.restore();
      });
    }

    // G. Ornate Treasure Chest & Golden Sun-Portal (Post-Boss or Sanctuary)
    if (level.victoryPortal) {
      const vp = level.victoryPortal;
      // Treasure Chest with Smooth Lid Animation
      ctx.save();
      ctx.translate(Math.round(vp.chestX), 540);
      const openA = vp.chestOpened ? Math.min(1, vp.chestAnim !== undefined ? vp.chestAnim : 1) : 0;
      if (!vp.chestOpened) {
        const glow = ctx.createRadialGradient(0, -24, 4, 0, -24, 56);
        glow.addColorStop(0, 'rgba(250, 224, 152, 0.65)');
        glow.addColorStop(1, 'rgba(250, 224, 152, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, -24, 56, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Golden treasure gleam rising from open chest
        const ray = ctx.createLinearGradient(0, -90, 0, -24);
        ray.addColorStop(0, 'rgba(250, 224, 152, 0)');
        ray.addColorStop(1, 'rgba(250, 224, 152, 0.55)');
        ctx.fillStyle = ray;
        ctx.fillRect(-20, -90, 40, 66);
      }

      // Base chest body
      this.px(ctx, -26, -28, 52, 28, '#6b3e1b');
      this.px(ctx, -22, -24, 44, 20, '#8d5524');
      // Iron & brass corner bands
      this.px(ctx, -26, -28, 6, 28, '#2d3348');
      this.px(ctx, 20, -28, 6, 28, '#2d3348');
      this.px(ctx, -26, -28, 52, 4, '#e9c46a');
      // Animated hinged lid
      const lidOffset = Math.round(openA * 14);
      this.px(ctx, -27, -41 - lidOffset, 54, 14, openA > 0.4 ? '#4a2a12' : '#9c5a25');
      this.px(ctx, -24, -44 - lidOffset, 48, 4, '#b38736');
      this.px(ctx, -27, -41 - lidOffset, 6, 14, '#2d3348');
      this.px(ctx, 21, -41 - lidOffset, 6, 14, '#2d3348');
      if (openA < 0.5) {
        // Golden clasp & keyhole
        this.px(ctx, -5, -31, 10, 11, '#fae098');
        this.px(ctx, -1, -27, 2, 4, '#101321');
      }

      this.drawWorldBadge(
        ctx,
        0,
        -64 + (vp.chestOpened ? -8 : Math.sin(time * 5) * 3),
        vp.chestOpened ? 'CHEST OPENED' : '[E] OPEN TREASURE CHEST',
        vp.chestOpened ? '#2ec48f' : '#fae098'
      );
      ctx.restore();

      // Golden Sun-Portal flanked by Carved Stone Rune Obelisks
      ctx.save();
      ctx.translate(Math.round(vp.x), 540);
      this.px(ctx, -56, -110, 12, 110, '#282d40');
      this.px(ctx, 44, -110, 12, 110, '#282d40');
      this.px(ctx, -58, -118, 16, 10, '#b38736');
      this.px(ctx, 42, -118, 16, 10, '#b38736');

      for (let r = 0; r < 3; r++) {
        ctx.save();
        ctx.translate(0, -78);
        ctx.rotate(time * (1.2 + r * 0.6) * (r % 2 ? -1 : 1));
        ctx.strokeStyle = r === 0 ? '#fae098' : r === 1 ? '#ff9f1c' : '#c77dff';
        ctx.lineWidth = 4 - r;
        ctx.beginPath();
        ctx.ellipse(0, 0, 44 - r * 8, 70 - r * 10, 0, 0, Math.PI * 1.6);
        ctx.stroke();
        ctx.restore();
      }
      const core = ctx.createRadialGradient(0, -78, 4, 0, -78, 56);
      core.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      core.addColorStop(0.45, 'rgba(250, 224, 152, 0.7)');
      core.addColorStop(1, 'rgba(255, 159, 28, 0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.ellipse(0, -78, 38, 62, 0, 0, Math.PI * 2);
      ctx.fill();

      this.drawWorldBadge(ctx, 0, -162 + Math.sin(time * 4) * 3, '[E] GOLDEN SUN-PORTAL', '#fae098');
      ctx.restore();
    }

    // H. Overhead Acid Drip Spouts (Ch. 4 Sewer)
    if (level.acidDrips) {
      level.acidDrips.forEach((drip) => {
        const x = Math.round(drip.x);
        const y = Math.round(drip.y || 120);
        const period = drip.period || 2.6;
        const prog = (((time + (drip.phase || 0)) % period) + period) % period / period;

        ctx.save();
        // Riveted iron ceiling pipe down to nozzle
        this.px(ctx, x - 9, 0, 18, y, '#1d2d2a');
        this.px(ctx, x - 6, 0, 10, y, '#2d4a43');
        this.px(ctx, x - 13, y - 8, 26, 8, '#40685e');
        this.px(ctx, x - 7, y, 14, 5, '#52b788');
        if (prog > 0.7) {
          const swell = (prog - 0.7) / 0.3;
          const sz = Math.round(4 + swell * 8);
          this.px(ctx, x - Math.floor(sz / 2), y + 4, sz, sz + 2, '#38b000');
          this.px(ctx, x - Math.floor(sz / 3), y + 5, Math.max(2, Math.floor(sz * 0.55)), Math.max(2, Math.floor(sz * 0.55)), '#9ef01a');
        }
        ctx.restore();
      });
    }

    // I. Starlight Updraft Columns (Ch. 6 McMansion & Ch. 7 Finale)
    if (level.updrafts) {
      level.updrafts.forEach((u) => {
        const x = Math.round(u.x);
        const y = Math.round(u.y);
        const w = Math.round(u.w);
        const h = Math.round(u.h);
        const pal = {
          amethyst: { base: 'rgba(181, 101, 247, 0.18)', top: 'rgba(181, 101, 247, 0)', ribbon: 'rgba(224, 170, 255, 0.42)', bar: '#b565f7', mote: '#e0aaff' },
          emerald: { base: 'rgba(6, 214, 160, 0.2)', top: 'rgba(6, 214, 160, 0)', ribbon: 'rgba(128, 255, 219, 0.44)', bar: '#06d6a0', mote: '#9bf5d0' },
          gold: { base: 'rgba(250, 224, 152, 0.22)', top: 'rgba(250, 224, 152, 0)', ribbon: 'rgba(255, 209, 102, 0.45)', bar: '#ffd166', mote: '#fff3b0' }
        }[u.color || 'gold'] || { base: 'rgba(250, 224, 152, 0.22)', top: 'rgba(250, 224, 152, 0)', ribbon: 'rgba(255, 209, 102, 0.45)', bar: '#ffd166', mote: '#fff3b0' };

        ctx.save();
        const colGrad = ctx.createLinearGradient(0, y, 0, y - h);
        colGrad.addColorStop(0, pal.base);
        colGrad.addColorStop(1, pal.top);
        ctx.fillStyle = colGrad;
        ctx.fillRect(x, y - h, w, h);

        // Glowing base rune strip
        this.px(ctx, x, y - 4, w, 4, pal.bar);
        this.px(ctx, x + 6, y - 6, w - 12, 2, '#ffffff');

        // Rising wind ribbons & bright motes
        ctx.fillStyle = pal.ribbon;
        for (let r = 0; r < 3; r++) {
          const rx = x + Math.round(((r + 0.5) / 3) * (w - 16));
          const ry = y - 16 - ((time * 130 + r * (h / 3)) % Math.max(40, h - 24));
          ctx.fillRect(rx, ry, 3, 24);
        }
        for (let m = 0; m < 6; m++) {
          const mx = x + 6 + ((m * 29 + Math.floor(Math.sin(time * 2 + m) * 8)) % Math.max(12, w - 12));
          const my = y - 8 - ((time * 170 + m * (h / 6)) % Math.max(40, h - 16));
          this.px(ctx, mx, my, 4, 4, pal.mote);
        }
        ctx.restore();
      });
    }
  }

  // Draw Enemies & Bosses using our extracted 16-bit PNG sprites + procedural fallback!
  drawEnemy(ctx, e, time) {
    ctx.save();
    ctx.translate(Math.round(e.x), Math.round(e.y));

    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 0, e.isBoss ? 44 : Math.max(16, Math.min(34, (e.w || 36) * 0.52)), 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (e.markedTimer > 0) {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -e.h - 16, 12 + Math.sin(time * 12) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (e.snaredTimer > 0) {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;
      ctx.strokeRect(-e.w * 0.6, -10, e.w * 1.2, 10);
    }

    if (e.dazedTimer > 0 || e.confusedTimer > 0) {
      ctx.fillStyle = e.confusedTimer > 0 ? '#e0aaff' : '#ffd166';
      ctx.font = 'bold 11px Courier New';
      ctx.fillText(e.confusedTimer > 0 ? '??? CONFUSED' : '*** STUNNED', -34, -e.h - 14);
    }

    const bob = Math.sin(time * 8 + (e.id || 0)) * 3;
    const faceRight = (e.facing || -1) > 0;
    let drawn = false;

    // BOSS SPECTACLE LAYERS (behind sprite): telegraph danger zone + phase enrage aura
    if (e.isBoss) {
      if (e.telegraphing) {
        const flash = Math.sin(time * 30) > 0;
        ctx.fillStyle = flash ? 'rgba(239, 35, 60, 0.35)' : 'rgba(239, 35, 60, 0.15)';
        ctx.beginPath();
        ctx.ellipse(0, -2, 150, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ef233c';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      if (e.phase >= 2) {
        const r = e.h * 0.75 + Math.sin(time * 6) * 6;
        const aura = ctx.createRadialGradient(0, -e.h * 0.5, 8, 0, -e.h * 0.5, r);
        aura.addColorStop(0, 'rgba(255, 84, 0, 0)');
        aura.addColorStop(0.7, e.phase >= 3 ? 'rgba(239, 35, 60, 0.35)' : 'rgba(255, 159, 28, 0.28)');
        aura.addColorStop(1, 'rgba(239, 35, 60, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, -e.h * 0.5, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Hit recoil & impact flash ring when enemy takes damage
    const isHit = e.hitFlashTimer > 0;
    const isCasting = e.telegraphing || (e.isBoss && e.aiTimer < 0.75);
    if (isHit) {
      ctx.translate((faceRight ? -1 : 1) * 5, -3);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -e.h * 0.5, e.w * 0.65, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (e.type === 'boss_kimmy') {
      let spriteKey = 'kimmy_idle';
      if (e.dazedTimer > 0 || isHit) {
        spriteKey = 'kimmy_hurt';
      } else if (e.telegraphing || Math.abs(e.vx) > 85 || e.aiTimer < 0.75) {
        spriteKey = 'kimmy_charge';
      }
      drawn = this.drawSpriteImg(ctx, spriteKey, 0, 6 + bob, 118, !faceRight);
    } else if (e.type === 'boss_gaxnar_shadow' || e.type === 'boss_gaxnar_final') {
      let spriteKey = 'gaxnar_idle';
      if (e.dazedTimer > 0 || isHit) {
        spriteKey = 'gaxnar_hurt';
      } else if (e.telegraphing) {
        spriteKey = 'gaxnar_vortex';
      } else if (!e.onFloor || Math.abs(e.vy) > 30 || (e.aiTimer > 0.35 && e.aiTimer < 0.85)) {
        spriteKey = 'gaxnar_slam';
      } else if (e.aiTimer <= 0.35) {
        spriteKey = 'gaxnar_cast';
      }
      drawn = this.drawSpriteImg(ctx, spriteKey, 0, 8 + bob, 175, !faceRight);
    } else if (e.type === 'boss_salesman') {
      const spriteKey = (isCasting || e.shieldsOpen || e.telegraphing) ? 'boss_salesman_attack' : 'boss_salesman';
      drawn = this.drawSpriteImg(ctx, spriteKey, 0, 8 + bob, 124, !faceRight);
      ctx.save();
      ctx.font = 'bold 10px Courier New';
      ctx.textAlign = 'center';
      ctx.fillStyle = e.shieldsOpen ? '#06d6a0' : '#ffd166';
      ctx.fillText(e.shieldsOpen ? '🚪 DOORS OPEN — STRIKE!' : '🛡️ OAK DOORS GUARDING', 0, -e.h - 24);
      ctx.restore();
    } else if (e.type === 'boss_karen') {
      const spriteKey = (isCasting || e.burningTimer > 0 || e.telegraphing) ? 'boss_karen_attack' : 'boss_karen';
      if (e.burningTimer > 0) {
        ctx.save();
        const fireGrad = ctx.createRadialGradient(0, -56, 8, 0, -56, 68);
        fireGrad.addColorStop(0, 'rgba(255, 84, 0, 0.65)');
        fireGrad.addColorStop(0.6, 'rgba(255, 209, 102, 0.35)');
        fireGrad.addColorStop(1, 'rgba(255, 84, 0, 0)');
        ctx.fillStyle = fireGrad;
        ctx.beginPath();
        ctx.arc(0, -56, 68, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      drawn = this.drawSpriteImg(ctx, spriteKey, 0, 8 + bob, 124, !faceRight);
    } else if (e.type === 'boss_pyramid') {
      const spriteKey = (isCasting || e.telegraphing || Math.abs(e.knockbackVx) > 80) ? 'boss_pyramid_attack' : 'boss_pyramid';
      drawn = this.drawSpriteImg(ctx, spriteKey, 0, 8 + bob, 128, !faceRight);
    } else if (e.type === 'boss_suzanna') {
      const mirrorForm = e.mirrorForm || 'kid';
      // Swirling Dark-Mirror Amethyst Aura
      ctx.save();
      const auraGrad = ctx.createRadialGradient(0, -52, 8, 0, -52, 64);
      auraGrad.addColorStop(0, mirrorForm === 'elf' ? 'rgba(224, 170, 255, 0.55)' : 'rgba(181, 101, 247, 0.5)');
      auraGrad.addColorStop(1, 'rgba(114, 9, 183, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, -52, 64, 0, Math.PI * 2);
      ctx.fill();
      if (e.mirrorFlashTimer > 0) {
        ctx.strokeStyle = '#e0aaff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -52, (1 - e.mirrorFlashTimer / 0.65) * 75 + 15, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      if (mirrorForm === 'elf') {
        let elfKey = 'melith_idle';
        if (isCasting || e.telegraphing || e.aiTimer < 0.55) {
          elfKey = 'melith_bow';
        } else if (Math.abs(e.vx) > 25 || Math.abs(e.knockbackVx) > 60) {
          elfKey = 'melith_run';
        }
        ctx.save();
        ctx.filter = 'hue-rotate(210deg) saturate(1.85) brightness(0.92)';
        drawn = this.drawSpriteImg(ctx, elfKey, 0, 8 + bob, 118, !faceRight);
        ctx.restore();
      } else {
        const spriteKey = (isCasting || e.telegraphing || Math.abs(e.knockbackVx) > 80) ? 'boss_suzanna_attack' : 'boss_suzanna';
        drawn = this.drawSpriteImg(ctx, spriteKey, 0, 8 + bob, 118, !faceRight);
      }

      ctx.save();
      ctx.font = 'bold 10px Courier New';
      ctx.textAlign = 'center';
      ctx.fillStyle = mirrorForm === 'elf' ? '#e0aaff' : '#b565f7';
      ctx.fillText(
        mirrorForm === 'elf' ? '🏹 DARK MIRROR: SHADOW ARCHER' : '🏏 DARK MIRROR: SHADOW SCRAPPER',
        0,
        -e.h - 24
      );
      ctx.restore();
    } else if (!e.isBoss) {
      const meta = this.minorEnemyMeta[e.type];
      if (meta) {
        const t = e.animTime || time;
        const facingDir = faceRight ? 1 : -1;
        const dashing = Math.abs(e.dashVx || 0) > 80;

        // Wind-up ground ring + dashing speed lines (behind sprite)
        if (e.windupTimer > 0) {
          ctx.save();
          ctx.strokeStyle = Math.sin(time * 28) > 0 ? '#ef233c' : '#ffd166';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, -1, Math.max(22, (e.w || 36) * 0.65), 7, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        if (dashing) {
          for (let s = 0; s < 3; s++) {
            this.px(ctx, -facingDir * (20 + s * 9), -14 - s * 11, 10, 2, '#fae098');
          }
        }

        let tilt = 0;
        let hopY = 0;
        if (e.windupTimer > 0) {
          tilt = -0.14 * facingDir;
        } else if (e.attackPoseTimer > 0 || dashing) {
          tilt = 0.14 * facingDir;
        } else if (e.isMoving && e.onFloor) {
          tilt = Math.sin(t * meta.freq) * 0.06;
          hopY = -Math.abs(Math.sin(t * meta.freq)) * 3.5;
        } else {
          hopY = Math.sin(time * 5 + (e.id || 0)) * 1.5;
        }

        ctx.save();
        ctx.translate(0, hopY);
        ctx.rotate(tilt);
        if (e.type === 'slime') {
          const sq = !e.onFloor ? -0.14 : Math.sin(t * meta.freq) * 0.11;
          ctx.scale(1 + sq, 1 - sq);
        }
        if (isHit) {
          ctx.filter = 'brightness(1.85) contrast(1.2)';
        }
        const flipX = meta.faceLeftNatural ? faceRight : !faceRight;
        drawn = this.drawSpriteImg(ctx, meta.key, 0, meta.yOff, meta.h, flipX);
        ctx.restore();

        // Goblin wooden Shield Guard indicator (blocks 1 frontal non-heavy hit)
        if (e.type === 'goblin' && e.guardTimer > 0) {
          ctx.save();
          ctx.strokeStyle = '#ffd166';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(facingDir * 14, -28, 22, facingDir > 0 ? -0.85 : Math.PI - 0.85, facingDir > 0 ? 0.85 : Math.PI + 0.85);
          ctx.stroke();
          ctx.font = 'bold 11px Courier New';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ffd166';
          ctx.fillText('🛡️', 0, -e.h - 18);
          ctx.restore();
        }
        if (e.windupTimer > 0) {
          ctx.save();
          ctx.textAlign = 'center';
          ctx.fillStyle = Math.sin(time * 28) > 0 ? '#ef233c' : '#ffd166';
          ctx.font = 'bold 16px Courier New';
          ctx.fillText('!', 0, -e.h - 18);
          ctx.restore();
        }
      }
    }

    if (!drawn) {
      ctx.save();
      ctx.scale(e.facing || -1, 1);
      this.px(ctx, -20, -26 + bob, 40, 20, '#386641');
      this.px(ctx, -16, -32 + bob, 28, 10, '#6a994e');
      this.px(ctx, 12, -20 + bob, 12, 12, '#2b2d42');
      this.px(ctx, 18, -17 + bob, 4, 4, '#ef233c');
      for (let i = -16; i <= 12; i += 9) {
        this.px(ctx, i, -8, 3, 8, '#1b1429');
      }
      ctx.restore();
    }

    if (!e.isBoss && e.hp < e.maxHp) {
      this.px(ctx, -20, -e.h - 12, 40, 5, '#140f24');
      this.px(ctx, -19, -e.h - 11, Math.max(0, Math.floor((e.hp / e.maxHp) * 38)), 3, '#ef476f');
    }

    // BOSS FOREGROUND LAYERS: Solar Armor dome + telegraph warning
    if (e.isBoss) {
      if (e.solarArmorActive) {
        const rx = e.w * 0.85 + Math.sin(time * 5) * 3;
        const ry = e.h * 0.75;
        ctx.save();
        ctx.globalAlpha = 0.55 + Math.sin(time * 9) * 0.15;
        ctx.strokeStyle = '#e0aaff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(0, -e.h * 0.5, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(181, 101, 247, 0.16)';
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#e0aaff';
        ctx.font = 'bold 11px Courier New';
        ctx.fillText(`🛡️ SOLAR ARMOR (${e.armorHitsLeft} cracks left)`, -96, -e.h - 40);
        ctx.fillStyle = '#ffd166';
        ctx.font = 'bold 10px Courier New';
        ctx.fillText('Arrows 🏹 or Specials ☀️ crack it — bat bounces off!', -150, -e.h - 26);
      }
      if (e.telegraphing) {
        ctx.fillStyle = Math.sin(time * 30) > 0 ? '#ef233c' : '#ffd166';
        ctx.font = 'bold 22px Courier New';
        ctx.fillText('!', -6, -e.h - 58);
        ctx.font = 'bold 11px Courier New';
        ctx.fillText('⚠️ INCOMING — JUMP, DASH [L/F] OR PARRY!', -130, -e.h - 76);
      }
    }

    ctx.restore();
  }

  drawProjectile(ctx, pr, time) {
    ctx.save();
    ctx.translate(Math.round(pr.x), Math.round(pr.y));

    if (pr.style === 'envelope') {
      ctx.rotate(Math.sin(time * 14 + pr.x * 0.05) * 0.25);
      // Crisp white airmail envelope with red/blue trim & gold wax seal
      this.px(ctx, -10, -7, 20, 14, '#1b1429');
      this.px(ctx, -9, -6, 18, 12, '#f8f9fa');
      this.px(ctx, -9, -6, 4, 2, '#ef233c');
      this.px(ctx, -3, -6, 4, 2, '#3a86ff');
      this.px(ctx, 3, -6, 4, 2, '#ef233c');
      ctx.strokeStyle = '#adb5bd';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-9, -4);
      ctx.lineTo(0, 1);
      ctx.lineTo(9, -4);
      ctx.stroke();
      this.px(ctx, -2, -1, 4, 4, '#e9c46a');
    } else if (pr.style === 'web') {
      ctx.rotate(time * 4);
      ctx.strokeStyle = '#e0aaff';
      ctx.lineWidth = 2;
      for (let a = 0; a < 4; a++) {
        const ang = (a * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * -9, Math.sin(ang) * -9);
        ctx.lineTo(Math.cos(ang) * 9, Math.sin(ang) * 9);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b565f7';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (pr.style === 'spore') {
      const pulse = Math.sin(time * 10 + pr.x * 0.1) * 1.5;
      ctx.fillStyle = 'rgba(181, 101, 247, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, 9 + pulse, 0, Math.PI * 2);
      ctx.fill();
      this.px(ctx, -4, -4, 8, 8, '#70e000');
      this.px(ctx, -2, -2, 4, 4, '#d8f3dc');
      this.px(ctx, Math.cos(time * 9) * 7 - 1, Math.sin(time * 9) * 7 - 1, 3, 3, '#e0aaff');
      this.px(ctx, -Math.cos(time * 9) * 7 - 1, -Math.sin(time * 9) * 7 - 1, 3, 3, '#a7f3d0');
    } else if (pr.style === 'acid') {
      ctx.fillStyle = 'rgba(112, 224, 0, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      this.px(ctx, -7, -6, 14, 12, '#004b23');
      this.px(ctx, -6, -5, 12, 10, '#38b000');
      this.px(ctx, -4, -4, 8, 6, '#9ef01a');
      this.px(ctx, -2, -3, 3, 3, '#ffffff');
      this.px(ctx, -Math.sign(pr.vx || 1) * 9, 2, 3, 3, '#70e000');
    } else if (pr.style === 'trash') {
      ctx.rotate(time * 10 * Math.sign(pr.vx || 1));
      // Spinning golden banana peel / fishbone pixel sprite
      this.px(ctx, -7, -2, 14, 5, '#b38736');
      this.px(ctx, -6, -5, 12, 4, '#ffd166');
      this.px(ctx, -8, 1, 5, 4, '#ffe599');
      this.px(ctx, 3, 1, 5, 4, '#ffe599');
      this.px(ctx, -1, -7, 3, 3, '#6b4f1d');
    } else if (pr.style === 'marshmallow') {
      ctx.rotate(time * 7 * Math.sign(pr.vx || 1));
      const c = pr.charmColor || '#ff758f';
      this.px(ctx, -7, -7, 14, 14, '#1b1429');
      if (pr.charmShape === 'heart') {
        this.px(ctx, -6, -5, 5, 5, c);
        this.px(ctx, 1, -5, 5, 5, c);
        this.px(ctx, -5, -2, 10, 5, c);
        this.px(ctx, -3, 3, 6, 3, c);
      } else if (pr.charmShape === 'moon') {
        this.px(ctx, -4, -6, 8, 12, c);
        this.px(ctx, 0, -4, 5, 8, '#1b1429');
      } else {
        this.px(ctx, -2, -6, 4, 12, c);
        this.px(ctx, -6, -2, 12, 4, c);
        this.px(ctx, -4, -4, 8, 8, c);
      }
      this.px(ctx, -3, -4, 2, 2, '#ffffff');
    } else {
      // Standard additive glowing bolts, arrows & boss energy blasts
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = pr.color || '#ffd166';
      ctx.fillRect(-pr.w * 0.5, -pr.h * 0.5, pr.w, pr.h);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillRect(-pr.w * 0.3, -pr.h * 0.25, pr.w * 0.6, pr.h * 0.5);
    }

    ctx.restore();
  }

  drawKoEffect(ctx, ko) {
    const meta = this.minorEnemyMeta[ko.type];
    if (!meta) return;
    const ratio = Math.max(0, Math.min(1, ko.life / (ko.maxLife || 0.42)));
    const scale = 0.45 + 0.55 * ratio;
    const faceRight = (ko.facing || -1) > 0;

    ctx.save();
    ctx.globalAlpha = ratio;
    ctx.translate(Math.round(ko.x), Math.round(ko.y - (ko.h || 40) * 0.5));
    ctx.rotate(ko.rot || 0);
    ctx.scale(scale, scale);
    ctx.filter = 'brightness(1.75)';
    const flipX = meta.faceLeftNatural ? faceRight : !faceRight;
    this.drawSpriteImg(ctx, meta.key, 0, Math.round(meta.h * 0.5), meta.h, flipX);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = ratio;
    for (let s = 0; s < 3; s++) {
      const ang = (ko.rot || 0) * 1.6 + (s * Math.PI * 2) / 3;
      const sx = ko.x + Math.cos(ang) * 24;
      const sy = ko.y - (ko.h || 40) * 0.5 + Math.sin(ang) * 16;
      this.px(ctx, sx - 2, sy - 2, 4, 4, s % 2 === 0 ? '#ffd166' : '#ffffff');
    }
    ctx.restore();
  }

  drawRaccoon(ctx, r, time) {
    ctx.save();
    ctx.translate(Math.round(r.x), Math.round(r.y));

    // 16-Bit Wooden Quarter-Pipe Skate Ramp + Pizza Signpost behind Shredder
    ctx.fillStyle = '#4a2c11';
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(94, 0);
    ctx.lineTo(94, -56);
    ctx.quadraticCurveTo(64, -8, 22, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d4a373';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.quadraticCurveTo(64, -8, 94, -56);
    ctx.stroke();
    // Steel coping rail at ramp lip & stacked warm pizza boxes
    this.px(ctx, 90, -59, 7, 5, '#b7ae9c');
    this.px(ctx, -46, -12, 24, 6, '#e6d7b9');
    this.px(ctx, -44, -18, 24, 6, '#f6eedb');
    this.px(ctx, -38, -22 - ((time * 14) % 8), 2, 3, 'rgba(246, 238, 219, 0.7)');
    this.px(ctx, -30, -24 - ((time * 16 + 4) % 8), 2, 3, 'rgba(246, 238, 219, 0.7)');

    const bob = Math.sin(time * 6) * 2.5;
    if (!this.drawSpriteImg(ctx, 'raccoon_idle', 0, 4 + bob, 78, false)) {
      this.px(ctx, -16, -42 + bob, 32, 36, '#6c757d');
    }
    this.drawWorldBadge(ctx, 0, -90 + bob, "[E] SHREDDER'S SHOP", '#e9c46a');
    ctx.restore();
  }

  // Authentic 16-Bit Pixel-Art Pickups (Golden Keys, Spinning Star-Gems & Pizza Slices)
  drawPickup(ctx, item, time) {
    const bob = Math.sin(time * 5.5 + item.x * 0.04) * 4;
    ctx.save();
    ctx.translate(Math.round(item.x), Math.round(item.y + bob));

    if (item.type === 'key') {
      // Unmissable Golden Light Pillar + Pulsing Halo + Orbiting Star Motes
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const beam = ctx.createLinearGradient(0, -240, 0, 16);
      beam.addColorStop(0, 'rgba(250, 224, 152, 0)');
      beam.addColorStop(1, 'rgba(250, 224, 152, 0.42)');
      ctx.fillStyle = beam;
      ctx.fillRect(-14, -240, 28, 256);

      const haloR = 32 + Math.sin(time * 7) * 5;
      const halo = ctx.createRadialGradient(0, -10, 2, 0, -10, haloR);
      halo.addColorStop(0, 'rgba(255, 246, 204, 0.9)');
      halo.addColorStop(1, 'rgba(233, 196, 106, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, -10, haloR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      for (let s = 0; s < 3; s++) {
        const ang = time * 3.4 + (s * Math.PI * 2) / 3;
        this.px(ctx, Math.cos(ang) * 18 - 1, -10 + Math.sin(ang) * 9, 3, 3, '#fff6cc');
      }

      // Crisp 16-Bit Ornate Golden Skeleton Key (standing upright, 34px tall)
      // Key bow (ring) + emerald center jewel
      this.px(ctx, -8, -28, 16, 12, '#b38736');
      this.px(ctx, -6, -26, 12, 8, '#fae098');
      this.px(ctx, -3, -24, 6, 4, '#2ec48f');
      // Beveled gold shaft + notched teeth
      this.px(ctx, -2, -16, 4, 18, '#e9c46a');
      this.px(ctx, -1, -16, 2, 18, '#fff6cc');
      this.px(ctx, 2, -6, 6, 3, '#e9c46a');
      this.px(ctx, 2, -1, 8, 3, '#fae098');

      // Sweeping white specular glint
      const glintY = -26 + Math.floor((time * 28) % 28);
      this.px(ctx, -2, glintY, 4, 2, '#ffffff');

      this.drawWorldBadge(ctx, 0, -40, 'GATE KEY', '#fae098');
    } else if (item.type === 'pizza') {
      // Piping Hot 16-Bit Pepperoni Slice + Steam
      this.px(ctx, -10, -14, 20, 4, '#d4a373');
      this.px(ctx, -8, -10, 16, 4, '#fae098');
      this.px(ctx, -6, -6, 12, 4, '#ffd166');
      this.px(ctx, -4, -2, 8, 4, '#ff9f1c');
      this.px(ctx, -2, 2, 4, 2, '#ff9f1c');
      this.px(ctx, -5, -8, 3, 3, '#e04664');
      this.px(ctx, 2, -6, 3, 3, '#e04664');
      this.px(ctx, -1, -1, 3, 2, '#e04664');
      this.px(ctx, -4, -18 - ((time * 16) % 7), 2, 3, 'rgba(246, 238, 219, 0.75)');
      this.px(ctx, 3, -19 - ((time * 18 + 3) % 7), 2, 3, 'rgba(246, 238, 219, 0.75)');
    } else {
      // Spinning Faceted Cyan Star-Gem
      const spinX = 0.55 + Math.abs(Math.cos(time * 3.8 + item.x * 0.05)) * 0.45;
      ctx.scale(spinX, 1);
      ctx.fillStyle = '#1b6fa0';
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(10, -2);
      ctx.lineTo(0, 11);
      ctx.lineTo(-10, -2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#58c4e8';
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(8, -2);
      ctx.lineTo(0, 8);
      ctx.lineTo(-8, -2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(-6, -2);
      ctx.lineTo(0, -2);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  drawSewerBackground(ctx, cameraX, width, height) {
    // Subterranean dark stone & green sludge atmosphere
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#0a1014');
    bgGrad.addColorStop(0.65, '#101d24');
    bgGrad.addColorStop(1, '#082520');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Arched brick tunnel vaulting
    ctx.fillStyle = '#18262f';
    const parallaxX = -(cameraX * 0.2) % 360;
    for (let x = parallaxX - 360; x < width + 360; x += 360) {
      // Large stone arch
      ctx.beginPath();
      ctx.arc(x + 180, 260, 160, Math.PI, 0, false);
      ctx.lineTo(x + 360, height);
      ctx.lineTo(x, height);
      ctx.closePath();
      ctx.fill();

      // Inner tunnel shadow
      ctx.fillStyle = '#0f171c';
      ctx.beginPath();
      ctx.arc(x + 180, 260, 120, Math.PI, 0, false);
      ctx.lineTo(x + 300, 540);
      ctx.lineTo(x + 60, 540);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#18262f';

      // Brick mortar lines
      ctx.strokeStyle = '#223844';
      ctx.lineWidth = 2;
      for (let y = 140; y < 500; y += 45) {
        ctx.beginPath();
        ctx.moveTo(x + 60, y);
        ctx.lineTo(x + 300, y);
        ctx.stroke();
      }

      // Rusted Drainage Pipes protruding
      this.px(ctx, x + 80, 280, 36, 60, '#4a2810');
      this.px(ctx, x + 76, 335, 44, 12, '#6f4e37'); // pipe flange
      // Slime drip from pipe
      ctx.fillStyle = '#06d6a0';
      ctx.fillRect(x + 94, 347, 8, 40);
      ctx.beginPath();
      ctx.arc(x + 98, 387, 6, 0, Math.PI * 2);
      ctx.fill();

      // Hanging rusted chain
      ctx.strokeStyle = '#343a40';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 260, 180);
      ctx.lineTo(x + 260, 320);
      ctx.stroke();

      // Iron drainage wall grate
      this.px(ctx, x + 155, 360, 50, 60, '#10171d');
      for (let gx = x + 160; gx <= x + 200; gx += 8) {
        this.px(ctx, gx, 360, 3, 60, '#2b3a42');
      }
    }

    // Glowing Toxic Sludge Canal at bottom
    const canalGrad = ctx.createLinearGradient(0, 540, 0, height);
    canalGrad.addColorStop(0, 'rgba(6, 214, 160, 0.7)');
    canalGrad.addColorStop(0.3, 'rgba(56, 176, 0, 0.85)');
    canalGrad.addColorStop(1, '#0b3b24');
    ctx.fillStyle = canalGrad;
    ctx.fillRect(0, 540, width, height - 540);

    // Chemical bubbles in sludge
    ctx.fillStyle = '#ccff33';
    for (let i = 0; i < 6; i++) {
      const bx = ((i * 240 - cameraX * 0.4) % width + width) % width;
      const by = 555 + (i * 17) % 80;
      ctx.beginPath();
      ctx.arc(bx, by, 4 + (i % 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawTrainBackground(ctx, cameraX, time, width, height, windActive = false) {
    // Layer 1: Deep Indigo -> Royal Violet -> Twilight Magenta Sunset Sky + Eclipse Moon
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#0c0d24');
    sky.addColorStop(0.42, '#281748');
    sky.addColorStop(0.72, '#69245d');
    sky.addColorStop(1, '#101222');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Twinkling stars
    for (let i = 0; i < 34; i++) {
      const sx = ((i * 197 + 43) % width);
      const sy = ((i * 89 + 19) % 240);
      const tw = 0.45 + 0.55 * Math.sin(time * 3.5 + i);
      ctx.fillStyle = `rgba(255, 243, 198, ${tw.toFixed(2)})`;
      ctx.fillRect(sx, sy, i % 4 === 0 ? 3 : 2, i % 4 === 0 ? 3 : 2);
    }

    // Glowing golden-rimmed crescent eclipse moon in upper right sky
    const moonX = width * 0.78 - (cameraX * 0.02) % 80;
    const moonY = 112;
    const halo = ctx.createRadialGradient(moonX, moonY, 18, moonX, moonY, 105);
    halo.addColorStop(0, 'rgba(255, 209, 102, 0.55)');
    halo.addColorStop(0.55, 'rgba(181, 101, 247, 0.18)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 105, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fae098';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1134';
    ctx.beginPath();
    ctx.arc(moonX - 10, moonY - 4, 30, 0, Math.PI * 2);
    ctx.fill();

    // Layer 2 (Slow ~45 px/s scroll): Windswept twilight clouds + distant hills & town lights
    const slowShift = (cameraX * 0.08 + time * 45) % 480;
    for (let x = -slowShift - 480; x < width + 480; x += 480) {
      // Streaking violet & amber cloud shelves
      this.px(ctx, x + 30, 155, 190, 10, '#4d2369');
      this.px(ctx, x + 70, 165, 130, 6, '#9c427a');
      this.px(ctx, x + 280, 118, 160, 8, '#3a1d5a');
      this.px(ctx, x + 300, 126, 110, 4, '#d97b6c');

      // Distant hills silhouette
      ctx.fillStyle = '#1d1433';
      ctx.beginPath();
      ctx.moveTo(x, 420);
      ctx.quadraticCurveTo(x + 120, 325, x + 240, 380);
      ctx.quadraticCurveTo(x + 360, 315, x + 480, 420);
      ctx.lineTo(x + 480, height);
      ctx.lineTo(x, height);
      ctx.closePath();
      ctx.fill();

      // Faraway twinkling amber neighborhood & station lights
      for (let lx = 24; lx < 460; lx += 36) {
        const ly = 392 + ((lx * 7) % 24);
        this.px(ctx, x + lx, ly, 4, 4, (lx / 36) % 3 === 0 ? '#ffd166' : '#ff9f1c');
      }
    }

    // Layer 3 (Mid ~150 px/s scroll): Steel railway trestle arches & pine silhouettes
    const midShift = (cameraX * 0.22 + time * 150) % 320;
    for (let x = -midShift - 320; x < width + 320; x += 320) {
      // Distant pine silhouettes
      ctx.fillStyle = '#120f24';
      for (let tx = 20; tx < 300; tx += 70) {
        ctx.beginPath();
        ctx.moveTo(x + tx, 450);
        ctx.lineTo(x + tx + 22, 355 - (tx % 28));
        ctx.lineTo(x + tx + 44, 450);
        ctx.closePath();
        ctx.fill();
      }
      // Steel trestle viaduct arch & deck
      this.px(ctx, x, 418, 320, 10, '#22223b');
      this.px(ctx, x + 12, 428, 20, 62, '#1a1a2e');
      this.px(ctx, x + 288, 428, 20, 62, '#1a1a2e');
      ctx.strokeStyle = '#2d314d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x + 160, 488, 128, Math.PI, 0, false);
      ctx.stroke();
    }

    // Dark shadowy bottom floor band for crisp foreground train-car & hero contrast
    const floorGrad = ctx.createLinearGradient(0, 455, 0, height);
    floorGrad.addColorStop(0, 'rgba(13, 14, 28, 0.86)');
    floorGrad.addColorStop(1, '#080912');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 455, width, height - 455);

    // Layer 4 (Fast 340 px/s or 480 px/s during windActive): Overhead catenary poles, sagging wires & signal lamps
    const speed = windActive ? 480 : 340;
    const poleGap = 360;
    const fastShift = (cameraX * 0.45 + time * speed) % poleGap;
    for (let x = -fastShift - poleGap; x < width + poleGap; x += poleGap) {
      const pxPos = Math.round(x);
      // Tall steel utility gantry pole behind track
      this.px(ctx, pxPos, 95, 8, height - 95, '#191d32');
      this.px(ctx, pxPos + 2, 95, 3, height - 95, '#2b3252');
      this.px(ctx, pxPos - 18, 128, 44, 6, '#2b3252');

      // Railway signal post light
      this.px(ctx, pxPos + 20, 118, 10, 18, '#101321');
      const lamp = Math.floor(time * 2 + pxPos * 0.01) % 3 === 0 ? '#ef233c' : '#ffd166';
      this.px(ctx, pxPos + 22, 121, 6, 5, lamp);
      this.px(ctx, pxPos + 22, 128, 6, 5, '#06d6a0');

      // Sagging catenary power cables spanning to next pole
      ctx.strokeStyle = 'rgba(141, 153, 174, 0.36)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pxPos - 14, 131);
      ctx.quadraticCurveTo(pxPos + poleGap * 0.5, 162, pxPos + poleGap - 14, 131);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pxPos + 18, 131);
      ctx.quadraticCurveTo(pxPos + poleGap * 0.5, 154, pxPos + poleGap + 18, 131);
      ctx.stroke();
    }
  }

  drawFinaleMural(ctx, cameraX, width, height) {
    // 16-Bit Hand-Crafted Sacred Juniper & Twins Stained Glass Fresco
    const muralX = -(cameraX * 0.1) % (width + 600);
    ctx.save();
    // Ancient stone temple wall
    ctx.fillStyle = '#140f26';
    ctx.fillRect(0, 0, width, height);

    // Grand stone arches
    ctx.fillStyle = '#22193e';
    for (let x = -200; x < width + 400; x += 440) {
      const ax = x + muralX;
      ctx.beginPath();
      ctx.arc(ax + 220, 240, 180, Math.PI, 0, false);
      ctx.lineTo(ax + 400, height);
      ctx.lineTo(ax + 40, height);
      ctx.closePath();
      ctx.fill();
    }

    // Center Rose Window & Sacred Juniper Tree Stained Glass
    const cx = width * 0.5;
    const cy = 250;
    // Outer Rose Window Frame
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 170, 0, Math.PI * 2);
    ctx.stroke();

    // Stained glass luminous glow
    const roseGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 170);
    roseGrad.addColorStop(0, 'rgba(255, 209, 102, 0.6)');
    roseGrad.addColorStop(0.4, 'rgba(181, 101, 247, 0.4)');
    roseGrad.addColorStop(0.8, 'rgba(6, 214, 160, 0.25)');
    roseGrad.addColorStop(1, 'rgba(20, 15, 38, 0.1)');
    ctx.fillStyle = roseGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 168, 0, Math.PI * 2);
    ctx.fill();

    // Sacred Juniper Tree Trunk & Celestial Branches in Mural
    ctx.strokeStyle = '#4a2810';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 160);
    ctx.lineTo(cx, cy);
    ctx.stroke();

    // Golden & Emerald Leaves Mosaic
    ctx.fillStyle = '#ffd166';
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
      const lx = cx + Math.cos(a) * 90;
      const ly = cy + Math.sin(a) * 70 - 20;
      ctx.beginPath();
      ctx.arc(lx, ly, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#06d6a0';
    for (let a = Math.PI / 12; a < Math.PI * 2; a += Math.PI / 6) {
      const lx = cx + Math.cos(a) * 125;
      const ly = cy + Math.sin(a) * 95 - 20;
      ctx.beginPath();
      ctx.arc(lx, ly, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    // Left Twin Silhouette: Melith with Bow (Gold)
    ctx.fillStyle = 'rgba(255, 209, 102, 0.85)';
    this.px(ctx, cx - 110, cy + 20, 20, 70, '#ffd166');
    this.px(ctx, cx - 105, cy - 8, 16, 26, '#ffd166'); // head
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx - 120, cy + 30, 26, Math.PI * 0.5, Math.PI * 1.5, false); // bow arc
    ctx.stroke();

    // Right Twin Silhouette: Dawn with Sun-Bat (Amethyst)
    ctx.fillStyle = 'rgba(181, 101, 247, 0.85)';
    this.px(ctx, cx + 90, cy + 20, 20, 70, '#b565f7');
    this.px(ctx, cx + 92, cy - 8, 16, 26, '#b565f7'); // head
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx + 105, cy + 50);
    ctx.lineTo(cx + 135, cy + 10); // Sun-Bat raised
    ctx.stroke();

    // Starlight runes along lower border
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 12px Courier New';
    ctx.fillText('✨ SACRED JUNIPER TREE • THE ETERNAL EMBER • TWO WORLDS AS ONE ✨', cx - 290, 480);
    ctx.restore();
  }

  // Crisp 16-Bit Pixel-Art UI Icons for HUD, Tabs, Shrines & Command Buttons
  getUiIconSvg(name, size = 16) {
    const body = {
      sun: `<rect x="6" y="4" width="4" height="8" fill="#fae098"/><rect x="4" y="6" width="8" height="4" fill="#fae098"/><rect x="5" y="5" width="6" height="6" fill="#ff9f1c"/><rect x="6" y="6" width="4" height="4" fill="#fff6cc"/><rect x="7" y="1" width="2" height="2" fill="#e9c46a"/><rect x="7" y="13" width="2" height="2" fill="#e9c46a"/><rect x="1" y="7" width="2" height="2" fill="#e9c46a"/><rect x="13" y="7" width="2" height="2" fill="#e9c46a"/><rect x="3" y="3" width="2" height="2" fill="#b38736"/><rect x="11" y="3" width="2" height="2" fill="#b38736"/><rect x="3" y="11" width="2" height="2" fill="#b38736"/><rect x="11" y="11" width="2" height="2" fill="#b38736"/>`,
      ember: `<rect x="7" y="2" width="2" height="2" fill="#fae098"/><rect x="6" y="4" width="4" height="2" fill="#ff9f1c"/><rect x="4" y="6" width="8" height="5" fill="#e04664"/><rect x="5" y="11" width="6" height="3" fill="#b82946"/><rect x="6" y="7" width="4" height="4" fill="#fae098"/><rect x="7" y="8" width="2" height="2" fill="#ffffff"/>`,
      heart: `<rect x="3" y="4" width="4" height="2" fill="#e04664"/><rect x="9" y="4" width="4" height="2" fill="#e04664"/><rect x="2" y="6" width="12" height="3" fill="#e04664"/><rect x="3" y="9" width="10" height="2" fill="#b82946"/><rect x="5" y="11" width="6" height="2" fill="#b82946"/><rect x="7" y="13" width="2" height="1" fill="#8c1c34"/><rect x="4" y="5" width="2" height="2" fill="#ffb3c1"/>`,
      gem: `<rect x="5" y="2" width="6" height="2" fill="#9ef0ff"/><rect x="3" y="4" width="10" height="3" fill="#58c4e8"/><rect x="4" y="7" width="8" height="3" fill="#2a9dc8"/><rect x="6" y="10" width="4" height="3" fill="#1b6fa0"/><rect x="7" y="13" width="2" height="1" fill="#134e73"/><rect x="5" y="4" width="3" height="2" fill="#ffffff"/>`,
      key: `<rect x="3" y="5" width="5" height="5" fill="#fae098"/><rect x="4" y="6" width="3" height="3" fill="#101321"/><rect x="8" y="7" width="6" height="2" fill="#e9c46a"/><rect x="11" y="9" width="2" height="2" fill="#b38736"/><rect x="13" y="9" width="2" height="3" fill="#b38736"/>`,
      bunny: `<rect x="4" y="2" width="2" height="5" fill="#f6eedb"/><rect x="10" y="2" width="2" height="5" fill="#f6eedb"/><rect x="5" y="3" width="1" height="3" fill="#e9c46a"/><rect x="10" y="3" width="1" height="3" fill="#e9c46a"/><rect x="3" y="7" width="10" height="6" fill="#f6eedb"/><rect x="4" y="13" width="8" height="1" fill="#b7ae9c"/><rect x="5" y="9" width="2" height="2" fill="#2ec48f"/><rect x="9" y="9" width="2" height="2" fill="#2ec48f"/><rect x="7" y="11" width="2" height="1" fill="#ff9f1c"/>`,
      bow: `<rect x="9" y="2" width="2" height="2" fill="#b38736"/><rect x="11" y="4" width="2" height="8" fill="#e9c46a"/><rect x="9" y="12" width="2" height="2" fill="#b38736"/><rect x="8" y="4" width="1" height="8" fill="#f6eedb"/><rect x="2" y="7" width="10" height="2" fill="#2ec48f"/><rect x="11" y="6" width="3" height="4" fill="#fae098"/>`,
      bat: `<rect x="2" y="12" width="3" height="2" fill="#b38736"/><rect x="4" y="10" width="3" height="2" fill="#8c6239"/><rect x="6" y="7" width="4" height="4" fill="#e9c46a"/><rect x="9" y="4" width="4" height="4" fill="#fae098"/><rect x="11" y="2" width="3" height="3" fill="#ffffff"/>`,
      swap: `<rect x="3" y="4" width="8" height="2" fill="#2ec48f"/><rect x="9" y="2" width="2" height="6" fill="#2ec48f"/><rect x="11" y="4" width="2" height="2" fill="#fae098"/><rect x="5" y="10" width="8" height="2" fill="#9e6df2"/><rect x="5" y="8" width="2" height="6" fill="#9e6df2"/><rect x="3" y="10" width="2" height="2" fill="#fae098"/>`,
      sword: `<rect x="11" y="2" width="3" height="3" fill="#fae098"/><rect x="9" y="4" width="3" height="3" fill="#e6ecf5"/><rect x="7" y="6" width="3" height="3" fill="#c2cde0"/><rect x="5" y="8" width="3" height="3" fill="#8b9bb4"/><rect x="3" y="8" width="2" height="4" fill="#b38736"/><rect x="4" y="11" width="4" height="2" fill="#b38736"/><rect x="2" y="12" width="2" height="2" fill="#e9c46a"/>`,
      map: `<rect x="2" y="3" width="4" height="10" fill="#f6eedb"/><rect x="6" y="4" width="4" height="10" fill="#dfd2b5"/><rect x="10" y="3" width="4" height="10" fill="#f6eedb"/><rect x="4" y="6" width="2" height="2" fill="#2ec48f"/><rect x="8" y="8" width="2" height="2" fill="#e04664"/><rect x="11" y="5" width="2" height="2" fill="#e9c46a"/>`,
      book: `<rect x="2" y="3" width="12" height="10" fill="#9e6df2"/><rect x="3" y="4" width="10" height="8" fill="#f6eedb"/><rect x="7" y="4" width="2" height="8" fill="#b38736"/><rect x="4" y="6" width="2" height="1" fill="#5e4319"/><rect x="4" y="8" width="2" height="1" fill="#5e4319"/><rect x="10" y="6" width="2" height="1" fill="#5e4319"/><rect x="10" y="8" width="2" height="1" fill="#5e4319"/>`,
      gamepad: `<rect x="2" y="5" width="12" height="6" fill="#5b6687"/><rect x="3" y="4" width="10" height="8" fill="#202740"/><rect x="4" y="7" width="3" height="2" fill="#f6eedb"/><rect x="5" y="6" width="1" height="4" fill="#f6eedb"/><rect x="10" y="6" width="2" height="2" fill="#e9c46a"/><rect x="11" y="8" width="2" height="2" fill="#e04664"/>`,
      sound: `<rect x="2" y="6" width="3" height="4" fill="#f6eedb"/><rect x="5" y="4" width="3" height="8" fill="#e9c46a"/><rect x="10" y="5" width="2" height="6" fill="#2ec48f"/><rect x="13" y="4" width="2" height="8" fill="#2ec48f"/>`,
      mute: `<rect x="2" y="6" width="3" height="4" fill="#b7ae9c"/><rect x="5" y="4" width="3" height="8" fill="#8b9bb4"/><rect x="10" y="6" width="2" height="1" fill="#e04664"/><rect x="12" y="7" width="1" height="2" fill="#e04664"/><rect x="10" y="9" width="2" height="1" fill="#e04664"/><rect x="13" y="6" width="2" height="1" fill="#e04664"/><rect x="13" y="9" width="2" height="1" fill="#e04664"/>`,
      crt: `<rect x="2" y="3" width="12" height="9" fill="#b38736"/><rect x="3" y="4" width="10" height="7" fill="#101321"/><rect x="4" y="5" width="8" height="1" fill="#58c4e8"/><rect x="4" y="7" width="8" height="1" fill="#9e6df2"/><rect x="5" y="12" width="6" height="2" fill="#5e4319"/>`,
      crown: `<rect x="2" y="10" width="12" height="3" fill="#e9c46a"/><rect x="2" y="6" width="2" height="4" fill="#fae098"/><rect x="7" y="4" width="2" height="6" fill="#fae098"/><rect x="12" y="6" width="2" height="4" fill="#fae098"/><rect x="4" y="11" width="2" height="1" fill="#2ec48f"/><rect x="7" y="11" width="2" height="1" fill="#e04664"/><rect x="10" y="11" width="2" height="1" fill="#58c4e8"/>`,
      lock: `<rect x="5" y="3" width="6" height="4" fill="#b7ae9c"/><rect x="6" y="4" width="4" height="3" fill="#101321"/><rect x="4" y="7" width="8" height="6" fill="#b38736"/><rect x="5" y="8" width="6" height="4" fill="#e9c46a"/><rect x="7" y="9" width="2" height="2" fill="#101321"/>`,
      trophy: `<rect x="4" y="3" width="8" height="5" fill="#fae098"/><rect x="2" y="4" width="2" height="3" fill="#b38736"/><rect x="12" y="4" width="2" height="3" fill="#b38736"/><rect x="5" y="8" width="6" height="2" fill="#e9c46a"/><rect x="7" y="10" width="2" height="2" fill="#b38736"/><rect x="5" y="12" width="6" height="2" fill="#e9c46a"/>`,
      shrine: `<rect x="4" y="12" width="8" height="2" fill="#8b9bb4"/><rect x="6" y="5" width="4" height="7" fill="#5b6687"/><rect x="7" y="2" width="2" height="3" fill="#fae098"/><rect x="6" y="6" width="4" height="3" fill="#2ec48f"/><rect x="7" y="7" width="2" height="1" fill="#ffffff"/>`,
      play: `<rect x="4" y="3" width="2" height="10" fill="#fae098"/><rect x="6" y="4" width="2" height="8" fill="#fae098"/><rect x="8" y="5" width="2" height="6" fill="#e9c46a"/><rect x="10" y="6" width="2" height="4" fill="#e9c46a"/><rect x="12" y="7" width="1" height="2" fill="#ffffff"/>`,
      pause: `<rect x="4" y="3" width="3" height="10" fill="#e9c46a"/><rect x="9" y="3" width="3" height="10" fill="#e9c46a"/><rect x="5" y="4" width="1" height="8" fill="#fae098"/><rect x="10" y="4" width="1" height="8" fill="#fae098"/>`,
      pizza: `<path d="M2 2h12v2H2z" fill="#d4a373"/><path d="M3 4h10v2H3zM4 6h8v2H4zM5 8h6v2H5zM6 10h4v2H6zM7 12h2v2H7z" fill="#ffd166"/><rect x="5" y="4" width="2" height="2" fill="#d90429"/><rect x="9" y="5" width="2" height="2" fill="#d90429"/><rect x="6" y="8" width="2" height="2" fill="#d90429"/>`,
      chevron: `<rect x="4" y="4" width="8" height="2" fill="#fae098"/><rect x="5" y="6" width="6" height="2" fill="#e9c46a"/><rect x="6" y="8" width="4" height="2" fill="#e9c46a"/><rect x="7" y="10" width="2" height="2" fill="#b38736"/>`
    };
    const inner = body[name] || body.sun;
    return `<svg viewBox="0 0 16 16" width="${size}" height="${size}" class="px-svg-icon" shape-rendering="crispEdges" aria-hidden="true">${inner}</svg>`;
  }

  // Bespoke 16-Bit Pixel-Art Animated Preview Renderer for All 12 Special Skills
  drawSkillPreview(ctx, skillId, time, w, h) {
    ctx.save();
    ctx.clearRect(0, 0, w, h);

    const isKidSkill = [
      'trashcan_rocket',
      'recess_rumble',
      'static_skateboard',
      'cardboard_shield',
      'glitter_bomb',
      'big_league_hr'
    ].includes(skillId);

    // 1. Midnight-Slate Shrine Arena Backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    if (isKidSkill) {
      bg.addColorStop(0, '#0f0e1f');
      bg.addColorStop(1, '#1d1636');
    } else {
      bg.addColorStop(0, '#0a141c');
      bg.addColorStop(1, '#152530');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle temple pillars & glowing light shaft
    ctx.fillStyle = isKidSkill ? 'rgba(158, 109, 242, 0.08)' : 'rgba(46, 196, 143, 0.08)';
    ctx.fillRect(14, 0, 18, h - 22);
    ctx.fillRect(w - 34, 0, 18, h - 22);
    const beamGrad = ctx.createLinearGradient(0, 0, 0, h - 22);
    beamGrad.addColorStop(0, isKidSkill ? 'rgba(158, 109, 242, 0.16)' : 'rgba(250, 224, 152, 0.16)');
    beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(w * 0.25, 0);
    ctx.lineTo(w * 0.78, 0);
    ctx.lineTo(w * 0.9, h - 22);
    ctx.lineTo(w * 0.12, h - 22);
    ctx.closePath();
    ctx.fill();

    // Floating ember/sun motes
    for (let i = 0; i < 8; i++) {
      const mx = ((i * 37 + Math.floor(time * 16)) % (w - 16)) + 8;
      const my = ((i * 23 + Math.floor(Math.sin(time * 2 + i) * 6)) % (h - 36)) + 10;
      this.px(ctx, mx, my, 2, 2, i % 2 === 0 ? 'rgba(250, 224, 152, 0.45)' : 'rgba(158, 109, 242, 0.4)');
    }

    // Carved 16-bit stone floor
    const groundY = h - 22;
    this.px(ctx, 0, groundY, w, 22, '#131624');
    this.px(ctx, 0, groundY, w, 2, '#b38736');
    for (let gx = 0; gx < w; gx += 28) {
      this.px(ctx, gx, groundY + 4, 24, 6, '#1c2238');
      this.px(ctx, gx + 12, groundY + 12, 24, 6, '#181c2e');
    }

    const phase = (time % 2.4) / 2.4;
    let heroX = Math.round(w * 0.24);
    let heroY = groundY;
    let heroKey = isKidSkill ? 'dawn_idle' : 'melith_idle';
    let heroFlip = false;
    const dummyX = Math.round(w * 0.75);
    const dummyState = {
      hitFlash: false,
      shakeX: 0,
      stunned: false,
      chained: false,
      burning: false,
      marked: false,
      confused: false,
      launchX: 0,
      launchY: 0,
      broken: false
    };

    const drawTrainingDummy = () => {
      const dx = dummyX + dummyState.shakeX + dummyState.launchX;
      const dy = groundY + dummyState.launchY;
      ctx.save();
      if (dummyState.launchX > 0) {
        ctx.translate(dx, dy - 26);
        ctx.rotate(dummyState.launchX * 0.03);
        ctx.translate(-dx, -(dy - 26));
      }
      // Shadow if still on floor
      if (dummyState.launchY === 0) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.ellipse(dx, groundY + 2, 16, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (dummyState.broken) {
        // Splinters for broken crate/dummy
        this.px(ctx, dx - 12, groundY - 8, 8, 5, '#8d5524');
        this.px(ctx, dx + 4, groundY - 6, 10, 4, '#b38736');
      } else {
        // Post
        this.px(ctx, dx - 3, dy - 44, 6, 44, '#6b4226');
        this.px(ctx, dx - 12, dy - 30, 24, 5, '#8d5524');
        // Burlap torso + red target ring
        const tint = dummyState.hitFlash ? '#ffffff' : dummyState.marked ? '#ffccd5' : '#c9a66b';
        this.px(ctx, dx - 9, dy - 36, 18, 22, tint);
        this.px(ctx, dx - 5, dy - 30, 10, 10, dummyState.hitFlash ? '#ffd166' : '#e04664');
        this.px(ctx, dx - 2, dy - 27, 4, 4, '#f6eedb');
        // Head + Goblin straw cap
        this.px(ctx, dx - 7, dy - 50, 14, 13, tint);
        this.px(ctx, dx - 9, dy - 53, 18, 5, '#2ec48f');
        // Stitched X eyes
        this.px(ctx, dx - 4, dy - 45, 2, 2, '#101321');
        this.px(ctx, dx + 2, dy - 45, 2, 2, '#101321');
      }
      ctx.restore();

      // Status overlays on dummy
      if (dummyState.chained) {
        ctx.strokeStyle = '#fae098';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(dx - 16, dy - 48);
        ctx.lineTo(dx + 16, dy - 6);
        ctx.moveTo(dx + 16, dy - 48);
        ctx.lineTo(dx - 16, dy - 6);
        ctx.stroke();
        this.px(ctx, dx - 4, dy - 31, 8, 8, '#ff9f1c');
      }
      if (dummyState.burning) {
        for (let f = 0; f < 4; f++) {
          const fx = dx - 9 + f * 5 + Math.sin(time * 18 + f) * 2;
          const fy = dy - 56 - ((time * 28 + f * 7) % 14);
          this.px(ctx, fx, fy, 4, 6, f % 2 === 0 ? '#ff5400' : '#fae098');
        }
      }
      if (dummyState.stunned) {
        for (let s = 0; s < 3; s++) {
          const a = time * 6 + (s * Math.PI * 2) / 3;
          this.px(ctx, dx + Math.cos(a) * 14 - 2, dy - 60 + Math.sin(a) * 4, 4, 4, '#fae098');
        }
      }
      if (dummyState.marked) {
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(dx, dy - 30, 18 + Math.sin(time * 8) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (dummyState.confused) {
        ctx.fillStyle = '#e0aaff';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('?', dx - 12, dy - 56 - Math.abs(Math.sin(time * 5)) * 5);
        ctx.fillText('?', dx + 6, dy - 60 - Math.abs(Math.cos(time * 5)) * 5);
      }
    };

    const drawHero = () => {
      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
      ctx.beginPath();
      ctx.ellipse(heroX, groundY + 2, 18, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      const ok = this.drawSpriteImg(ctx, heroKey, heroX, heroY + 2, 72, heroFlip);
      if (!ok) {
        this.px(ctx, heroX - 10, heroY - 46, 20, 44, isKidSkill ? '#8a5cf5' : '#2ec48f');
        this.px(ctx, heroX - 7, heroY - 58, 14, 12, '#fae098');
      }
    };

    // 2. Choreograph each of the 12 skills cleanly
    if (skillId === 'nova_rain') {
      heroKey = phase < 0.45 ? 'melith_bow' : 'melith_idle';
      if (phase < 0.35) {
        ctx.strokeStyle = '#9e6df2';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(heroX, groundY, 26, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawHero();
      if (phase >= 0.24 && phase < 0.85) {
        const tDrop = (phase - 0.24) / 0.61;
        for (let i = 0; i < 9; i++) {
          const sx = w * 0.46 + i * 16;
          const localT = (tDrop * 1.4 - (i % 3) * 0.14);
          if (localT > 0 && localT < 1) {
            const sy = 10 + localT * (groundY - 14);
            this.px(ctx, sx, sy, 3, 14, '#e0aaff');
            this.px(ctx, sx, sy + 10, 3, 4, '#fae098');
          }
        }
        if (phase > 0.45) {
          dummyState.hitFlash = Math.floor(phase * 20) % 2 === 0;
          dummyState.shakeX = Math.sin(time * 55) * 3;
        }
      }
      drawTrainingDummy();
    } else if (skillId === 'helios_snare') {
      heroKey = phase < 0.4 ? 'melith_bow' : 'melith_idle';
      drawHero();
      if (phase >= 0.22 && phase < 0.52) {
        const boltX = heroX + 24 + ((phase - 0.22) / 0.3) * (dummyX - heroX - 24);
        this.px(ctx, boltX, groundY - 34, 16, 4, '#fae098');
      }
      if (phase >= 0.42 && phase < 0.92) {
        dummyState.chained = true;
        dummyState.hitFlash = phase < 0.54;
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(dummyX, groundY, 24, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawTrainingDummy();
    } else if (skillId === 'solar_flare') {
      heroKey = phase < 0.55 ? 'melith_bow' : 'melith_idle';
      if (phase > 0.18 && phase < 0.45) heroY = groundY - 8;
      drawHero();
      if (phase >= 0.3 && phase < 0.72) {
        const rad = ((phase - 0.3) / 0.42) * 165;
        ctx.strokeStyle = '#fae098';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(heroX + 8, groundY - 34, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 209, 102, 0.14)';
        ctx.fill();
      }
      if (phase >= 0.45 && phase < 0.92) {
        dummyState.burning = true;
        dummyState.stunned = true;
        dummyState.hitFlash = phase < 0.55;
      }
      drawTrainingDummy();
    } else if (skillId === 'prism_mirror') {
      heroKey = phase >= 0.35 && phase < 0.72 ? 'melith_bow' : 'melith_idle';
      drawHero();
      drawTrainingDummy();
      const wallX = Math.round(w * 0.48);
      if (phase >= 0.12 && phase < 0.9) {
        // Crystalline Prism Mirror Barrier
        ctx.fillStyle = 'rgba(88, 196, 232, 0.38)';
        ctx.fillRect(wallX - 4, groundY - 68, 8, 68);
        this.px(ctx, wallX - 4, groundY - 68, 2, 68, '#fae098');
        this.px(ctx, wallX + 2, groundY - 68, 2, 68, '#ffffff');
      }
      // Incoming enemy bolt blocked by barrier
      if (phase >= 0.16 && phase < 0.42) {
        const ex = dummyX - 18 - ((phase - 0.16) / 0.26) * (dummyX - 18 - wallX);
        this.px(ctx, ex, groundY - 34, 8, 8, '#e04664');
      } else if (phase >= 0.42 && phase < 0.54) {
        this.px(ctx, wallX + 4, groundY - 38, 6, 6, '#ffffff');
      }
      // Melith arrow splits into 3 gold arrows through the mirror!
      if (phase >= 0.38 && phase < 0.56) {
        const ax = heroX + 22 + ((phase - 0.38) / 0.18) * (wallX - heroX - 22);
        this.px(ctx, ax, groundY - 36, 16, 4, '#2ec48f');
      } else if (phase >= 0.56 && phase < 0.82) {
        const tSplit = (phase - 0.56) / 0.26;
        const ax = wallX + tSplit * (dummyX - wallX);
        [-12, 0, 12].forEach((yOff) => {
          this.px(ctx, ax, groundY - 36 + yOff * tSplit, 16, 4, '#fae098');
        });
        if (phase > 0.7) {
          dummyState.hitFlash = true;
          dummyState.shakeX = 3;
        }
      }
    } else if (skillId === 'sun_mark') {
      heroKey = phase >= 0.32 && phase < 0.66 ? 'melith_bow' : 'melith_idle';
      drawHero();
      if (phase >= 0.16 && phase < 0.9) dummyState.marked = true;
      if (phase >= 0.4 && phase < 0.62) {
        const ax = heroX + 20 + ((phase - 0.4) / 0.22) * (dummyX - heroX - 20);
        this.px(ctx, ax, groundY - 34, 18, 4, '#fae098');
      }
      if (phase >= 0.62 && phase < 0.88) {
        dummyState.hitFlash = phase < 0.72;
        dummyState.shakeX = Math.sin(time * 50) * 3;
        ctx.fillStyle = '#fae098';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('+45% CRIT!', dummyX - 30, groundY - 62);
      }
      drawTrainingDummy();
    } else if (skillId === 'dawns_embrace') {
      heroKey = phase >= 0.45 && phase < 0.85 ? 'melith_run' : 'melith_bow';
      if (phase >= 0.45 && phase < 0.85) {
        heroX = Math.round(w * 0.24 + ((phase - 0.45) / 0.4) * 56);
      }
      if (phase >= 0.2 && phase < 0.75) {
        // Warm sun-pillar aura + floating green +HP pixels
        ctx.fillStyle = 'rgba(46, 196, 143, 0.22)';
        ctx.fillRect(heroX - 22, 12, 44, groundY - 12);
        this.px(ctx, heroX - 18, groundY - 58 - ((phase * 40) % 16), 8, 2, '#06d6a0');
        this.px(ctx, heroX - 15, groundY - 61 - ((phase * 40) % 16), 2, 8, '#06d6a0');
        this.px(ctx, heroX + 12, groundY - 50 - ((phase * 45) % 18), 8, 2, '#fae098');
        this.px(ctx, heroX + 15, groundY - 53 - ((phase * 45) % 18), 2, 8, '#fae098');
      }
      if (phase >= 0.45 && phase < 0.85) {
        for (let s = 0; s < 3; s++) {
          this.px(ctx, heroX - 38 - s * 10, groundY - 46 + s * 14, 18, 2, '#fae098');
        }
      }
      drawHero();
      drawTrainingDummy();
    } else if (skillId === 'trashcan_rocket') {
      heroKey = phase >= 0.22 && phase < 0.76 ? 'dawn_slam' : 'dawn_idle';
      if (phase >= 0.22 && phase < 0.76) {
        const tFly = (phase - 0.22) / 0.54;
        heroX = Math.round(w * 0.2 + tFly * (w * 0.64));
        heroY = groundY - 10;
        // Rocket trashcan + exhaust flame
        this.px(ctx, heroX - 18, heroY - 18, 30, 18, '#6c757d');
        this.px(ctx, heroX - 28, heroY - 14, 10, 10, Math.floor(time * 24) % 2 ? '#ff5400' : '#fae098');
      }
      if (phase >= 0.56) {
        dummyState.broken = true;
      }
      drawTrainingDummy();
      drawHero();
    } else if (skillId === 'recess_rumble') {
      heroKey = phase < 0.35 ? 'dawn_swing1' : 'dawn_idle';
      drawHero();
      drawTrainingDummy();
      if (phase >= 0.22 && phase < 0.88) {
        for (let b = 0; b < 4; b++) {
          const bt = (phase - 0.22 - b * 0.08) / 0.48;
          if (bt > 0 && bt < 1) {
            const bx = heroX + 12 + bt * (dummyX - heroX + 20);
            const hop = Math.abs(Math.sin(bt * Math.PI * 5)) * 12;
            // Cute pixel Sun-Bunny
            this.px(ctx, bx - 6, groundY - 12 - hop, 12, 10, '#f6eedb');
            this.px(ctx, bx - 4, groundY - 19 - hop, 3, 7, '#fae098');
            this.px(ctx, bx + 1, groundY - 19 - hop, 3, 7, '#fae098');
            this.px(ctx, bx + 2, groundY - 10 - hop, 2, 2, '#e04664');
          }
        }
        if (phase > 0.46) {
          dummyState.stunned = true;
          dummyState.hitFlash = Math.floor(phase * 18) % 2 === 0;
          dummyState.shakeX = Math.sin(time * 50) * 3;
        }
      }
    } else if (skillId === 'static_skateboard') {
      const tSk = phase;
      heroX = Math.round(w * 0.22 + Math.sin(tSk * Math.PI) * (w * 0.52));
      heroKey = 'dawn_idle';
      heroFlip = tSk > 0.5;
      // Glowing Static Skateboard
      this.px(ctx, heroX - 18, groundY - 6, 36, 4, '#9e6df2');
      this.px(ctx, heroX - 14, groundY - 2, 5, 4, '#58c4e8');
      this.px(ctx, heroX + 9, groundY - 2, 5, 4, '#58c4e8');
      // Crackling electric sparks along track
      for (let i = 0; i < 4; i++) {
        const sx = heroX - 26 + ((i * 15 + Math.floor(time * 30)) % 44);
        this.px(ctx, sx, groundY - 4 - (i % 2) * 5, 5, 2, '#58c4e8');
      }
      if (Math.abs(heroX - dummyX) < 34) {
        dummyState.hitFlash = true;
        dummyState.shakeX = 3;
      }
      drawTrainingDummy();
      drawHero();
    } else if (skillId === 'cardboard_shield') {
      heroKey = 'dawn_idle';
      drawHero();
      drawTrainingDummy();
      // Dawn holds golden cereal-box shield in front
      if (phase >= 0.14 && phase < 0.78) {
        this.px(ctx, heroX + 16, groundY - 46, 10, 34, '#e9c46a');
        this.px(ctx, heroX + 18, groundY - 42, 6, 26, '#c89b3c');
      }
      if (phase >= 0.16 && phase < 0.46) {
        const px = dummyX - 16 - ((phase - 0.16) / 0.3) * (dummyX - 16 - (heroX + 26));
        this.px(ctx, px, groundY - 32, 9, 9, '#e04664');
      } else if (phase >= 0.46 && phase < 0.72) {
        if (phase < 0.54) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(heroX + 24, groundY - 30, 18, 0, Math.PI * 2);
          ctx.stroke();
        }
        const rx = heroX + 26 + ((phase - 0.46) / 0.26) * (dummyX - (heroX + 26));
        this.px(ctx, rx, groundY - 33, 14, 10, '#fae098');
      } else if (phase >= 0.72 && phase < 0.88) {
        dummyState.hitFlash = phase < 0.8;
        dummyState.shakeX = 4;
      }
    } else if (skillId === 'glitter_bomb') {
      heroKey = phase < 0.35 ? 'dawn_swing2' : 'dawn_idle';
      drawHero();
      if (phase >= 0.18 && phase < 0.46) {
        const bt = (phase - 0.18) / 0.28;
        const bx = heroX + 16 + bt * (dummyX - heroX - 16);
        const by = groundY - 38 - Math.sin(bt * Math.PI) * 44;
        this.px(ctx, bx - 4, by - 4, 8, 8, '#b565f7');
        this.px(ctx, bx - 2, by - 2, 4, 4, '#fae098');
      }
      if (phase >= 0.46 && phase < 0.92) {
        dummyState.confused = true;
        dummyState.shakeX = Math.sin(time * 12) * 3;
        for (let i = 0; i < 10; i++) {
          const ang = time * 4 + i * 0.65;
          const r = 10 + ((phase - 0.46) / 0.46) * 28;
          this.px(
            ctx,
            dummyX + Math.cos(ang) * r,
            groundY - 28 + Math.sin(ang) * r * 0.6,
            3,
            3,
            i % 2 === 0 ? '#e0aaff' : '#fae098'
          );
        }
      }
      drawTrainingDummy();
    } else if (skillId === 'big_league_hr') {
      heroX = Math.round(w * 0.42);
      if (phase < 0.35) heroKey = 'dawn_swing1';
      else if (phase < 0.5) heroKey = 'dawn_swing2';
      else heroKey = 'dawn_slam';
      if (phase >= 0.42 && phase < 0.65) {
        // Huge 10-foot Golden Sun-Bat Crescent!
        ctx.strokeStyle = '#fae098';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(heroX + 12, groundY - 34, 72, -1.1, 0.55);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(heroX + 12, groundY - 34, 76, -0.9, 0.4);
        ctx.stroke();
      }
      if (phase >= 0.48) {
        const lt = Math.min(1, (phase - 0.48) / 0.4);
        dummyState.launchX = lt * 90;
        dummyState.launchY = -lt * 95;
        dummyState.hitFlash = lt < 0.25;
      }
      drawHero();
      drawTrainingDummy();
    } else {
      drawHero();
      drawTrainingDummy();
    }

    ctx.restore();
  }

  // Animated 16-Bit Pixel-Art Showcase Icon for Shredder's Skate & Pizza Shop
  drawShopItemPreview(ctx, itemId, time, w, h) {
    ctx.save();
    ctx.clearRect(0, 0, w, h);

    // Beveled dark slate pedestal background
    ctx.fillStyle = '#0e111d';
    ctx.fillRect(0, 0, w, h);
    this.px(ctx, 6, h - 10, w - 12, 4, '#202740');
    this.px(ctx, 8, h - 10, w - 16, 1, '#5e4319');

    const bob = Math.sin(time * 4.5) * 2.5;
    const cx = Math.round(w * 0.5);
    const cy = Math.round(h * 0.48 + bob);

    if (itemId === 'pizza_slice') {
      // Piping Hot Slice + rising pixel steam
      this.px(ctx, cx - 12, cy - 11, 24, 4, '#d4a373');
      this.px(ctx, cx - 10, cy - 7, 20, 4, '#fae098');
      this.px(ctx, cx - 8, cy - 3, 16, 4, '#ffd166');
      this.px(ctx, cx - 6, cy + 1, 12, 4, '#ffd166');
      this.px(ctx, cx - 4, cy + 5, 8, 4, '#ff9f1c');
      this.px(ctx, cx - 2, cy + 9, 4, 3, '#ff9f1c');
      this.px(ctx, cx - 6, cy - 5, 4, 4, '#e04664');
      this.px(ctx, cx + 2, cy - 3, 4, 4, '#e04664');
      this.px(ctx, cx - 2, cy + 2, 4, 3, '#e04664');
      for (let i = 0; i < 3; i++) {
        const sy = cy - 15 - ((time * 18 + i * 7) % 10);
        this.px(ctx, cx - 6 + i * 6, sy, 2, 3, 'rgba(246, 238, 219, 0.7)');
      }
    } else if (itemId === 'summon_shredder') {
      const ok = this.drawSpriteImg(ctx, 'raccoon_idle', cx, h - 9 + bob * 0.4, 38, false);
      if (!ok) {
        this.px(ctx, cx - 10, cy - 8, 20, 14, '#8d99ae');
        this.px(ctx, cx - 12, cy + 7, 24, 4, '#ff9f1c');
      }
      this.px(ctx, cx - 14, h - 9, 28, 3, '#e9c46a');
    } else if (itemId === 'lucky_sneakers') {
      // High-top sneaker + cyan speed trails
      this.px(ctx, cx - 10, cy - 10, 10, 12, '#9e6df2');
      this.px(ctx, cx - 10, cy + 2, 20, 6, '#e04664');
      this.px(ctx, cx - 12, cy + 8, 24, 4, '#f6eedb');
      this.px(ctx, cx - 1, cy - 7, 4, 2, '#fae098');
      this.px(ctx, cx - 1, cy - 3, 4, 2, '#fae098');
      const dash = (time * 24) % 10;
      this.px(ctx, cx - 20 + dash * 0.4, cy - 2, 6, 2, '#58c4e8');
      this.px(ctx, cx - 22 + dash * 0.5, cy + 4, 8, 2, '#58c4e8');
    } else if (itemId === 'sun_battery') {
      // Overclocked Solar Cell + pulsing lightning
      this.px(ctx, cx - 5, cy - 14, 10, 3, '#b7ae9c');
      this.px(ctx, cx - 9, cy - 11, 18, 22, '#ff9f1c');
      this.px(ctx, cx - 7, cy - 9, 14, 18, '#fae098');
      this.px(ctx, cx - 1, cy - 6, 4, 6, '#ffffff');
      this.px(ctx, cx - 3, cy - 1, 6, 2, '#ffffff');
      this.px(ctx, cx - 1, cy + 1, 4, 5, '#ffffff');
      if (Math.floor(time * 8) % 2 === 0) {
        this.px(ctx, cx - 14, cy - 6, 3, 3, '#58c4e8');
        this.px(ctx, cx + 11, cy + 2, 3, 3, '#58c4e8');
      }
    } else if (itemId === 'extra_ember_life') {
      const pulse = Math.floor(time * 4) % 2;
      this.px(ctx, cx - 11, cy - 8, 9, 4, '#e04664');
      this.px(ctx, cx + 2, cy - 8, 9, 4, '#e04664');
      this.px(ctx, cx - 13, cy - 4, 26, 7, '#e04664');
      this.px(ctx, cx - 10, cy + 3, 20, 4, '#b82946');
      this.px(ctx, cx - 6, cy + 7, 12, 3, '#b82946');
      this.px(ctx, cx - 2, cy + 10, 4, 2, '#8c1c34');
      this.px(ctx, cx - 8, cy - 5, 4, 4, pulse ? '#fae098' : '#ffb3c1');
    } else if (itemId === 'amber_charm') {
      this.px(ctx, cx - 2, cy - 14, 4, 3, '#b38736');
      this.px(ctx, cx - 7, cy - 11, 14, 4, '#ff9f1c');
      this.px(ctx, cx - 9, cy - 7, 18, 12, '#e9c46a');
      this.px(ctx, cx - 5, cy - 5, 10, 8, '#fae098');
      this.px(ctx, cx - 2, cy - 3, 4, 4, '#ffffff');
      this.px(ctx, cx - 6, cy + 5, 12, 4, '#ff9f1c');
      this.px(ctx, cx - 2, cy + 9, 4, 3, '#b38736');
      const ang = time * 4;
      this.px(ctx, cx + Math.cos(ang) * 14, cy + Math.sin(ang) * 11, 3, 3, '#fae098');
    } else {
      // Juniper's Star-Crown & Junie
      this.px(ctx, cx - 13, cy, 26, 6, '#e9c46a');
      this.px(ctx, cx - 13, cy - 7, 4, 7, '#fae098');
      this.px(ctx, cx - 2, cy - 11, 4, 11, '#fae098');
      this.px(ctx, cx + 9, cy - 7, 4, 7, '#fae098');
      this.px(ctx, cx - 8, cy + 2, 3, 2, '#2ec48f');
      this.px(ctx, cx - 1, cy - 3, 2, 3, '#2ec48f');
      this.px(ctx, cx + 5, cy + 2, 3, 2, '#9e6df2');
      const jx = cx + Math.sin(time * 3) * 12;
      this.px(ctx, jx - 3, cy - 16, 6, 4, '#f6eedb');
      this.px(ctx, jx - 2, cy - 19, 2, 3, '#fae098');
      this.px(ctx, jx + 1, cy - 19, 2, 3, '#fae098');
    }

    ctx.restore();
  }

  // Bespoke 16-Bit Pixel-Art SVG Icons for Shredder's Skate & Pizza Shop Cards
  getShopItemSvg(itemId) {
    const svgs = {
      pizza_slice: `<svg viewBox="0 0 16 16" width="38" height="38" shape-rendering="crispEdges">
        <path d="M2 2h12v2H2z" fill="#d4a373"/>
        <path d="M3 4h10v2H3zM4 6h8v2H4zM5 8h6v2H5zM6 10h4v2H6zM7 12h2v2H7z" fill="#ffd166"/>
        <rect x="5" y="4" width="2" height="2" fill="#d90429"/>
        <rect x="9" y="5" width="2" height="2" fill="#d90429"/>
        <rect x="6" y="8" width="2" height="2" fill="#d90429"/>
        <rect x="7" y="11" width="2" height="1" fill="#ef233c"/>
      </svg>`,
      summon_shredder: `<svg viewBox="0 0 16 16" width="38" height="38" shape-rendering="crispEdges">
        <rect x="2" y="8" width="12" height="3" fill="#ff5400"/>
        <rect x="3" y="7" width="10" height="1" fill="#ffd166"/>
        <rect x="4" y="11" width="2" height="2" fill="#e0aaff"/>
        <rect x="10" y="11" width="2" height="2" fill="#e0aaff"/>
        <rect x="5" y="3" width="6" height="4" fill="#6c757d"/>
        <rect x="5" y="4" width="6" height="2" fill="#1d3557"/>
      </svg>`,
      lucky_sneakers: `<svg viewBox="0 0 16 16" width="38" height="38" shape-rendering="crispEdges">
        <rect x="3" y="4" width="5" height="7" fill="#7209b7"/>
        <rect x="3" y="9" width="10" height="3" fill="#f72585"/>
        <rect x="2" y="12" width="12" height="2" fill="#ffffff"/>
        <rect x="8" y="6" width="2" height="1" fill="#ffd166"/>
        <rect x="8" y="8" width="2" height="1" fill="#ffd166"/>
      </svg>`,
      sun_battery: `<svg viewBox="0 0 16 16" width="38" height="38" shape-rendering="crispEdges">
        <rect x="6" y="2" width="4" height="2" fill="#adb5bd"/>
        <rect x="4" y="4" width="8" height="10" fill="#ff9f1c"/>
        <rect x="5" y="5" width="6" height="8" fill="#ffd166"/>
        <path d="M8 5l-2 4h2l-1 3 3-4H8z" fill="#ffffff"/>
      </svg>`,
      extra_ember_life: `<svg viewBox="0 0 16 16" width="38" height="38" shape-rendering="crispEdges">
        <path d="M3 5h4v2H3zM9 5h4v2H9zM2 7h12v3H2zM3 10h10v2H3zM5 12h6v2H5zM7 14h2v1H7z" fill="#ef233c"/>
        <path d="M4 6h2v2H4z" fill="#ffd166"/>
      </svg>`,
      amber_charm: `<svg viewBox="0 0 16 16" width="38" height="38" shape-rendering="crispEdges">
        <rect x="7" y="2" width="2" height="2" fill="#d4a373"/>
        <path d="M5 4h6v2H5zM4 6h8v5H4zM5 11h6v2H5zM7 13h2v1H7z" fill="#ff9f1c"/>
        <rect x="6" y="6" width="4" height="5" fill="#ffd166"/>
        <rect x="7" y="7" width="2" height="3" fill="#ffffff"/>
      </svg>`,
      juniper_blessing: `<svg viewBox="0 0 16 16" width="38" height="38" shape-rendering="crispEdges">
        <path d="M2 10h12v3H2zM2 6h2v4H2zM7 4h2v6H7zM12 6h2v4h-2z" fill="#ffd166"/>
        <rect x="4" y="11" width="2" height="1" fill="#06d6a0"/>
        <rect x="7" y="8" width="2" height="2" fill="#06d6a0"/>
        <rect x="10" y="11" width="2" height="1" fill="#b565f7"/>
      </svg>`
    };
    return svgs[itemId] || svgs.amber_charm;
  }

  // Animated 16-Bit Pixel Diorama Renderer for the 5-Scene Finale Ending Cutscene
  drawEndingScene(ctx, sceneIdx, time, w, h) {
    ctx.save();
    ctx.clearRect(0, 0, w, h);

    // Starlit/Dawn Sky Backdrop depending on scene
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (sceneIdx === 0) {
      sky.addColorStop(0, '#180c2e');
      sky.addColorStop(1, '#3c1b64');
    } else if (sceneIdx === 1) {
      sky.addColorStop(0, '#0f282f');
      sky.addColorStop(1, '#1b4332');
    } else if (sceneIdx === 2) {
      sky.addColorStop(0, '#241442');
      sky.addColorStop(1, '#ff9f1c');
    } else if (sceneIdx === 3) {
      sky.addColorStop(0, '#1b1438');
      sky.addColorStop(1, '#b565f7');
    } else {
      sky.addColorStop(0, '#2b194d');
      sky.addColorStop(0.55, '#ff9f1c');
      sky.addColorStop(1, '#ffd166');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Draw 16-Bit Pixel-Art Backdrop Image for each Ending Scene!
    const bgKey =
      sceneIdx === 1
        ? 'woods'
        : sceneIdx === 2 || sceneIdx === 3
          ? 'suburbs'
          : 'boss_gaxnar';
    const bgImg = this.bgImages[bgKey];
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.65;
      ctx.drawImage(bgImg, 0, 0, w, h);
      ctx.restore();
    }

    // Twinkling stars / sun motes
    for (let i = 0; i < 24; i++) {
      const sx = ((i * 97 + Math.floor(time * 18)) % (w - 20)) + 10;
      const sy = ((i * 41) % (h - 60)) + 12;
      const pulse = Math.sin(time * 5 + i) > 0 ? 3 : 2;
      this.px(ctx, sx, sy, pulse, pulse, i % 2 === 0 ? '#ffd166' : '#ffffff');
    }

    // Ground / Horizon floor
    this.px(ctx, 0, h - 36, w, 36, sceneIdx === 1 ? '#1b4332' : '#231942');
    this.px(ctx, 0, h - 36, w, 5, sceneIdx === 1 ? '#52b788' : '#ffd166');

    const bob = Math.sin(time * 6) * 3;
    const cx = w * 0.5;
    const groundY = h - 34;

    if (sceneIdx === 0) {
      // Scene I: Shattered Eclipse & Falling Crown
      const r = 46 + Math.sin(time * 8) * 6;
      const g = ctx.createRadialGradient(cx, 95, 6, cx, 95, r * 1.8);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.5, '#ffd166');
      g.addColorStop(1, 'rgba(255, 209, 102, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, 95, r * 1.8, 0, Math.PI * 2);
      ctx.fill();

      this.drawSpriteImg(ctx, 'melith_bow', cx - 140, groundY, 96, false);
      this.drawSpriteImg(ctx, 'dawn_slam', cx + 140, groundY, 92, true);
      // Gax'nar shrinking into a harmless garden toad in the center
      this.px(ctx, cx - 16, groundY - 22 + bob, 32, 22, '#386641');
      this.px(ctx, cx - 10, groundY - 28 + bob, 6, 6, '#ffd166');
      this.px(ctx, cx + 4, groundY - 28 + bob, 6, 6, '#ffd166');
    } else if (sceneIdx === 1) {
      // Scene II: The Sacred Juniper Tree Reborn
      this.px(ctx, cx - 18, groundY - 120, 36, 120, '#5c3d2e');
      ctx.fillStyle = '#06d6a0';
      ctx.beginPath();
      ctx.arc(cx, groundY - 135, 68, 0, Math.PI * 2);
      ctx.arc(cx - 48, groundY - 115, 48, 0, Math.PI * 2);
      ctx.arc(cx + 48, groundY - 115, 48, 0, Math.PI * 2);
      ctx.fill();
      // Glowing Golden Juniper Berries
      for (let i = 0; i < 9; i++) {
        const bx = cx - 64 + i * 16;
        const by = groundY - 135 + Math.sin(i * 2 + time * 4) * 18;
        this.px(ctx, bx, by, 6, 6, '#ffd166');
      }
      this.drawSpriteImg(ctx, 'melith_idle', cx - 115, groundY, 94, false);
      this.drawSpriteImg(ctx, 'dawn_idle', cx + 115, groundY, 94, true);
    } else if (sceneIdx === 2) {
      // Scene III: Shredder's Cul-de-Sac Block Party
      this.drawSpriteImg(ctx, 'raccoon_idle', cx - 180, groundY, 86, false);
      this.drawSpriteImg(ctx, 'dawn_swing1', cx - 60, groundY, 92, false);
      this.drawSpriteImg(ctx, 'melith_idle', cx + 50, groundY, 92, true);
      this.drawSpriteImg(ctx, 'kimmy_idle', cx + 175, groundY, 98, true);
      // Floating Pizza Slices
      for (let i = 0; i < 3; i++) {
        const px = cx - 90 + i * 85;
        const py = 65 + Math.sin(time * 5 + i) * 10;
        this.px(ctx, px, py, 16, 12, '#ffd166');
        this.px(ctx, px + 4, py + 3, 4, 4, '#d90429');
      }
    } else if (sceneIdx === 3) {
      // Scene IV: The Shop-Window Bridge Between Realms
      this.px(ctx, cx - 6, 24, 12, h - 58, '#ffd166');
      ctx.fillStyle = 'rgba(181, 101, 247, 0.32)';
      ctx.fillRect(cx - 80, 30, 74, h - 64);
      ctx.fillStyle = 'rgba(6, 214, 160, 0.32)';
      ctx.fillRect(cx + 6, 30, 74, h - 64);
      this.drawSpriteImg(ctx, 'dawn_idle', cx - 110, groundY + bob * 0.5, 96, false);
      this.drawSpriteImg(ctx, 'melith_idle', cx + 110, groundY - bob * 0.5, 96, true);
    } else {
      // Scene V: A Legend Forged for Juniper (Rising Golden Sun & Junie)
      const sunGrad = ctx.createRadialGradient(cx, groundY - 30, 10, cx, groundY - 30, 120);
      sunGrad.addColorStop(0, '#ffffff');
      sunGrad.addColorStop(0.5, '#ffd166');
      sunGrad.addColorStop(1, 'rgba(255, 159, 28, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(cx, groundY - 30, 120, Math.PI, 0, false);
      ctx.fill();

      this.drawSpriteImg(ctx, 'melith_bow', cx - 95, groundY, 96, false);
      this.drawSpriteImg(ctx, 'dawn_swing2', cx + 95, groundY, 96, true);
      // Junie the Star-Bunny hopping in the middle
      this.px(ctx, cx - 10, groundY - 26 + Math.abs(bob) * -3, 20, 16, '#ffffff');
      this.px(ctx, cx - 7, groundY - 38 + Math.abs(bob) * -3, 5, 12, '#ffd166');
      this.px(ctx, cx + 2, groundY - 38 + Math.abs(bob) * -3, 5, 12, '#ffd166');
    }

    ctx.restore();
  }
}

window.sprites = new SpriteRenderer();
