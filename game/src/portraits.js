// Portraits with moods: you (the card sharp Pip) and the 24 rivals. mood: 'calm' | 'glee' | 'worry' | 'smug'.

export const PLAYER_LOOK = { skin: '#f0c095', hair: '#c4501e', hat: 'none', coat: '#2a6a8a', beard: false, glasses: false, freckles: true };

function oval(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Head and shoulders centred on x, face at y, scale s (about the head height). */
export function drawPortrait(ctx, look, x, y, s, mood) {
  ctx.save();
  // shoulders and coat
  ctx.beginPath();
  ctx.moveTo(x - s * 0.95, y + s * 1.2);
  ctx.quadraticCurveTo(x - s * 0.9, y + s * 0.55, x - s * 0.3, y + s * 0.5);
  ctx.lineTo(x + s * 0.3, y + s * 0.5);
  ctx.quadraticCurveTo(x + s * 0.9, y + s * 0.55, x + s * 0.95, y + s * 1.2);
  ctx.closePath();
  ctx.fillStyle = look.coat;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - s * 0.18, y + s * 0.5);
  ctx.lineTo(x, y + s * 0.85);
  ctx.lineTo(x + s * 0.18, y + s * 0.5);
  ctx.fillStyle = '#f4ecd8';
  ctx.fill();
  // neck, back hair, head
  ctx.fillStyle = look.skin;
  ctx.fillRect(x - s * 0.13, y + s * 0.25, s * 0.26, s * 0.3);
  oval(ctx, x, y - s * 0.08, s * 0.46, s * 0.5, look.hair);
  oval(ctx, x, y, s * 0.4, s * 0.47, look.skin);
  oval(ctx, x - s * 0.4, y + s * 0.02, s * 0.07, s * 0.11, look.skin);
  oval(ctx, x + s * 0.4, y + s * 0.02, s * 0.07, s * 0.11, look.skin);
  // fringe
  ctx.beginPath();
  ctx.moveTo(x - s * 0.42, y - s * 0.05);
  ctx.quadraticCurveTo(x - s * 0.35, y - s * 0.55, x + s * 0.05, y - s * 0.5);
  ctx.quadraticCurveTo(x + s * 0.45, y - s * 0.45, x + s * 0.42, y - s * 0.05);
  ctx.quadraticCurveTo(x + s * 0.2, y - s * 0.32, x - s * 0.05, y - s * 0.28);
  ctx.quadraticCurveTo(x - s * 0.3, y - s * 0.25, x - s * 0.42, y - s * 0.05);
  ctx.fillStyle = look.hair;
  ctx.fill();
  if (look.beard) {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.38, y + s * 0.05);
    ctx.quadraticCurveTo(x, y + s * 0.75, x + s * 0.38, y + s * 0.05);
    ctx.quadraticCurveTo(x, y + s * 0.3, x - s * 0.38, y + s * 0.05);
    ctx.fillStyle = look.hair;
    ctx.fill();
  }
  drawFace(ctx, x, y, s, mood, look);
  drawHat(ctx, look.hat, x, y, s);
  ctx.restore();
}

