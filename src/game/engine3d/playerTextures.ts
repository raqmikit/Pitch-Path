import * as THREE from 'three';
import { Club } from '../../types/career';
import { contrastInkColor, FacialHair, KitPattern } from './playerAppearance';

function configureColorTexture(canvas: HTMLCanvasElement, maxAniso: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAniso, 8);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function extractSurname(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  const last = parts[parts.length - 1] || fullName;
  return last.length > 11 ? last.slice(0, 11).toUpperCase() : last.toUpperCase();
}

function drawMeshWeaveOverlay(ctx: CanvasRenderingContext2D, w: number, h: number, alpha = 0.06): void {
  ctx.save();
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  for (let y = 0; y < h; y += 4) {
    for (let x = (y % 8 === 0 ? 0 : 2); x < w; x += 4) {
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }
  ctx.fillStyle = `rgba(0,0,0,${alpha * 0.85})`;
  for (let y = 2; y < h; y += 4) {
    for (let x = (y % 8 === 2 ? 2 : 0); x < w; x += 4) {
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }
  ctx.restore();
}

function drawShieldCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  primary: string,
  secondary: string,
  accent: string
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Shield silhouette
  ctx.beginPath();
  ctx.moveTo(-11, -12);
  ctx.lineTo(11, -12);
  ctx.lineTo(11, 2);
  ctx.quadraticCurveTo(10, 11, 0, 14);
  ctx.quadraticCurveTo(-10, 11, -11, 2);
  ctx.closePath();

  ctx.fillStyle = secondary;
  ctx.fill();

  // Inner diagonal stripe inside shield
  ctx.save();
  ctx.clip();
  ctx.fillStyle = primary;
  ctx.fillRect(-12, -13, 12, 28);
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(-12, 2);
  ctx.lineTo(12, -8);
  ctx.lineTo(12, -2);
  ctx.lineTo(-12, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Gold embroidered border
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Tiny crown / star above crest
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(0, -16, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Generates a high-craft wrap-around 512x256 jersey texture mapped cleanly onto LatheGeometry:
 * - u = 0.25 (x = 128): FRONT chest (+X)
 * - u = 0.75 (x = 384): BACK shirt number & surname (-X)
 * - u = 0.00 / 0.50 (x = 0, 256): RIGHT / LEFT side athletic mesh panels
 */
export function createJerseyTexture(
  club: Club,
  primaryHex: string,
  secondaryHex: string,
  shirtNumber: number,
  playerName: string,
  isGk: boolean,
  pattern: KitPattern,
  maxAniso: number
): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const accentHex =
    secondaryHex.toLowerCase() === primaryHex.toLowerCase()
      ? contrastInkColor(primaryHex)
      : secondaryHex;
  const ink = contrastInkColor(primaryHex);
  const strokeInk = ink === '#FFFFFF' ? '#090D16' : '#FFFFFF';

  // Base jersey color
  ctx.fillStyle = primaryHex;
  ctx.fillRect(0, 0, w, h);

  if (isGk) {
    // Modern goalkeeper sublimated geometric diamond wave
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    for (let y = 0; y < h; y += 28) {
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x + 14, y + 2);
        ctx.lineTo(x + 26, y + 14);
        ctx.lineTo(x + 14, y + 26);
        ctx.lineTo(x + 2, y + 14);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fillRect(0, 0, w, 30);
    ctx.restore();
  } else {
    // Authentic club kit patterns
    if (pattern === 'vertical_stripes') {
      const stripeCount = 8;
      const sw = w / stripeCount;
      ctx.fillStyle = accentHex;
      for (let i = 0; i < stripeCount; i += 2) {
        ctx.fillRect(i * sw, 0, sw, h);
      }
      // Clean solid back number panel so number pops on striped kits (like modern pro kits)
      ctx.fillStyle = primaryHex;
      ctx.fillRect(316, 54, 136, 152);
    } else if (pattern === 'hoops') {
      ctx.fillStyle = accentHex;
      for (let y = 26; y < h; y += 52) {
        ctx.fillRect(0, y, w, 24);
      }
      ctx.fillStyle = primaryHex;
      ctx.fillRect(316, 54, 136, 152);
    } else if (pattern === 'sash') {
      ctx.save();
      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.moveTo(38, 0);
      ctx.lineTo(94, 0);
      ctx.lineTo(222, h);
      ctx.lineTo(166, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (pattern === 'chevron') {
      ctx.save();
      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.moveTo(16, 62);
      ctx.lineTo(128, 132);
      ctx.lineTo(240, 62);
      ctx.lineTo(240, 98);
      ctx.lineTo(128, 168);
      ctx.lineTo(16, 98);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      // 'solid_trim' or 'contrast_sleeves': subtle tonal jacquard vertical ribbing
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      for (let x = 0; x < w; x += 16) {
        ctx.fillRect(x, 0, 5, h);
      }
    }
  }

  // Side ventilation athletic mesh stripes at u = 0 (x=0/512) and u = 0.5 (x=256)
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 36, 14, h - 46);
  ctx.fillRect(w - 14, 36, 14, h - 46);
  ctx.fillRect(242, 36, 28, h - 46);

  // Top shoulder yoke trim & bottom waist hem seam
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, w, 20);
  ctx.fillRect(0, h - 12, w, 12);

  // Subtle fabric micro-weave + sculpted torso chest/ribcage shading
  drawMeshWeaveOverlay(ctx, w, h, 0.055);
  const shade = ctx.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, 'rgba(255,255,255,0.12)');
  shade.addColorStop(0.35, 'rgba(255,255,255,0.03)');
  shade.addColorStop(0.7, 'rgba(0,0,0,0.08)');
  shade.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);

  // Subtle athletic chest/back muscle contour seams
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(86, 102);
  ctx.quadraticCurveTo(128, 114, 170, 102);
  ctx.stroke();

  // --- FRONT CHEST DETAILS (centered at x = 128) ---
  // V-neck collar placket
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.moveTo(92, 0);
  ctx.lineTo(128, 46);
  ctx.lineTo(164, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = primaryHex;
  ctx.beginPath();
  ctx.moveTo(104, 0);
  ctx.lineTo(128, 33);
  ctx.lineTo(152, 0);
  ctx.closePath();
  ctx.fill();

  // Embroidered Club Crest on player's left chest (viewer right of x=128 -> x=162)
  drawShieldCrest(ctx, 162, 68, club.primaryColor, club.secondaryColor, '#FACC15');

  // Pro athletic brand mark on player's right chest (x=94)
  ctx.save();
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(80, 72);
  ctx.lineTo(106, 62);
  ctx.lineTo(99, 73);
  ctx.lineTo(84, 77);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Clean sponsor chest emblem / bar (subtle broadcast authenticity)
  ctx.save();
  const sponsorText = club.shortName.toUpperCase();
  ctx.fillStyle = ink === '#FFFFFF' ? 'rgba(255,255,255,0.95)' : 'rgba(15,23,42,0.94)';
  ctx.font = '900 24px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = strokeInk;
  ctx.strokeText(sponsorText, 128, 130);
  ctx.fillText(sponsorText, 128, 130);

  // Subtle horizontal sponsor underline
  ctx.fillStyle = accentHex;
  ctx.fillRect(84, 146, 88, 4);
  ctx.restore();

  // --- BACK DETAILS (centered at x = 384) ---
  const surname = extractSurname(playerName);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Surname above shirt number
  ctx.font = '900 21px system-ui, -apple-system, sans-serif';
  ctx.lineWidth = 5;
  ctx.strokeStyle = strokeInk;
  ctx.fillStyle = ink;
  ctx.strokeText(surname, 384, 52);
  ctx.fillText(surname, 384, 52);

  // Bold broadcast shirt number
  ctx.font = '900 122px system-ui, -apple-system, sans-serif';
  ctx.lineWidth = 9;
  ctx.strokeStyle = strokeInk;
  ctx.fillStyle = ink;
  ctx.strokeText(String(shirtNumber), 384, 144);
  ctx.fillText(String(shirtNumber), 384, 144);

  // Subtle lower back club tag
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.fillStyle = ink === '#FFFFFF' ? 'rgba(255,255,255,0.82)' : 'rgba(15,23,42,0.82)';
  ctx.fillText(club.shortName.toUpperCase(), 384, 218);
  ctx.restore();

  return configureColorTexture(canvas, maxAniso);
}

/**
 * Generates athletic football shorts texture with side stripes and clean hem trim.
 */
export function createShortsTexture(
  shortsHex: string,
  accentHex: string,
  maxAniso: number
): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = shortsHex;
  ctx.fillRect(0, 0, w, h);

  // Waistband
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(0, 0, w, 16);

  // Dual athletic side stripes
  const stripe = accentHex.toLowerCase() === shortsHex.toLowerCase() ? contrastInkColor(shortsHex) : accentHex;
  ctx.fillStyle = stripe;
  ctx.fillRect(0, 16, 10, h - 24);
  ctx.fillRect(w - 10, 16, 10, h - 24);
  ctx.fillRect(120, 16, 16, h - 24);

  // Bottom hem trim
  ctx.fillRect(0, h - 9, w, 9);
  drawMeshWeaveOverlay(ctx, w, h, 0.045);

  return configureColorTexture(canvas, maxAniso);
}

/**
 * Generates ribbed pro football socks with dual top cuff stripes and crisp white ankle tape.
 */
export function createSockTexture(
  sockHex: string,
  accentHex: string,
  maxAniso: number
): THREE.CanvasTexture {
  const w = 128;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = sockHex;
  ctx.fillRect(0, 0, w, h);

  const trim = accentHex.toLowerCase() === sockHex.toLowerCase() ? contrastInkColor(sockHex) : accentHex;
  // Top turnover double band
  ctx.fillStyle = trim;
  ctx.fillRect(0, 6, w, 9);
  ctx.fillRect(0, 21, w, 5);

  // Subtle ribbed knitting vertical lines
  ctx.fillStyle = 'rgba(0,0,0,0.1)';
  for (let x = 0; x < w; x += 6) {
    ctx.fillRect(x, 0, 2, h);
  }

  // White athletic ankle tape at bottom
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, h - 18, w, 14);
  ctx.fillStyle = 'rgba(15,23,42,0.16)';
  ctx.fillRect(0, h - 19, w, 2);

  return configureColorTexture(canvas, maxAniso);
}

