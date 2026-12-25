(function(){
'use strict';
/* ================= v1.6 layer =================
   D7: share-link image diet (auto, lossy copy only for the link)
   P0: Import JSON (home + editor) with live validation + example
   P0: line height / letter spacing / text case / shape corner px / image focus
   P0: background overlay tint colour
   P1: data-element-id + data-testid hooks, Cmd+D duplicate, arrow nudge,
       collapsible AI docs, present-mode page index
   All DOM-only: talks to the app through window.SWISS bridges only. */

function q(sel,root){return (root||document).querySelector(sel)}
function qa(sel,root){return Array.prototype.slice.call((root||document).querySelectorAll(sel))}
function mk(tag,cls,html){var n=document.createElement(tag);if(cls)n.className=cls;if(html!=null)n.innerHTML=html;return n}
function txtBtn(t){var b=mk('button');b.textContent=t;return b}
var lastToast=null;
function toast(msg){
  try{ if(window.SWISS&&window.SWISS.toast){window.SWISS.toast(msg);return} }catch(e){}
  if(lastToast)lastToast.remove();
  lastToast=mk('div','sw-v16-toast');
  lastToast.style.cssText='position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:10000;padding:9px 16px;background:#191918;color:#f5f2eb;border-radius:4px;font:600 12px/1.4 Inter,system-ui,sans-serif;box-shadow:0 8px 30px rgba(15,17,26,.4)';
  lastToast.textContent=msg;document.body.appendChild(lastToast);
  setTimeout(function(){if(lastToast){lastToast.remove();lastToast=null}},3200);
}
function hexToRgbStr(h){
  var m=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(h).trim());
  if(!m)return null;
  var s=m[1]; if(s.length===3)s=s[0]+s[0]+s[1]+s[1]+s[2]+s[2];
  return String(parseInt(s.slice(0,2),16))+','+String(parseInt(s.slice(2,4),16))+','+String(parseInt(s.slice(4,6),16));
}
function fmtK(n){ n=Math.round(n); if(n>=1000000)return (n/1000000).toFixed(1).replace(/\.0$/,'')+'M'; if(n>=1000)return Math.round(n/1000)+'K'; return String(n); }

/* ============ 1) SHARE-LINK IMAGE DIET (D7) ============ */
var WEBP=false;
try{var _cv=document.createElement('canvas');_cv.width=2;_cv.height=2;WEBP=_cv.toDataURL('image/webp',.8).indexOf('data:image/webp')===0}catch(e){WEBP=false}

function dietOne(dataUrl){
  return new Promise(function(resolve){
    var out=dataUrl;
    try{
      var str=String(dataUrl);
      if(str.indexOf('data:image/')!==0) return resolve(out);
      var img=new Image();
      img.onload=function(){
        try{
          var w=img.naturalWidth,h=img.naturalHeight;
          if(!w||!h) return resolve(out);
          var long=Math.max(w,h),target=1280;
          var scale=long>target?target/long:1;
          if(scale===1&&str.length<45000) return resolve(out);
          var cv=document.createElement('canvas');
          cv.width=Math.max(1,Math.round(w*scale));cv.height=Math.max(1,Math.round(h*scale));
          var cx=cv.getContext('2d');cx.drawImage(img,0,0,cv.width,cv.height);
          var cands=[],best=out;
          if(WEBP)cands.push(cv.toDataURL('image/webp',.8));
          cands.push(cv.toDataURL('image/jpeg',.74));
          for(var i=0;i<cands.length;i++){if(cands[i]&&cands[i].length<best.length)best=cands[i]}
          resolve(best);
        }catch(e){resolve(out)}
      };
      img.onerror=function(){resolve(out)};
      img.src=dataUrl;
    }catch(e){resolve(out)}
  });
}

window._swissDietLast={applied:false,n:0,before:0,after:0};
window._swissDiet=function(cb){
  var deck=null;
  try{deck=window.SWISS?window.SWISS.deck():null}catch(e){deck=null}
  if(!deck||!deck.slides||!deck.slides.length){cb(null);return}
  var jobs=[],charsBefore=0,charsAfter=0,n=0,touched=false;
  var handle=function(obj,key){
    var src=obj[key];
    if(typeof src==='string'&&src.indexOf('data:image/')===0&&src.length>45000){
      charsBefore+=src.length;
      jobs.push(dietOne(src).then(function(d){
        charsAfter+=d.length;
        if(d!==src){obj[key]=d;touched=true;n++}
      }));
    }
  };
  deck.slides.forEach(function(sl){
    if(sl.background&&sl.background.type==='image')handle(sl.background,'src');
    (sl.elements||[]).forEach(function(em){ if(em.kind==='image')handle(em,'src') });
  });
  if(!jobs.length){cb(null);return}
  Promise.all(jobs).then(function(){
    window._swissDietLast={applied:touched,n:n,before:charsBefore,after:charsAfter};
    cb(touched?deck:null);
  }).catch(function(){window._swissDietLast={applied:false,n:0,before:0,after:0};cb(null)});
};

/* ============ 2) IMPORT JSON ============ */
var IMG_DEMO='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" fill="#d8e3e5"/><rect x="24" y="24" width="352" height="212" fill="none" stroke="#191918" stroke-width="3"/><circle cx="330" cy="60" r="26" fill="#e8583f"/><text x="40" y="200" font-family="monospace" font-size="22" fill="#191918">PHOTO 400x260</text></svg>');
var EXAMPLE_JSON=[
'{',
'  "title": "Imported from JSON · 1-slide example",',
'  "theme": { "ink": "#191918", "muted": "#6f6b62", "paper": "#f5f2eb", "coral": "#e8583f", "yellow": "#efbd3c", "blue": "#8eafbf" },',
'  "slides": [',
'    {',
'      "title": "Cover",',
'      "background": { "type": "image", "overlay": 0.5, "overlayColor": "15,17,26", "src": "'+IMG_DEMO+'" },',
'      "notes": "Speaker notes (optional)",',
'      "elements": [',
'        { "kind": "text", "content": "Do less, but sharper", "x": 7, "y": 30, "w": 60, "h": 18,',
'          "color": "#f5f2eb", "fontSize": 7, "fontFamily": "display", "weight": 800,',
'          "lineHeight": 1.3, "letterSpacing": -0.02, "textOverflow": "shrink" },',
'        { "kind": "shape", "shapeType": "rectangle", "content": "", "x": 7, "y": 20, "w": 14, "h": 1.6,',
'          "background": "#e8583f", "radiusPx": 0 },',
'        { "kind": "metric", "content": "+127%", "x": 7, "y": 62, "w": 25, "h": 14,',
'          "color": "#f5f2eb", "accent": "#efbd3c", "fontSize": 6, "fontFamily": "display", "weight": 800 },',
'        { "kind": "image", "src": "'+IMG_DEMO+'", "x": 60, "y": 55, "w": 33, "h": 30,',
'          "fit": "cover", "focusX": 50, "focusY": 40, "radiusPx": 8 },',
'        { "kind": "text", "content": "kicker / top of the slide", "x": 7, "y": 9, "w": 40, "h": 4,',
'          "color": "#efbd3c", "fontSize": 2, "fontFamily": "mono", "weight": 700, "transformCase": "uppercase" }',
'      ]',
'    }',
'  ]',
'}'].join('\n');

