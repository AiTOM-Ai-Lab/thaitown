// polish.js｜文字與標點優化（螢幕用）。列印前還原，列印後再套用，讓列印維持 7539b27 原樣。
(function(){
  const KEEP = ['更多人', '貼文基準'];
  const PUNCT = /[，。、；：？！「」『』（）《》〈〉【】]/;
  let applied = [];
  function textNodes(root){
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const out = []; let n;
    while ((n = w.nextNode())) out.push(n);
    return out;
  }
  function wrapPhrase(phrase){
    let found = false;
    const roots = [...document.querySelectorAll('main p, main h1, main h2, main h3, main li, main .foot, main .fline, main .takeaway, main .dek, main div')];
    for (const root of roots) {
      if (root.closest('#p26') || root.closest('dialog')) continue;
      if ([...root.children].some(c => /^(P|H1|H2|H3|DIV|UL|FIGURE)$/.test(c.tagName))) continue;
      let guard = 0;
      while (guard++ < 10) {
        const nodes = textNodes(root).filter(tn => !tn.parentElement.closest('.tp-keep'));
        let all = ''; const map = [];
        for (const tn of nodes) { for (let i = 0; i < tn.data.length; i++) { all += tn.data[i]; map.push([tn, i]); } }
        const at = all.indexOf(phrase);
        if (at < 0) break;
        const [sn, si] = map[at]; const [en, ei] = map[at + phrase.length - 1];
        const r = document.createRange(); r.setStart(sn, si); r.setEnd(en, ei + 1);
        const sp = document.createElement('span'); sp.className = 'tp-keep';
        try { r.surroundContents(sp); } catch (e) { sp.appendChild(r.extractContents()); r.insertNode(sp); }
        applied.push(sp); found = true;
      }
    }
    return found;
  }
  function trimPairs(){
    // ？」（以及 ！』）在 halt 下仍佔兩個全形寬，固定收掉前一個標點的半字寬。
    // 不依畫面量測，避免隱藏頁或列印後回來時漏套。
    const chars = [];
    for (const sec of document.querySelectorAll('main>section')) {
      if (sec.id === 'p26') continue;
      for (const tn of textNodes(sec)) {
        if (tn.parentElement.closest('svg') || tn.parentElement.closest('dialog')) continue;
        for (let i = 0; i < tn.data.length; i++) chars.push({ tn, i, c: tn.data[i] });
      }
    }
    const jobs = [];
    for (let k = 0; k < chars.length - 1; k++) {
      const a = chars[k], b = chars[k + 1];
      if (/[？！]/.test(a.c) && /[」』）]/.test(b.c)) jobs.push(a);
    }
    const byNode = new Map();
    for (const a of jobs) {
      if (!byNode.has(a.tn)) byNode.set(a.tn, []);
      byNode.get(a.tn).push(a);
    }
    for (const list of byNode.values()) {
      list.sort((x, y) => y.i - x.i);
      for (const a of list) {
        const r = document.createRange(); r.setStart(a.tn, a.i); r.setEnd(a.tn, a.i + 1);
        const sp = document.createElement('span'); sp.className = 'tp-trim';
        r.surroundContents(sp);
        applied.push(sp);
      }
    }
    return jobs.length;
  }
  function apply(){
    if (applied.length) return;
    for (const p of KEEP) wrapPhrase(p);
    // 不再壓縮相鄰標點，停止 tp-trim。
  }
  function unwrap(){
    for (const sp of applied) {
      const parent = sp.parentNode; if (!parent) continue;
      while (sp.firstChild) parent.insertBefore(sp.firstChild, sp);
      sp.remove();
      parent.normalize();
    }
    applied = [];
  }

  let arrowSaved = null;
  function hideArrowsForPrint(){
    if (arrowSaved) return;
    arrowSaved = [];
    for (const sp of [...document.querySelectorAll('span.tp-arrow')]) {
      const parent = sp.parentNode;
      const tn = document.createTextNode(sp.textContent);
      parent.replaceChild(tn, sp);
      arrowSaved.push(sp);
    }
    for (const a of document.querySelectorAll('a.ipEntry, a.ipEnd')) a.normalize();
  }
  function showArrowsAfterPrint(){
    if (!arrowSaved) return;
    const spans = arrowSaved.slice();
    arrowSaved = null;
    for (const a of document.querySelectorAll('a.ipEntry, a.ipEnd')) {
      if (a.querySelector('.tp-arrow')) continue;
      const w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT); let n;
      let done = false;
      while ((n = w.nextNode()) && !done) {
        const i = n.data.search(/[↘↗]/);
        if (i < 0) continue;
        const sp = spans.shift();
        if (!sp) break;
        const start = (i > 0 && n.data[i - 1] === ' ') ? i - 1 : i;
        const r = document.createRange(); r.setStart(n, start); r.setEnd(n, i + 1);
        r.surroundContents(sp);
        done = true;
      }
    }
  }
  function start(){ apply(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.addEventListener('load', () => { if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { unwrap(); apply(); }); });
  window.addEventListener('beforeprint', () => { unwrap(); hideArrowsForPrint(); }, true);
  window.addEventListener('afterprint', () => { showArrowsAfterPrint(); apply(); });
  if (window.matchMedia) {
    const mq = window.matchMedia('print');
    const onChange = e => { if (e.matches) { unwrap(); hideArrowsForPrint(); } else { showArrowsAfterPrint(); apply(); } };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
  }
})();
