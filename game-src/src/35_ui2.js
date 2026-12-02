// ================= 2019 UI: speakers and the crew status screen =================
Object.assign(SPK, { thommas: ['Thommas M.', 'thommas'], marcus: ['Marcus K.', 'marcus'], meshach: ['Meshach', 'meshach'], olly: ['Olly Voss', 'olly'], recorder: ['FLIGHT RECORDER', null] });
Object.assign(NAME_COL, { thommas: '#ffab91', marcus: '#80cbc4', meshach: '#ce93d8', olly: '#ffcc80', recorder: '#ff9800' });
const NAME2 = { thommas: 'Thommas', marcus: 'Marcus', meshach: 'Meshach', callum: 'Callum' };
const STATUS_COL = { alive: '#5cff5c', sleeping: '#5cff5c', sneaking: '#5cff5c', hiding: '#5cff5c', unarmed: '#ffa726', awake: '#ffa726', 'knocked out': '#ff6b6b', 'in space': '#ffffff', unknown: '#ffffff', angry: '#ff6b6b' };
{
  const _drawBoard = UI.drawBoard;
  UI.drawBoard = function () {
    if (Story.ch !== 2) return _drawBoard.call(this);
    const B = this.board; if (!B) return;
    R(ctx, 0, 0, W, H, '#000');
    const rows = ['thommas', 'marcus', 'meshach', 'callum'];
    rows.forEach((id, i) => {
      const y = 4 + i * 38, s = C2.status[id] || 'alive';
      if (s === 'hidden') return;
      ctx.drawImage(SPR[id].portrait, 8, y + 2, 36, 27);
      const tint = s === 'unarmed' || s === 'awake' ? 'rgba(255,140,0,0.5)' : s === 'knocked out' ? 'rgba(255,0,0,0.45)' : null;
      if (tint) { ctx.fillStyle = tint; ctx.fillRect(8, y + 2, 36, 27); }
      const flash = B.hl === id && B.t < 1.2 && Math.floor(B.t * 8) % 2;
      if (!flash) txt('Status: ' + s, 52, y + 3, STATUS_COL[s] || '#fff', 11, 'left', '#000');
      txt(SPK[id][0], W - 8, y + 5, '#fff', 7, 'right');
      if (C2.anger[id] != null) {
        const a = C2.anger[id], col = a > 60 ? '#ff5252' : a > 30 ? '#ffd54f' : '#69f0ae';
        txt('Anger', W - 96, y + 18, '#9fa8da', 6.5); R(ctx, W - 70, y + 19, 62, 5, '#333'); R(ctx, W - 70, y + 19, 62 * a / 100, 5, col);
      }
      if (B.caption && B.hl === id) txt(B.caption, 60, y + 19, '#fff', 8);
    });
    const hc = C2.hull > 60 ? '#fff' : C2.hull > 30 ? '#ffa726' : '#ff5252';
    txt(`MASA Two: hull ${C2.hull}%`, 8, H - 20, hc, 7);
    txt('2019 saturn retrieval mission', W - 8, H - 11, '#fff', 7, 'right');
    if (B.title) txt(B.title, 8, H - 11, '#ffd54f', 7);
    if (B.t > 0.8 && Math.floor(B.t * 2) % 2) txt('tap / A', W / 2, H - 11, '#777', 6.5, 'center');
  };
}