var VALID_KINDS=['text','shape','metric','chart','image','math','decor'];
function validateDeck(obj){
  var errs=[],warns=[],info={};
  if(!obj||typeof obj!=='object')return{ok:false,lines:['JSON must be an object, e.g. { "title": ..., "slides": [...] }']};
  info.title=obj.title||'(untitled)';
  if(!Array.isArray(obj.slides)||!obj.slides.length)return{ok:false,lines:['"slides" missing or empty — at least 1 slide is required']};
  var elCount=0;
  obj.slides.forEach(function(sl,si){
    var n=si+1;
    if(!sl||typeof sl!=='object'){errs.push('Slide '+n+' is not an object');return}
    var bg=sl.background;
    if(bg&&typeof bg==='object'&&bg.type){
      var okBg=['solid','linear','radial','image'].indexOf(bg.type)>=0;
      if(!okBg)warns.push('Slide '+n+' background type "'+bg.type+'" unknown → falls back to the paper colour');
      if(bg.type==='image'&&!bg.src)warns.push('Slide '+n+' image background has no src');
      if(bg.type==='image'&&bg.overlay!=null&&(bg.overlay<0||bg.overlay>0.85))warns.push('Slide '+n+' overlay will be clamped to 0–0.85');
    }
    if(!Array.isArray(sl.elements))return;
    sl.elements.forEach(function(em,ei){
      elCount++;
      if(!em||typeof em!=='object'){errs.push('Slide '+n+' element '+(ei+1)+' is not an object');return}
      if(em.kind&&VALID_KINDS.indexOf(em.kind)<0)errs.push('Slide '+n+' element '+(ei+1)+' kind "'+em.kind+'" unknown (text|shape|metric|chart|image|math|decor)');
    });
  });
  var lines=[];
  if(errs.length)errs.forEach(function(e){lines.push('✕ '+e)});
  else lines.push('✓ Structure OK · '+obj.slides.length+' slides · '+elCount+' elements');
  warns.slice(0,4).forEach(function(w){lines.push('⚠ '+w)});
  return{ok:!errs.length,lines:lines};
}