function drawFace(ctx, x, y, s, mood, look) {
  const ink = '#2a1a10';
  ctx.strokeStyle = ink;
  ctx.lineCap = 'round';
  ctx.lineWidth = s * 0.045;
  // brows
  const browTilt = { calm: 0, glee: -0.04, worry: 0.08, smug: -0.06 }[mood] ?? 0;
  for (const d of [-1, 1]) {
    ctx.beginPath();
    const lift = mood === 'worry' ? -d * browTilt : d * browTilt;
    ctx.moveTo(x + d * s * 0.26, y - s * 0.17 + lift * s);
    ctx.lineTo(x + d * s * 0.08, y - s * 0.17 - lift * s);
    ctx.stroke();
  }
  // eyes
  for (const d of [-1, 1]) {
    if (mood === 'glee') {
      ctx.beginPath();
      ctx.arc(x + d * s * 0.16, y - s * 0.04, s * 0.06, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      oval(ctx, x + d * s * 0.16, y - s * 0.05, s * 0.07, mood === 'smug' ? s * 0.04 : s * 0.075, '#fffdf4');
      oval(ctx, x + d * s * 0.16 + (mood === 'smug' ? s * 0.02 : 0), y - s * 0.04, s * 0.035, mood === 'smug' ? s * 0.03 : s * 0.045, ink);
    }
  }
  if (look.glasses) {
    ctx.lineWidth = s * 0.025;
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(x + d * s * 0.16, y - s * 0.05, s * 0.11, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x - s * 0.05, y - s * 0.05);
    ctx.lineTo(x + s * 0.05, y - s * 0.05);
    ctx.stroke();
  }
  if (look.freckles) {
    for (const [fx, fy] of [[-0.22, 0.1], [-0.16, 0.13], [0.16, 0.13], [0.22, 0.1]]) oval(ctx, x + fx * s, y + fy * s, s * 0.012, s * 0.012, '#b06a3a');
  }
  // cheeks and nose
  oval(ctx, x - s * 0.25, y + s * 0.13, s * 0.07, s * 0.04, 'rgba(230,90,80,0.35)');
  oval(ctx, x + s * 0.25, y + s * 0.13, s * 0.07, s * 0.04, 'rgba(230,90,80,0.35)');
  ctx.lineWidth = s * 0.035;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.0);
  ctx.quadraticCurveTo(x + s * 0.05, y + s * 0.1, x - s * 0.01, y + s * 0.12);
  ctx.stroke();
  // mouth
  ctx.lineWidth = s * 0.045;
  ctx.beginPath();
  if (mood === 'glee') {
    ctx.moveTo(x - s * 0.15, y + s * 0.22);
    ctx.quadraticCurveTo(x, y + s * 0.42, x + s * 0.15, y + s * 0.22);
    ctx.closePath();
    ctx.fillStyle = '#7a1e24';
    ctx.fill();
    ctx.stroke();
  } else if (mood === 'worry') {
    ctx.moveTo(x - s * 0.12, y + s * 0.3);
    ctx.quadraticCurveTo(x, y + s * 0.2, x + s * 0.12, y + s * 0.3);
    ctx.stroke();
  } else if (mood === 'smug') {
    ctx.moveTo(x - s * 0.12, y + s * 0.25);
    ctx.quadraticCurveTo(x + s * 0.05, y + s * 0.3, x + s * 0.16, y + s * 0.18);
    ctx.stroke();
  } else {
    ctx.moveTo(x - s * 0.1, y + s * 0.25);
    ctx.quadraticCurveTo(x, y + s * 0.29, x + s * 0.1, y + s * 0.25);
    ctx.stroke();
  }
}

function drawHat(ctx, hat, x, y, s) {
  ctx.fillStyle = '#1c1a22';
  if (hat === 'tophat') {
    ctx.fillRect(x - s * 0.55, y - s * 0.46, s * 1.1, s * 0.09);
    ctx.fillRect(x - s * 0.32, y - s * 0.98, s * 0.64, s * 0.54);
    ctx.fillStyle = '#a8321e';
    ctx.fillRect(x - s * 0.32, y - s * 0.56, s * 0.64, s * 0.08);
  } else if (hat === 'cap') {
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.4, s * 0.44, s * 0.22, 0, Math.PI, 0);
    ctx.fillStyle = '#3a5a2a';
    ctx.fill();
    ctx.fillRect(x - s * 0.1, y - s * 0.42, s * 0.62, s * 0.07);
  } else if (hat === 'band') {
    ctx.fillStyle = '#d8a020';
    ctx.fillRect(x - s * 0.41, y - s * 0.34, s * 0.82, s * 0.08);
  } else if (hat === 'beret') {
    ctx.beginPath();
    ctx.ellipse(x - s * 0.08, y - s * 0.42, s * 0.48, s * 0.17, -0.15, 0, Math.PI * 2);
    ctx.fillStyle = '#7a1e2a';
    ctx.fill();
  }
}