/**
 * Generates an expressive stylized athletic face texture mapped onto SphereGeometry.
 * On Three.js SphereGeometry, u = 0.5 (x = 128) aligns precisely with local +X (forward)!
 */
export function createFaceTexture(
  skinHex: string,
  hairHex: string,
  facialHair: FacialHair,
  maxAniso: number
): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Base skin tone
  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, w, h);

  // Subtle facial contour lighting (warm cheek glow, soft jaw/neck shadow)
  const jawShade = ctx.createLinearGradient(0, 0, 0, h);
  jawShade.addColorStop(0, 'rgba(0,0,0,0.12)');
  jawShade.addColorStop(0.28, 'rgba(255,255,255,0.06)');
  jawShade.addColorStop(0.7, 'rgba(0,0,0,0.02)');
  jawShade.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = jawShade;
  ctx.fillRect(0, 0, w, h);

  // Hairline back & top scalp blend (so there is never a bald gap under hair mesh)
  ctx.fillStyle = hairHex;
  ctx.fillRect(0, 0, w, 30);
  // Sideburns / back neck hairline taper
  ctx.fillRect(0, 26, 76, 46);
  ctx.fillRect(180, 26, 76, 46);
  // Tapered hairline curve on forehead
  ctx.beginPath();
  ctx.moveTo(74, 30);
  ctx.quadraticCurveTo(128, 42, 182, 30);
  ctx.lineTo(182, 22);
  ctx.lineTo(74, 22);
  ctx.closePath();
  ctx.fill();

  // Sideburns fading near temples
  ctx.fillStyle = hairHex;
  ctx.globalAlpha = 0.72;
  ctx.fillRect(80, 44, 7, 22);
  ctx.fillRect(169, 44, 7, 22);
  ctx.globalAlpha = 1;

  const cx = 128;

  // Brow ridge soft shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  ctx.fillRect(cx - 28, 53, 21, 5);
  ctx.fillRect(cx + 7, 53, 21, 5);

  // Eyebrows (focused athletic expression)
  ctx.strokeStyle = hairHex;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 27, 52);
  ctx.quadraticCurveTo(cx - 17, 48.5, cx - 8, 52.5);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 8, 52.5);
  ctx.quadraticCurveTo(cx + 17, 48.5, cx + 27, 52);
  ctx.stroke();

  // Eyes (sclera + iris + pupil + crisp catchlight)
  const drawEye = (ex: number) => {
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.ellipse(ex, 61, 6.2, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1E1B18';
    ctx.beginPath();
    ctx.arc(ex, 61, 2.7, 0, Math.PI * 2);
    ctx.fill();

    // Specular eye catchlight
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex - 0.9, 60, 0.95, 0, Math.PI * 2);
    ctx.fill();

    // Upper eyelid line
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(ex, 61.5, 6.2, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  };
  drawEye(cx - 17);
  drawEye(cx + 17);

  // Subtle nose bridge highlight & underside shadow
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(cx - 1.8, 57, 3.6, 15);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  ctx.beginPath();
  ctx.ellipse(cx, 74, 5.2, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Facial hair variations
  if (facialHair === 'stubble') {
    ctx.fillStyle = hairHex;
    ctx.globalAlpha = 0.24;
    ctx.beginPath();
    ctx.ellipse(cx, 91, 26, 16, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(cx - 14, 79, 28, 5);
    ctx.globalAlpha = 1;
  } else if (facialHair === 'short_beard') {
    ctx.fillStyle = hairHex;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.moveTo(cx - 32, 74);
    ctx.quadraticCurveTo(cx - 28, 108, cx, 111);
    ctx.quadraticCurveTo(cx + 28, 108, cx + 32, 74);
    ctx.lineTo(cx + 24, 76);
    ctx.quadraticCurveTo(cx + 18, 92, cx, 93);
    ctx.quadraticCurveTo(cx - 18, 92, cx - 24, 76);
    ctx.closePath();
    ctx.fill();
    // Mustache
    ctx.beginPath();
    ctx.ellipse(cx, 81, 13, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (facialHair === 'goatee') {
    ctx.fillStyle = hairHex;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.ellipse(cx, 95, 11, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, 81, 11, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Natural athletic mouth
  ctx.strokeStyle = 'rgba(92, 42, 36, 0.78)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - 10, 86);
  ctx.quadraticCurveTo(cx, 88.5, cx + 10, 86);
  ctx.stroke();

  return configureColorTexture(canvas, maxAniso);
}

/**
 * Generates modern aerodynamic football boot texture with dynamic accent stripe & lace panel.
 */
export function createBootTexture(
  bootHex: string,
  accentHex: string,
  maxAniso: number
): THREE.CanvasTexture {
  const w = 128;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bootHex;
  ctx.fillRect(0, 0, w, h);

  // Sleek metallic/neon diagonal speed stripe
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.moveTo(22, h);
  ctx.lineTo(74, 10);
  ctx.lineTo(94, 10);
  ctx.lineTo(42, h);
  ctx.closePath();
  ctx.fill();

  // Soleplate rim
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, h - 10, w, 10);

  // Lace crossbars
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  for (let x = 50; x <= 86; x += 9) {
    ctx.fillRect(x, 12, 5, 3);
  }

  return configureColorTexture(canvas, maxAniso);
}

/**
 * Shared fine athletic fabric micro-weave bump map (non-color data texture).
 */
export function createFabricBumpTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      const bright = (x + y) % 4 === 0;
      ctx.fillStyle = bright ? '#989898' : '#6A6A6A';
      ctx.fillRect(x, y, 1, 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Pro tournament match ball diffuse + panel seam bump textures (512x256).
 */
export function createProFootballTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 256;

  // Diffuse canvas
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Bump canvas (seam grooves)
  const bCanvas = document.createElement('canvas');
  bCanvas.width = w;
  bCanvas.height = h;
  const bCtx = bCanvas.getContext('2d')!;

  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#B8B8B8';
  bCtx.fillRect(0, 0, w, h);

  // Subtle dimpled golf-ball micro-texture on pro match ball
  bCtx.fillStyle = '#A0A0A0';
  for (let y = 4; y < h; y += 8) {
    for (let x = 4; x < w; x += 8) {
      bCtx.fillRect(x, y, 2, 2);
    }
  }

  const centers = [
    [64, 68],
    [192, 68],
    [320, 68],
    [448, 68],
    [128, 186],
    [256, 186],
    [384, 186],
    [0, 186],
    [512, 186],
  ];

  // Dynamic emerald & gold pro tournament energy arcs
  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 128);
  for (let x = 0; x <= w; x += 32) {
    ctx.lineTo(x, 128 + Math.sin((x / w) * Math.PI * 8) * 18);
  }
  ctx.stroke();

  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 128);
  for (let x = 0; x <= w; x += 32) {
    ctx.lineTo(x, 128 - Math.sin((x / w) * Math.PI * 8) * 14);
  }
  ctx.stroke();

  // Thermal-bonded pentagon panels + deep stitched seam grooves
  for (const [cx, cy] of centers) {
    const drawPoly = (target: CanvasRenderingContext2D, r: number) => {
      target.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const rx = cx + Math.cos(a) * r;
        const ry = cy + Math.sin(a) * r;
        if (i === 0) target.moveTo(rx, ry);
        else target.lineTo(rx, ry);
      }
      target.closePath();
    };

    drawPoly(ctx, 32);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Inner star accent
    drawPoly(ctx, 16);
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Seam groove in bump map
    drawPoly(bCtx, 33);
    bCtx.strokeStyle = '#2A2A2A';
    bCtx.lineWidth = 4;
    bCtx.stroke();
  }

  const map = configureColorTexture(canvas, maxAniso);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.needsUpdate = true;
  return { map, bumpMap };
}