var importUI=null;
function closeImport(){ if(importUI){importUI.node.remove();importUI=null} }
function openImport(){
  if(importUI)return;
  var ov=mk('div','sw-import-overlay');
  var box=mk('div','sw-import-modal');
  box.innerHTML=
    '<header><span class="k">Import JSON</span><span class="c">build a full deck</span><button class="x" aria-label="Close" data-testid="btn-import-close">✕</button></header>'+
    '<div class="sw-import-body">'+
      '<textarea spellcheck="false" data-testid="textarea-import-json" placeholder="Paste your deck JSON here, or press Example"></textarea>'+
      '<div class="sw-import-check idle" data-testid="div-import-check">Press Validate to check the JSON before importing (auto-checks when you stop typing)</div>'+
      '<div class="sw-import-actions">'+
        '<button class="primary" data-testid="btn-import-go" disabled>Import whole deck</button>'+
        '<button data-testid="btn-import-check">Validate</button>'+
        '<button data-testid="btn-import-example">Example</button>'+
        '<button data-testid="btn-import-copy">Copy full example</button>'+
      '</div>'+
    '</div>'+
    '<div class="sw-import-foot">Format: <code>{ title, theme, slides:[{ title, background, notes, elements:[...] }] }</code> · element order = z-order · v1.6 fields: <code>lineHeight · letterSpacing · transformCase · radiusPx · focusX/focusY · textOverflow · background.overlayColor</code> · x/y/w/h are % of the canvas · fontSize in cqw<br>Importing creates a new deck and switches to the editor — your existing decks stay on the home list</div>';
  ov.appendChild(box);
  document.body.appendChild(ov);
  var ta=q('textarea',box),check=q('.sw-import-check',box),go=q('.sw-import-actions .primary',box);
  var t=null;
  function runCheck(){
    var raw=ta.value.trim();
    if(!raw){check.className='sw-import-check idle';check.textContent='No JSON yet';go.disabled=true;return}
    var obj=null;
    try{obj=JSON.parse(raw)}
    catch(e){check.className='sw-import-check err';check.textContent='✕ JSON syntax: '+(e&&e.message?e.message.slice(0,120):String(e));go.disabled=true;return}
    var v=validateDeck(obj);
    check.className='sw-import-check '+(v.ok?'ok':'err');
    check.textContent=v.lines.join('\n');
    go.disabled=!v.ok;
  }
  function doImport(){
    var res=null;
    try{res=window.SWISS.importDeck(ta.value)}catch(e){res={ok:false,error:String(e)}}
    if(res&&res.ok){closeImport();toast('Imported · opened in the editor')}
    else{check.className='sw-import-check err';check.textContent='✕ Import failed: '+((res&&res.error)||'unknown error');go.disabled=true}
  }
  ta.addEventListener('input',function(){if(t)clearTimeout(t);t=setTimeout(runCheck,420)});
  q('[data-testid=btn-import-close]',box).addEventListener('click',closeImport);
  ov.addEventListener('mousedown',function(e){if(e.target===ov)closeImport()});
  q('[data-testid=btn-import-check]',box).addEventListener('click',runCheck);
  q('[data-testid=btn-import-example]',box).addEventListener('click',function(){ta.value=EXAMPLE_JSON;runCheck()});
  q('[data-testid=btn-import-copy]',box).addEventListener('click',function(){ta.value=EXAMPLE_JSON;runCheck();try{ta.select();document.execCommand('copy')}catch(e){}});
  go.addEventListener('click',doImport);
  importUI={node:ov};
  setTimeout(function(){try{ta.focus()}catch(e){}},30);
}

