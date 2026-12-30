// 전체 보기: 버튼 하나로 풍경만 꽉 채운다. 전체 화면을 지원하지 않는 브라우저에서는 버튼과 글자만 숨긴다.
// body.full 은 숨긴 상태, body.peep 은 버튼이 잠깐 나온 상태. 숨기는 규칙은 index.html의 CSS에 있다.
export default function full({ edit }) {
  const $ = i => document.getElementById(i), B = document.body.classList, root = document.documentElement, btn = $('fs'), hint = $('fshint');
  const HOLD = 3000, TOP = 90, open = i => { const e = $(i); return !!e && !e.hidden; };
  const shownEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  let on = false, native = false, away = false, timer = 0, hintT = 0;

  /* 0시 앞뒤에는 도움말이 열린 채로 CSS에만 가려져 있을 수 있다 */
  const helping = () => open('help') && !((B.contains('show') || B.contains('tip')) && !B.contains('helpme'));
  /* 창이나 카드를 열어 둔 동안에는 버튼을 거두지 않는다 */
  const busy = () => open('nav') || open('side') || helping() || open('wish') && !$('wish').matches('.result,.view');
  const settle = () => { clearTimeout(timer); timer = setTimeout(() => busy() ? settle() : B.remove('peep'), HOLD); };
  const peep = () => { if (!on || edit()) return; B.add('peep'); hint.hidden = true; settle(); };

  const label = () => { btn.setAttribute('aria-pressed', on); btn.title = on ? '전체 보기 끝내기' : '전체 보기'; };
  const leaveNative = () => { if (shownEl()) try { (document.exitFullscreen || document.webkitExitFullscreen).call(document)?.catch?.(() => {}); } catch {} };
  function enter() {
    on = true; native = away = false; label();
    if (open('help')) $('helpx').click(); if (open('nav')) $('pick').click(); if (open('side')) $('own').click();
    B.remove('peep'); B.add('full');
    /* 거절되거나 지원하지 않아도 숨기기는 그대로 된다 */
    const ask = root.requestFullscreen || root.webkitRequestFullscreen;
    if (ask && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) try { ask.call(root, { navigationUI: 'hide' })?.catch?.(() => {}); } catch {}
    const touch = matchMedia('(pointer:coarse)').matches, how = B.contains('show') ? '끌면' : touch ? '톡 누르면' : '누르면';
    hint.textContent = `화면을 ${how} 버튼이 나와요` + (touch ? '' : '. 나가려면 Esc');
    hint.hidden = false; clearTimeout(hintT); hintT = setTimeout(() => hint.hidden = true, HOLD);
    $('c').focus({ preventScroll: true });
  }
  function leave() { on = native = false; label(); clearTimeout(timer); clearTimeout(hintT); hint.hidden = true; B.remove('full', 'peep'); leaveNative(); }
  const toggle = () => on ? leave() : enter();

  /* Esc나 뒤로 가기로 브라우저가 먼저 끝냈을 때. 들어가는 사이에 나갔으면 전체 화면도 되돌린다 */
  const changed = () => { if (shownEl()) { if (on) native = true; else leaveNative(); } else if (native) leave(); };
  document.addEventListener('fullscreenchange', changed); document.addEventListener('webkitfullscreenchange', changed);

  btn.onclick = () => { toggle(); btn.blur(); };
  addEventListener('keydown', e => {
    if (edit() || e.repeat || e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.code === 'KeyF') toggle();
    /* 열린 창이 있으면 Esc는 그 창을 닫는다. 그래서 다른 처리보다 먼저 본다 */
    else if (on && e.key === 'Escape') { if (helping()) $('helpx').click(); else if (!open('nav') && !open('side') && !open('wish')) leave(); }
    else if (e.key === 'Tab' || e.target.closest?.('header,footer,nav,#side')) peep();
  }, true);

  /* 톡 누르면 버튼이 나온다. 0시 앞뒤에는 톡 누르기가 불꽃이므로, 화면을 끌거나 조이스틱을 놓았을 때 나온다 */
  const taps = new Map(), UI = 'header,footer .bar,#act button,nav,#side';
  /* 조이스틱을 잡은 손가락은 다른 손가락의 톡 누르기를 막지 않는다 */
  addEventListener('pointerdown', e => {
    const stick = !!e.target.closest?.('#stick'), rest = [...taps.values()].filter(q => !q.stick);
    if (!stick) for (const q of rest) q.tap = false;
    taps.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp, stick, tap: !stick && !rest.length });
    if (e.target.closest?.(UI)) peep();
  }, true);
  addEventListener('pointermove', e => {
    const q = taps.get(e.pointerId); if (q && Math.hypot(e.clientX - q.x, e.clientY - q.y) >= 8) q.tap = false;
    /* 마우스는 위쪽 끝으로 가져갔을 때만. 방금 누른 버튼 위에 있을 때는 한 번 벗어난 뒤부터 센다 */
    if (!on || e.pointerType !== 'mouse' || e.buttons) return;
    if (e.clientY > TOP) away = true; else if (away) peep();
    if (B.contains('peep') && e.target.closest?.(UI)) settle();
  }, true);
  addEventListener('pointercancel', e => taps.delete(e.pointerId), true);
  addEventListener('pointerup', e => {
    const q = taps.get(e.pointerId); taps.delete(e.pointerId); if (!q || !on) return;
    const sky = e.target === $('c'), tap = q.tap && e.timeStamp - q.t <= 500;
    if (B.contains('show') ? !tap && (sky || q.stick) : tap && sky) peep();
  }, true);

  /* 0시 앞뒤에 걷거나 휠을 굴려 시점이 풀려도 나온다 */
  let freed = B.contains('free'); new MutationObserver(() => { const v = B.contains('free'); if (v !== freed && (freed = v)) peep(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  label(); btn.hidden = false;
}
