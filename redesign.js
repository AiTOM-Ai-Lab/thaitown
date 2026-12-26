// 共用：D1 斷行＋D2 眉標。只加 <wbr> 與 nowrap 包裝，不改任何文字。
window.__rdD1 = function(){
  const sel = 'main p, main h1, main h2, main h3, main li, main .lead, main .slogan, main .foot, main strong, main .takeaway, main .fline, main .dek, main .nineline, main .nside p, main .next16 span, main .kbottom div, main small, main figcaption, main .premise, main .finalnote, main .mega, main .by, main .line16 span';
  const els = [...document.querySelectorAll(sel)].filter(e=>!e.closest('#p26') && !e.closest('dialog'));
  const punct = /[，。？！；：、）」』》〉】]/;
  for (const el of els) {
    if (el.dataset.rdD1) continue; el.dataset.rdD1='1';
    let walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let nodes=[]; let n; while((n=walker.nextNode())) nodes.push(n);
    for (const tn of nodes) {
      const t = tn.textContent; const frag = document.createDocumentFragment(); let buf='';
      for (let i=0;i<t.length;i++) {
        buf += t[i];
        if (punct.test(t[i])) {
          while (i+1<t.length && /[」』）」，。？！；：、]/.test(t[i+1])) { i++; buf+=t[i]; }
          frag.appendChild(document.createTextNode(buf)); buf='';
          if (i < t.length-1) frag.appendChild(document.createElement('wbr'));
        }
      }
      if (buf) frag.appendChild(document.createTextNode(buf));
      tn.parentNode.replaceChild(frag, tn);
    }
    const isL=c=>/[0-9A-Za-z%％–\-]/.test(c), isC=c=>/[\u3400-\u9fff]/.test(c);
    walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); nodes=[]; while((n=walker.nextNode())) nodes.push(n);
    for (const tn of nodes) {
      const t=tn.textContent; const mark=new Array(t.length).fill(false);
      for (let i=0;i<t.length;i++) {
        if (!isL(t[i])) continue;
        let j=i; while(j+1<t.length && (isL(t[j+1]) || (t[j+1]===' ' && j+2<t.length && isL(t[j+2])))) j++;
        let s0=i, e0=j;
        let L=i-1; if (L>=0 && t[L]===' ') L--; if (L>=0 && isC(t[L])) s0=L;
        let R=j+1; if (R<t.length && t[R]===' ') R++; while (R<t.length && isC(t[R])) { e0=R; R++; }
        if (s0!==i || e0!==j) for (let q=s0;q<=e0;q++) mark[q]=true;
        i=j;
      }
      if (!mark.some(Boolean)) continue;
      const frag=document.createDocumentFragment(); let q=0;
      while(q<t.length){ let r=q; while(r+1<t.length && mark[r+1]===mark[q]) r++;
        const seg=t.slice(q,r+1);
        if (mark[q]) { const sp=document.createElement('span'); sp.style.whiteSpace='nowrap'; sp.classList.add('rd-nw'); sp.textContent=seg; frag.appendChild(sp);} else frag.appendChild(document.createTextNode(seg));
        q=r+1; }
      tn.parentNode.replaceChild(frag, tn);
    }
    walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); nodes=[]; while((n=walker.nextNode())) nodes.push(n);
    const isP = c => /[，。？！；：、）」』》〉】]/.test(c);
    const isW = c => /[\u3400-\u9fff0-9A-Za-z%％]/.test(c);
    const isC2 = c => /[\u3400-\u9fff]/.test(c);
    for (const tn of nodes) {
      const t=tn.textContent;
      if (!/[\u3400-\u9fff0-9A-Za-z%％][，。？！；：、）」』》〉】]/.test(t)) continue;
      // group: optional preceding CJK + char + punctuation run, kept nowrap
      const groups=[]; let i=0;
      while (i<t.length) {
        if (isW(t[i]) && i+1<t.length && isP(t[i+1])) {
          let j=i+1; while (j+1<t.length && isP(t[j+1])) j++;
          let s0=i;
          if (i-1>=0 && isC2(t[i-1]) && isC2(t[i]) && !(groups.length && groups[groups.length-1].g && groups[groups.length-1].end===i-1)) s0=i-1;
          // if previous group ends right before s0 and is plain text, trim it
          if (s0===i-1 && groups.length) { const prev=groups[groups.length-1]; if(!prev.g && prev.text.endsWith(t[i-1])) { prev.text=prev.text.slice(0,-1); } }
          groups.push({g:true, text:t.slice(s0,j+1), end:j});
          i=j+1;
        } else { 
          if (groups.length && !groups[groups.length-1].g) groups[groups.length-1].text += t[i]; else groups.push({g:false, text:t[i]});
          i++;
        }
      }
      const frag=document.createDocumentFragment();
      for (const g of groups) { if(!g.text) continue; if(g.g){ const sp=document.createElement('span'); sp.style.whiteSpace='nowrap'; sp.classList.add('rd-nw'); sp.textContent=g.text; frag.appendChild(sp);} else frag.appendChild(document.createTextNode(g.text)); }
      tn.parentNode.replaceChild(frag, tn);
    }
    el.style.wordBreak='keep-all'; el.style.lineBreak='strict'; el.style.overflowWrap='break-word'; el.style.minWidth='0';
    let gp=el.parentElement; while(gp && gp!==document.body){ gp.style.minWidth='0'; gp=gp.parentElement; }
  }
  // D2
  const e = document.querySelector('#p20 .eyebrow');
  if (e && !e.dataset.rdD2) { e.dataset.rdD2='1';
    const t = e.firstChild;
    if (t && t.nodeType===3) { const idx = t.textContent.indexOf('三版擇一'); if (idx>0) { const w=document.createElement('wbr'); const after=t.splitText(idx); t.parentNode.insertBefore(w, after); } }
  }
};
window.__redesign = function(){
  window.__rdD1();
  // Loop 3｜閱讀模式：把段落第一句包成 .rd-lead（只加標記，不改文字）
  const sels = '#p3 .nside p, #p10 .words p, #p11 .words p, #p13 .igReason p, #p14 .instext p, #p16 .jobs p, #p17 .ninebody p, #p21 .krow p, #p21 .kbottom div, #p22 .ninebody p, #p23 .units p';
  for (const el of document.querySelectorAll(sels)) {
    if (el.dataset.rdLead) continue;
    // 找到第一個「。」且後面還有內容的位置（跨文字節點）
    const nodes=[]; const w=document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while((n=w.nextNode())) nodes.push(n);
    const full=nodes.map(x=>x.textContent).join('');
    const k=full.indexOf('。');
    if (k<0 || k>=full.length-2 || k>34) continue;
    let acc=0, target=null, off=0;
    for (const tn of nodes){ if (acc+tn.textContent.length> k){ target=tn; off=k-acc; break;} acc+=tn.textContent.length; }
    if(!target) continue;
    const r=document.createRange(); r.setStart(el,0); r.setEnd(target, off+1);
    const span=document.createElement('span'); span.className='rd-lead';
    span.appendChild(r.extractContents());
    el.insertBefore(span, el.firstChild);
    el.dataset.rdLead='1';
  }
  // Loop 4｜p20 眉標：「每版 36 則」不拆行（只包 span，不改文字）
  const eb = document.querySelector('#p20 .eyebrow');
  if (eb && !eb.dataset.rdNowrap) {
    const w=document.createTreeWalker(eb, NodeFilter.SHOW_TEXT); let n;
    while((n=w.nextNode())){
      const i=n.textContent.indexOf('三版擇一');
      if(i>=0){ const r=document.createRange(); r.setStart(n,i); r.setEnd(n,n.textContent.length); const s=document.createElement('span'); s.style.whiteSpace='nowrap'; s.classList.add('rd-nw'); r.surroundContents(s); break; }
    }
    eb.dataset.rdNowrap='1';
  }
  // Loop 4｜數字強調：內文中的百分比、倍數、則數等數字包成 .rd-num（只包 span，不改文字）
  const numSel = '#p3 .nside p, #p3 .nside strong, #p13 small, #p19 .nineline, #p19 .next16 span, #p21 .krow p, #p21 .kbottom div, #p22 .ninebody p, #p22 .ninebody strong, #p24 .qfoot div, #p5 .lead';
  for (const el of document.querySelectorAll(numSel)) {
    if (el.dataset.rdNum) continue;
    const w=document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const ns=[]; let n;
    while((n=w.nextNode())) ns.push(n);
    for (const tn of ns) {
      if (tn.parentElement.closest('.rd-num')) continue;
      const t=tn.textContent; const re=/\d+(?:\.\d+)?(?:[–\-]\d+(?:\.\d+)?)?\s*(?:%|％|萬份|萬則|則|支|份|天|秒|倍)?/g;
      if(!re.test(t)) continue;
      const frag=document.createDocumentFragment(); let last=0; re.lastIndex=0; let m;
      while((m=re.exec(t))){
        if(m.index>last) frag.appendChild(document.createTextNode(t.slice(last,m.index)));
        const s=document.createElement('span'); s.className='rd-num'; s.textContent=m[0]; frag.appendChild(s); last=m.index+m[0].length;
      }
      if(last<t.length) frag.appendChild(document.createTextNode(t.slice(last)));
      tn.parentNode.replaceChild(frag, tn);
    }
    el.dataset.rdNum='1';
  }

  // Loop 5｜320px：小數點被拆成獨立文字節點時，只把「28」「.」「6%」合成一個不換行片段；
  // 行尾不換行片段後面若緊接標點，把片段最後兩個字與標點合成短的不換行片段，避免標點落在行首（只動標記，不改文字）
  for (const sp of [...document.querySelectorAll('main .rd-num')]) {
    const nx = sp.nextSibling;
    if (!(nx && nx.nodeType===3 && nx.textContent==='.' && nx.nextSibling)) continue;
    let tail = nx.nextSibling, inner = null;
    if (tail.nodeType===1 && tail.classList.contains('rd-num')) inner = tail;
    else if (tail.nodeType===1 && tail.firstChild && tail.firstChild.nodeType===1 && tail.firstChild.classList.contains('rd-num')) inner = tail.firstChild;
    if (!inner) continue;
    const host=document.createElement('span'); host.style.whiteSpace='nowrap'; host.classList.add('rd-nw');
    sp.parentNode.insertBefore(host, sp);
    host.appendChild(sp); host.appendChild(nx); host.appendChild(inner);
  }
  for (const nx of document.querySelectorAll('main span[style*="nowrap"]')) {
    const after = nx.nextSibling;
    if (!(after && after.nodeType===3 && /^[，。？！；：、）」』》〉】]/.test(after.textContent))) continue;
    if (nx.querySelector('span[style*="nowrap"]')) continue;
    const m = after.textContent.match(/^[，。？！；：、）」』》〉】]+/)[0];
    const last = nx.lastChild;
    if (nx.textContent.replace(/\s/g,'').length<=6) { nx.appendChild(document.createTextNode(m)); after.textContent = after.textContent.slice(m.length); continue; }
    if (!last || last.nodeType!==3 || last.textContent.trim().length<2) continue;
    const t = last.textContent; const cut = t.length-2;
    const host=document.createElement('span'); host.style.whiteSpace='nowrap'; host.classList.add('rd-nw');
    host.textContent = t.slice(cut) + m;
    last.textContent = t.slice(0, cut);
    nx.parentNode.insertBefore(host, nx.nextSibling);
    after.textContent = after.textContent.slice(m.length);
  }
};