/* ============ 3) INSPECTOR ROWS (typography / radius / focus) ============ */
function activeSlideObj(){
  try{
    var d=window.SWISS.deck(),id=window.SWISS.activeSlide();
    for(var i=0;i<d.slides.length;i++)if(d.slides[i].id===id)return d.slides[i];
    return d.slides[0]||null;
  }catch(e){return null}
}
function selKind(){
  var sel=window.SWISS&&window.SWISS.selectedElement?window.SWISS.selectedElement():null;
  return sel;
}
function numRow(labelTxt,testid,step,min,max,placeholder,onSet,parse){
  var row=mk('div','sw-v16-row');
  row.setAttribute('data-swiss-v16-row',testid);
  var lb=mk('label');lb.textContent=labelTxt;
  var inp=mk('input');inp.type='number';inp.step=step;inp.min=min;inp.max=max;inp.placeholder=placeholder;
  inp.setAttribute('data-testid',testid);
  var hint=mk('span','sw-v16-hint');
  row.appendChild(lb);row.appendChild(inp);row.appendChild(hint);
  inp.addEventListener('change',function(){
    var v=parse(inp.value);
    try{onSet(v)}catch(e){}
  });
  row._sync=function(el){
    var v=el?el[testid.replace(/^input-/,'').replace(/-([a-z])/g,function(m,c){return c.toUpperCase()})]:null;
    if(document.activeElement!==inp)inp.value=(v==null?'':v);
  };
  return row;
}
function caseRow(getSel){
  var row=mk('div','sw-v16-row');
  row.setAttribute('data-swiss-v16-row','case');
  var lb=mk('label');lb.textContent='Text case';
  var wrap=mk('span','sw-v16-casel');
  var bN=txtBtn('Aa'),bU=txtBtn('AA'),bL=txtBtn('aa');
  bN.title='Normal';bU.title='UPPERCASE';bL.title='lowercase';
  bN.setAttribute('data-testid','btn-case-normal');bU.setAttribute('data-testid','btn-case-upper');bL.setAttribute('data-testid','btn-case-lower');
  wrap.appendChild(bN);wrap.appendChild(bU);wrap.appendChild(bL);
  var hint=mk('span','sw-v16-hint');hint.textContent='UPPERCASE affects Latin letters';
  row.appendChild(lb);row.appendChild(wrap);row.appendChild(hint);
  function set(v){try{window.SWISS.setElement({transformCase:v||null})}catch(e){}}
  bN.addEventListener('click',function(){set(null);sync()});
  bU.addEventListener('click',function(){set('uppercase');sync()});
  bL.addEventListener('click',function(){set('lowercase');sync()});
  function sync(){
    var el=getSel();
    bN.className=(el&&el.transformCase==null)?'on':'';
    bU.className=(el&&el.transformCase==='uppercase')?'on':'';
    bL.className=(el&&el.transformCase==='lowercase')?'on':'';
  }
  row._sync=sync;
  return row;
}
function inspectorRows(){
  var host=q('.selected-properties');
  if(!host)return;
  var el=null;
  try{el=window.SWISS.selectedElement()}catch(e){el=null}
  var want=(el&&(el.kind==='text'||el.kind==='metric'))?'typo':(el&&el.kind==='shape')?'shape':(el&&el.kind==='image')?'image':null;
  var anchor=null;
  var btns=qa('button',host);
  for(var i=0;i<btns.length;i++){if(/Duplicate/.test(btns[i].getAttribute('aria-label')||btns[i].textContent)){anchor=btns[i];break}}
  var existing=host.querySelectorAll('[data-swiss-v16-row]');
  var current=existing.length?existing[0].getAttribute('data-swiss-v16-row'):null;
  var map={typo:['lineHeight','letterSpacing','case'],shape:['radiusPx'],image:['focusX','focusY']};
  var keyOf={lineHeight:'typo',letterSpacing:'typo',case:'typo',radiusPx:'shape',focusX:'image',focusY:'image'};
  var need=want?map[want]:[];
  var have={};
  existing.forEach(function(r){have[r.getAttribute('data-swiss-v16-row')]=r});
  var stale=Object.keys(have).filter(function(k){return keyOf[k]!==want});
  stale.forEach(function(k){have[k].remove();delete have[k]});
  need.forEach(function(k){
    if(have[k])return;
    var row;
    if(k==='case')row=caseRow(function(){try{return window.SWISS.selectedElement()}catch(e){return null}});
    else if(k==='lineHeight')row=numRow('Line height','input-line-height',0.05,0.6,3,'normal (.95)',function(v){window.SWISS.setElement({lineHeight:v})},function(s){var v=parseFloat(s);return isNaN(v)?null:Math.max(0.6,Math.min(3,v))});
    else if(k==='letterSpacing')row=numRow('Letter spacing','input-letter-spacing',0.005,-0.1,0.6,'normal (-.035)',function(v){window.SWISS.setElement({letterSpacing:v})},function(s){var v=parseFloat(s);return isNaN(v)?null:Math.max(-0.1,Math.min(0.6,v))});
    else if(k==='radiusPx')row=numRow('Corner radius','input-radius-px',1,0,400,'0 = keep the default (%)',function(v){window.SWISS.setElement({radiusPx:v})},function(s){var v=parseInt(s,10);return isNaN(v)?null:Math.max(0,Math.min(400,v))});
    else if(k==='focusX')row=numRow('Focus X','input-focus-x',5,0,100,'50',function(v){window.SWISS.setElement({focusX:v})},function(s){var v=parseInt(s,10);return isNaN(v)?null:Math.max(0,Math.min(100,v))});
    else if(k==='focusY')row=numRow('Focus Y','input-focus-y',5,0,100,'50',function(v){window.SWISS.setElement({focusY:v})},function(s){var v=parseInt(s,10);return isNaN(v)?null:Math.max(0,Math.min(100,v))});
    if(row){ if(anchor&&anchor.parentNode===host)host.insertBefore(row,anchor); else host.appendChild(row); }
  });
  Object.keys(have).forEach(function(k){var r=have[k];if(r._sync)r._sync(el)});
  qa('[data-swiss-v16-row]',host).forEach(function(r){
    var k=r.getAttribute('data-swiss-v16-row');
    if(!have[k]&&r._sync)r._sync(el);
  });
}

