// ================= FACES for the 2019 crew and MASA staff: painted to match the 2017 photos (24x30 RGB) =================
// Thommas, Marcus and Meshach weren't in the 2017 video, so their faces are painted in the same framing and soft style.
{
  const paint = (o) => {
    const c = document.createElement('canvas'); c.width = 24; c.height = 30; const g = c.getContext('2d');
    g.fillStyle = o.bg; g.fillRect(0, 0, 24, 30);
    const sk = o.skin, hr = o.hair;
    // neck and shoulders
    g.fillStyle = o.shade; g.fillRect(8, 26, 8, 4); g.fillStyle = o.top || '#e9ecef'; g.fillRect(0, 28, 24, 2); g.fillRect(3, 27, 18, 1);
    // head
    g.fillStyle = sk; g.beginPath(); g.ellipse(12, 17, 7.6, 10, 0, 0, Math.PI * 2); g.fill();
    // ears
    g.beginPath(); g.ellipse(4.3, 18, 1.3, 2.2, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(19.7, 18, 1.3, 2.2, 0, 0, Math.PI * 2); g.fill();
    // soft light from the left, shadow on the right and under the chin
    const sh = g.createLinearGradient(5, 0, 20, 0); sh.addColorStop(0, 'rgba(255,255,255,0.12)'); sh.addColorStop(0.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.22)');
    g.fillStyle = sh; g.beginPath(); g.ellipse(12, 17, 7.6, 10, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.ellipse(12, 26.5, 5.5, 1.6, 0, 0, Math.PI * 2); g.fill();
    // hair
    g.fillStyle = hr; o.hairShape(g);
    // brows, eyes, nose, mouth
    g.fillStyle = o.brow || hr; g.fillRect(7, 15, 4, 1); g.fillRect(13, 15, 4, 1);
    g.fillStyle = '#f2efe9'; g.fillRect(7, 17, 4, 2); g.fillRect(13, 17, 4, 2);
    g.fillStyle = o.eye || '#3b2a20'; g.fillRect(8, 17, 2, 2); g.fillRect(14, 17, 2, 2);
    g.fillStyle = 'rgba(0,0,0,0.85)'; g.fillRect(9, 17, 1, 1); g.fillRect(15, 17, 1, 1);
    if (o.glasses) { g.strokeStyle = o.glasses; g.lineWidth = 0.8; g.strokeRect(6.4, 16.2, 5.2, 3.6); g.strokeRect(12.4, 16.2, 5.2, 3.6); g.beginPath(); g.moveTo(11.6, 17.5); g.lineTo(12.4, 17.5); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(12, 19, 1, 3); g.fillRect(11, 22, 3, 1);
    g.fillStyle = o.lip || 'rgba(120,50,40,0.75)'; g.fillRect(9, 24, 6, 1); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(10, 25, 4, 1);
    if (o.beard) { g.fillStyle = o.beard; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(12, 24.5, 6, 3.6, 0, 0, Math.PI); g.fill(); g.globalAlpha = 1; }
    if (o.freckles) { g.fillStyle = 'rgba(170,90,50,0.6)'; for (const [x, y] of [[8, 20], [10, 21], [14, 21], [16, 20], [9, 22], [15, 22]]) g.fillRect(x, y, 1, 1); }
    if (o.extra) o.extra(g);
    // a touch of noise so it sits with the real photos
    const im = g.getImageData(0, 0, 24, 30), d = im.data; let bin = '';
    for (let i = 0; i < 24 * 30; i++) { const n = (hash(i % 24, Math.floor(i / 24) + 7) - 0.5) * 10; for (let k = 0; k < 3; k++) bin += String.fromCharCode(clamp(Math.round(d[i * 4 + k] + n), 0, 255)); }
    return { w: 24, h: 30, d: btoa(bin), hair: o.hairHex, skin: o.skinHex };
  };
  const shortHair = (g) => { g.beginPath(); g.ellipse(12, 9.5, 8.2, 6, 0, Math.PI, Math.PI * 2); g.fill(); g.fillRect(4, 9, 16, 3); g.fillRect(4, 9, 2, 6); g.fillRect(18, 9, 2, 6); };
  const messyHair = (g) => { shortHair(g); for (const [x, y] of [[5, 5], [9, 3], [13, 3], [17, 5], [7, 12], [15, 12], [11, 12]]) g.fillRect(x, y, 2, 2); };
  const sidePart = (g) => { shortHair(g); g.fillRect(4, 8, 9, 5); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(7, 6, 6, 1); };
  const buzz = (g) => { g.beginPath(); g.ellipse(12, 10.5, 7.8, 4.6, 0, Math.PI, Math.PI * 2); g.fill(); g.fillRect(4.6, 10, 14.8, 1.5); };
  Object.assign(FACES, {
    thommas: paint({ bg: '#cf7a3a', skin: '#efc3a4', skinHex: '#efc3a4', shade: '#c99a7c', hair: '#c4561c', hairHex: '#c4561c', hairShape: messyHair, eye: '#3e6b2a', freckles: true, top: '#ffffff' }),
    marcus: paint({ bg: '#5b7f86', skin: '#f0c9a8', skinHex: '#f0c9a8', shade: '#c9a384', hair: '#d8bd62', hairHex: '#d8bd62', hairShape: sidePart, eye: '#2f5e8c', glasses: '#2b2b2b', top: '#ffffff' }),
    meshach: paint({ bg: '#3b2a4a', skin: '#5a3a26', skinHex: '#5a3a26', shade: '#3e2618', hair: '#120c0c', hairHex: '#120c0c', hairShape: buzz, eye: '#1a0f0a', brow: '#0a0606', lip: 'rgba(60,25,20,0.9)', beard: '#1a1010', top: '#8e24aa' }),
    masa: paint({ bg: '#2c3e50', skin: '#e6b99a', skinHex: '#e6b99a', shade: '#b88d70', hair: '#a7a9ac', hairHex: '#a7a9ac', hairShape: sidePart, eye: '#4a3a30', glasses: '#90a4ae', top: '#283593' }),
    anchor: paint({ bg: '#22346a', skin: '#e9be9c', skinHex: '#e9be9c', shade: '#bf9375', hair: '#4a2e1c', hairHex: '#4a2e1c', hairShape: sidePart, eye: '#3a2a20', top: '#1e3a8a' }),
    olly: paint({ bg: '#4a4a52', skin: '#f1c6a0', skinHex: '#f1c6a0', shade: '#c99a7c', hair: '#6d4c41', hairHex: '#6d4c41', hairShape: messyHair, eye: '#4a3a30', top: '#ff9800' })
  });
  Object.assign(CREW_PAL, {
    thommas: { h: '#e0702a', s: '#f6cfb0', c: '#ff7043' }, marcus: { h: '#e0c76b', s: '#f4caa6', c: '#26a69a' },
    meshach: { h: '#140e0c', s: '#5c3a24', c: '#8e24aa', w: '#e8ecf2' }, olly: { h: '#6d4c41', s: '#f1c6a0', c: '#ff9800', w: '#ffb74d', g: '#e65100' }
  });
  for (const id of ['thommas', 'marcus', 'meshach', 'olly']) if (!SPR[id]) SPR[id] = buildCrew(id);
}