// RD-07｜列印維持 7539b27 原樣：列印前暫時拿掉 redesign.js 加上的 <wbr>、span 包裝與行內樣式，列印後原樣還原。螢幕畫面不受影響。
(function(){
  let saved = null;
  const PROPS = ['white-space', 'word-break', 'line-break', 'overflow-wrap', 'min-width'];
  const depth = el => { let d = 0; while ((el = el.parentElement)) d++; return d; };
  // 合併相鄰文字節點，但不丟棄節點：被併入的節點先取出保存，還原時放回原位並還原文字。
  function merge(parent){
    let n = parent.firstChild;
    while (n) {
      const nx = n.nextSibling;
      if (n.nodeType === 3 && nx && nx.nodeType === 3) {
        saved.merges.push([n, n.data, nx, nx.data]);
        n.data = n.data + nx.data;
        parent.removeChild(nx);
        continue;
      }
      n = nx;
    }
  }
  function before(){
    if (saved) return;
    saved = { wbr: [], spans: [], styles: [], merges: [], parents: new Set() };
    for (const w of [...document.querySelectorAll('wbr')]) {
      const parent = w.parentNode;
      saved.wbr.push([w, parent, w.nextSibling]);
      w.remove();
      saved.parents.add(parent);
    }
    const spans = [...document.querySelectorAll('span.rd-nw, span.rd-lead, span.rd-num')].sort((a, b) => depth(b) - depth(a));
    for (const sp of spans) {
      const parent = sp.parentNode; if (!parent) continue;
      const mark = sp.nextSibling;
      const kids = [...sp.childNodes];
      for (const k of kids) parent.insertBefore(k, sp);
      saved.spans.push([sp, parent, mark, kids]);
      sp.remove();
      saved.parents.add(parent);
    }
    for (const parent of saved.parents) merge(parent);
    for (const el of document.querySelectorAll('[data-rd-d1],[data-rd-d2],[data-rd-lead],[data-rd-num],[data-rd-nowrap]')) {
      saved.styles.push([el, null, [...el.attributes].map(a => [a.name, a.value])]);
      for (const a of [...el.attributes]) if (a.name.startsWith('data-rd-')) el.removeAttribute(a.name);
    }
    for (const el of document.querySelectorAll('[style]')) {
      const hit = PROPS.filter(p => el.style.getPropertyValue(p));
      if (!hit.length) continue;
      const rec = [el, []];
      for (const p of hit) {
        rec[1].push([p, el.style.getPropertyValue(p), el.style.getPropertyPriority(p)]);
        el.style.removeProperty(p);
      }
      if (!el.getAttribute('style')) el.removeAttribute('style');
      saved.styles.push(rec);
    }
  }
  function after(){
    if (!saved) return;
    for (const [el, props, attrs] of saved.styles) {
      if (props) for (const [p, v, pr] of props) el.style.setProperty(p, v, pr);
      if (attrs) {
        for (const at of [...el.attributes]) el.removeAttribute(at.name);
        for (const [n, v] of attrs) el.setAttribute(n, v);
      }
    }
    for (const [n, nd, nx, nxd] of [...saved.merges].reverse()) {
      n.data = nd;
      nx.data = nxd;
      n.parentNode.insertBefore(nx, n.nextSibling);
    }
    for (const [sp, parent, mark, kids] of [...saved.spans].reverse()) {
      parent.insertBefore(sp, mark && mark.parentNode === parent ? mark : null);
      for (const k of kids) sp.appendChild(k);
    }
    for (const [w, parent, mark] of saved.wbr) {
      parent.insertBefore(w, mark && mark.parentNode === parent ? mark : null);
    }
    saved = null;
  }
  window.addEventListener('beforeprint', before);
  window.addEventListener('afterprint', after);
  if (window.matchMedia) {
    const mq = window.matchMedia('print');
    const onChange = e => { if (e.matches) before(); else after(); };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
  }
})();