/* ============ 4) OVERLAY TINT ROW ============ */
var TINTS=[['#0f111a','Dark (default)'],['#10192e','Blue'],['#24120e','Brick'],['#1c2416','Bamboo'],['#f2efe6','White']];
function tintRow(bg){
  var row=mk('div','sw-v16-tint');
  row.id='sw-v16-tint-row';
  var lb=mk('label');lb.textContent='Overlay tint';
  row.appendChild(lb);
  var chips=[];
  var def=txtBtn('Default');def.className='sw-tintchip';def.style.background='#0f111a';def.title='No custom tint (keep the default)';
  def.setAttribute('data-testid','chip-tint-default');
  row.appendChild(def);chips.push([def,null]);
  TINTS.forEach(function(t){
    var c=txtBtn('');c.className='sw-tintchip';c.style.background=t[0];c.title=t[1]+' '+t[0];
    c.setAttribute('data-testid','chip-tint-'+t[0].slice(1));
    row.appendChild(c);chips.push([c,t[0]]);
  });
  var hexInp=mk('input');hexInp.type='text';hexInp.placeholder='#HEX';hexInp.setAttribute('data-testid','input-tint-hex');
  row.appendChild(hexInp);
  var hint=mk('span','sw-v16-hint');hint.textContent='Colour of the layer over the photo background — text flips for readability when overlay ≥ 0.3';
  row.appendChild(hint);
  function apply(rgb){
    var sl=activeSlideObj();if(!sl)return;
    var b=sl.background;
    if(!b||b.type!=='image')return;
    var nb={type:'image',src:b.src,overlay:b.overlay,overlayColor:rgb};
    try{window.SWISS.updateSlide({background:nb})}catch(e){}
  }
  def.addEventListener('click',function(){apply(null)});
  chips.forEach(function(pair){
    if(pair[1])pair[0].addEventListener('click',function(){apply(hexToRgbStr(pair[1]))});
  });
  hexInp.addEventListener('change',function(){
    var s=hexToRgbStr(hexInp.value);
    if(s)apply(s);else toast('Invalid HEX format, e.g. #10192E');
  });
  function sync(){
    var cur=bg.overlayColor;
    chips.forEach(function(pair){
      var isDef=(pair[1]==null);
      var rgb=pair[1]?hexToRgbStr(pair[1]):'15,17,26';
      pair[0].className='sw-tintchip'+((isDef&&cur==null)||(!isDef&&cur===rgb)?' on':'');
    });
    if(document.activeElement!==hexInp&&!cur)hexInp.value='';
  }
  sync();
  row._syncBg=function(){var sl=activeSlideObj();if(sl&&sl.background&&sl.background.type==='image'){bg=sl.background;sync()}};
  return row;
}
function overlayTintTick(){
  var sec=q('.photo-bg-section');
  if(!sec)return;
  var sl=activeSlideObj();
  var isImg=sl&&sl.background&&sl.background.type==='image';
  var row=q('#sw-v16-tint-row');
  if(!isImg){if(row)row.remove();return}
  if(row){ if(row._syncBg)row._syncBg(); return }
  sec.appendChild(tintRow(sl.background));
}

/* ============ 5) KEYBOARD SHORTCUTS ============ */
function inEditable(t){
  if(!t)return false;
  var tag=(t.tagName||'').toUpperCase();
  return tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||t.isContentEditable;
}
document.addEventListener('keydown',function(e){
  if(importUI)return;
  if(inEditable(e.target))return;
  if(q('.modal-backdrop'))return;
  if(!q('.slide-canvas:not(.presentation-canvas)'))return;
  if(!q('.slide-element.selected'))return;
  var sw=window.SWISS;if(!sw||!sw.selectedElement)return;
  var sel=null;try{sel=sw.selectedElement()}catch(err){sel=null}
  if(!sel)return;
  if((e.metaKey||e.ctrlKey)&&!e.altKey&&String(e.key).toLowerCase()==='d'){
    e.preventDefault();e.stopPropagation();
    try{sw.addElement(sel)}catch(err){}
    return;
  }
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='ArrowUp'||e.key==='ArrowDown'){
    e.preventDefault();e.stopPropagation();
    var d=e.shiftKey?0.2:1,props=null;
    if(e.key==='ArrowLeft')props={x:Math.max(0,(Number(sel.x)||0)-d)};
    else if(e.key==='ArrowRight')props={x:Math.min(100,(Number(sel.x)||0)+d)};
    else if(e.key==='ArrowUp')props={y:Math.max(0,(Number(sel.y)||0)-d)};
    else props={y:Math.min(100,(Number(sel.y)||0)+d)};
    try{sw.setElement(props)}catch(err){}
  }
},true);

/* ============ 6) TEST HOOKS: data-element-id + data-testid ============ */
function hooksTick(){
  /* canvas element ids by array order */
  var canvas=qa('.slide-canvas:not(.presentation-canvas):not(.swx-mirror-canvas) > .slide-element');
  if(canvas.length){
    var sl=null;
    try{
      var d=window.SWISS.deck(),id=window.SWISS.activeSlide();
      d.slides.forEach(function(s){if(s.id===id)sl=s});
    }catch(e){}
    if(sl&&(sl.elements||[]).length===canvas.length){
      canvas.forEach(function(node,i){node.setAttribute('data-element-id',sl.elements[i].id)});
    }
  }
  var testids=[
    ['button.btn-home-import','btn-home-import'],
    ['button.sw-toolbar-import','btn-editor-import'],
    ['button.sw-ai-import','btn-ai-import']
  ];
  var btns=qa('button');
  var map=[
    ['Create new deck ＋','btn-create-deck',0],
    ['New blank deck','btn-new-blank',1],
    ['OPEN DECK','btn-open-deck',1],
    ['Share','btn-share',0],
    ['Present ↗','btn-present',0],
    ['+ New slide','btn-add-slide',0],
    ['Back to home','btn-back-home',0]
  ];
  btns.forEach(function(b){
    var t=(b.textContent||'').trim();
    for(var i=0;i<map.length;i++){
      if(map[i][2]?t.indexOf(map[i][0])>=0:t===map[i][0]){
        b.setAttribute('data-testid',map[i][1]);break;
      }
    }
  });
  var tabs=qa('button.toolbar-tab');
  tabs.forEach(function(tb){
    var t=tb.textContent.trim();
    if(t==='Design')tb.setAttribute('data-testid','tab-design');
    else if(t==='Insert'||t==='Notes')tb.setAttribute('data-testid','tab-'+t.toLowerCase());
  });
  var inps=qa('input[type=file]');
  if(inps[0])inps[0].setAttribute('data-testid','input-image-element');
  var bgInp=q('.photo-bg-section input[type=file]');
  if(bgInp)bgInp.setAttribute('data-testid','input-bg-photo');
  var title=q('input.deck-title,input[aria-label="Deck title"]');
  if(title)title.setAttribute('data-testid','input-deck-title');
  var lab={ 'X':'input-x','Y':'input-y','Width':'input-w','Height':'input-h' };
  qa('.selected-properties label').forEach(function(l){
    var t=l.textContent.trim();
    if(lab[t]){
      var n=l.nextElementSibling;
      if(n&&n.tagName==='INPUT')n.setAttribute('data-testid',lab[t]);
    }else if(/^Text size/.test(t)){
      var n2=l.nextElementSibling;
      if(n2&&n2.tagName==='INPUT')n2.setAttribute('data-testid','input-font-size');
    }
  });
}

/* ============ 7) AI DOCS: collapsible + import + v1.6 schema ============ */
function aiTick(){
  var head=q('.ws-ai-head');
  var sec=q('.ws-ai-docs');
  if(!head||!sec)return;
  if(!q('.sw-ai-import',head)){
    var b=mk('button','ws-ai-chip sw-ai-import');
    b.type='button';b.textContent='IMPORT JSON';
    b.setAttribute('data-testid','btn-ai-import');
    b.addEventListener('click',openImport);
    head.appendChild(b);
  }
  if(!q('.sw-ai-toggle',head)){
    var t=mk('button','sw-ai-toggle');
    t.type='button';
    t.setAttribute('data-testid','btn-ai-toggle');
    head.appendChild(t);
    var saved=null;
    try{saved=localStorage.getItem('swissslide-v16-ai-collapsed')}catch(e){}
    if(saved==null)saved='1';
    function apply(){
      var collapsed=sec.getAttribute('data-v16-collapsed')==='1';
      t.textContent=collapsed?'Show docs':'Hide docs';
    }
    sec.setAttribute('data-v16-collapsed',saved);
    apply();
    t.addEventListener('click',function(){
      var now=sec.getAttribute('data-v16-collapsed')==='1'?'0':'1';
      sec.setAttribute('data-v16-collapsed',now);
      try{localStorage.setItem('swissslide-v16-ai-collapsed',now)}catch(e){}
      apply();
    });
  }
  if(!sec.getAttribute('data-v16-css')){
    sec.setAttribute('data-v16-css','1');
    var st=mk('style');
    st.textContent='.ws-ai-docs[data-v16-collapsed="1"] .ws-ai-code{display:none}';
    sec.appendChild(st);
  }
  var pre=q('.ws-ai-code',sec);
  if(pre&&!pre.getAttribute('data-v16-docs')){
    pre.setAttribute('data-v16-docs','1');
    var docs='\nIMPORT JSON (v1.6)\n'+
      '  Button "IMPORT JSON" (home + editor toolbar) or SWISS.importDeck(jsonString|object)\n'+
      '  -> builds a full deck, validated, opens it in the editor. Live validation in the modal.\n'+
      'ELEMENT FIELDS v1.6 (all optional, all JSON-importable)\n'+
      '  lineHeight        e.g. 1.3   (default .95 when absent)\n'+
      '  letterSpacing    em units, e.g. -0.02 (default -.035em via CSS)\n'+
      '  transformCase     "uppercase" | "lowercase" | (absent = normal)\n'+
      '  radiusPx          px corner radius on shapes (and text frames). 0/absent = percent default\n'+
      '  focusX focusY     0-100 image object-position focus (with fit:"cover")\n'+
      '  textOverflow      "shrink" (auto-fit) | "clip"   zIndex = elements array order\n'+
      'BACKGROUND (image)  { type:"image", src:"data:image/...", overlay:0-0.85, overlayColor:"r,g,b" }\n'+
      'SHORTCUTS           Cmd/Ctrl+D duplicate selected · arrow keys nudge 1% (Shift = 0.2%)\n'+
      'TEST HOOKS          canvas nodes carry data-element-id; key controls carry data-testid (btn-share, input-x ...)';
    pre.textContent=pre.textContent+docs;
  }
}

/* ============ 8) SHARE NOTE: diet line ============ */
function shareNoteTick(){
  var note=q('.swiss-share-note');
  if(!note)return;
  var line=q('.sw-diet-line',note);
  var d=window._swissDietLast;
  if(d&&d.applied){
    if(!line){
      line=mk('div','sw-diet-line');
      note.appendChild(line);
    }
    line.textContent='Link images compressed · saved about '+(d.before>d.after?fmtK(Math.max(1,d.before-d.after)):'0')+' chars ('+d.n+' images, 1920→1280px) — originals in the deck are untouched';
  }else if(line&&!d.applied){line.remove()}
}

/* ============ 9) PRESENT-MODE PAGE INDEX ============ */
function presentTick(){
  var pc=q('.presentation-canvas');
  var idx=q('.sw-present-index');
  if(!pc){if(idx)idx.remove();return}
  try{
    var d=window.SWISS.deck(),id=window.SWISS.activeSlide(),n=0;
    for(var i=0;i<d.slides.length;i++)if(d.slides[i].id===id){n=i+1;break}
    if(!idx){idx=mk('div','sw-present-index');idx.setAttribute('data-testid','div-present-index');document.body.appendChild(idx)}
    idx.textContent=String(n).padStart(2,'0')+' / '+String(d.slides.length).padStart(2,'0');
  }catch(e){}
}

/* ============ 10) IMPORT BUTTONS (home + editor) ============ */
function importButtonsTick(){
  var blank=qa('button').filter(function(b){return /New blank deck/.test(b.textContent)})[0];
  if(blank&&blank.parentNode&&!q('.sw-home-import',blank.parentNode)){
    var hb=mk('button','sw-home-import');
    hb.type='button';hb.textContent='⤓ Import JSON';
    hb.setAttribute('data-testid','btn-home-import');
    hb.setAttribute('aria-label','Import deck from JSON');
    hb.addEventListener('click',openImport);
    blank.parentNode.insertBefore(hb,blank.nextSibling);
  }
  var share=qa('button').filter(function(b){return (b.textContent||'').trim()==='Share'})[0];
  if(share&&share.parentNode&&!q('.sw-toolbar-import',share.parentNode)&&q('.slide-canvas:not(.presentation-canvas)')){
    var tb=mk('button','sw-toolbar-import');
    tb.type='button';tb.textContent='⤓ Import JSON';
    tb.setAttribute('data-testid','btn-editor-import');
    tb.setAttribute('aria-label','Import deck from JSON');
    tb.addEventListener('click',openImport);
    share.parentNode.insertBefore(tb,share);
  }
}

/* ============ MAIN OBSERVER LOOP ============ */
var running=false;
function tick(){
  if(running||importUI)return;
  running=true;
  try{
    importButtonsTick();
    inspectorRows();
    overlayTintTick();
    hooksTick();
    aiTick();
    shareNoteTick();
    presentTick();
  }catch(e){}
  running=false;
}
var mo=new MutationObserver(function(){
  if(tmr)return;
  tmr=setTimeout(function(){tmr=null;tick()},140);
});
var tmr=null;
mo.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','data-deck-id']});
window.addEventListener('resize',tick);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);
else tick();
setInterval(tick,600);
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&importUI)closeImport();
},true);
})();
