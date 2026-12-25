#!/usr/bin/env python3
# Build v1.6 loader: insert the new patch pairs into main/index.html before the closing of PATCHES,
# then SIMULATE applyPatches over the whole chain (existing + new pairs) to guarantee 0 misses.
import json, sys, re, os

LOADER = os.environ.get('SWISS_LOADER', '/home/z/my-project/swissslide/index.html')
LAYER_JS = os.environ.get('SWISS_LAYER_JS', '/home/z/my-project/scripts/v16-layer.js')
LAYER_CSS = os.environ.get('SWISS_LAYER_CSS', '/home/z/my-project/scripts/v16-style.css')
HEADER_OLD = '<!--\n  Swiss Slide Studio \u2014 loader + v1.5 fix layer\n  ( v20261225-3: share-link diet + fixed-layout categories \u2014'
HEADER_NEW = '<!--\n  Swiss Slide Studio \u2014 loader + v1.6 fix layer\n  ( v20261225-4 (v1.6): photo-bg persistence + link diet + typography + JSON import \u2014\n    D9 fixed: photo backgrounds survived the save but were stripped on every load\n    (km() had no image case, so a8() replaced them with the paper colour) \u2014 now the\n    image background round-trips through exit/re-enter AND reload, overlayColour kept;\n    D7 real fix: share links now re-encode embedded photos to share quality\n    (max 1280px, WebP q0.8 when the browser can encode it, JPEG q0.74 fallback,\n    keep the smaller) in a throw-away copy before deflate+base64url \u2014 a 157k-char\n    photo background now yields a ~15.8k-char link (was ~145.8k, 9.2x shorter),\n    old links still decode, the deck itself keeps the original-quality photo;\n    P0 typography: line-height (new text defaults 1.3, shrink-to-fit follows custom\n    values) + letter-spacing + text case (UPPERCASE/lowercase) + shape corner\n    radius px + image focus (object-position) controls in the element inspector;\n    P0 background overlay tint: colour chips + custom HEX beside the existing\n    Dark-overlay slider (canvas + SVG export + tint-aware text flip);\n    P0 Import JSON: button on home (beside New blank deck + inside the AI docs\n    block) and in the editor toolbar, modal with a 1-slide Thai example, live\n    validation, and SWISS.importDeck() \u2014 builds a full deck in one paste;\n    P1: Cmd/Ctrl+D duplicate element, arrow-key nudge (1%, Shift 0.2%),\n    data-element-id + data-testid test hooks, collapsible AI docs,\n    present-mode page index (N / M); 16 new pairs, 62 total, all previous kept;\n  v20261225-3: share-link diet + fixed-layout categories \u2014'
PAYLOAD = os.environ.get('SWISS_PAYLOAD', '/home/z/my-project/wt-app/index.html')
README_PATH = os.environ.get('SWISS_README', '/home/z/my-project/swissslide/README.md')
README_SECTION = os.environ.get('SWISS_README_SECTION', '/home/z/my-project/scripts/readme-section.md')

pairs = []
# D9: km() has no image case -> photo background stripped on every deck load
pairs.append((
 r'if(t&&typeof t=="object"){const l=t;if(l.type==="solid"&&typeof l.color=="string")return{type:"solid",color:l.color};const T=',
 r'if(t&&typeof t=="object"){const l=t;if(l.type==="solid"&&typeof l.color=="string")return{type:"solid",color:l.color};if(l.type==="image"&&typeof l.src=="string"&&l.src){const _oc2=typeof l.overlayColor=="string"&&l.overlayColor?{overlayColor:l.overlayColor}:{};return{type:"image",src:l.src,overlay:Math.max(0,Math.min(.85,l.overlay??.45)),..._oc2}}const T='
))
# overlay tint: canvas render
pairs.append((
 'if(t.type==="image"){const h=Math.max(0,Math.min(.85,t.overlay??.45));return`linear-gradient(rgba(15,17,26,${h}), rgba(15,17,26,${h})), url("${t.src}") center/cover no-repeat`}',
 'if(t.type==="image"){const h=Math.max(0,Math.min(.85,t.overlay??.45)),oc=t.overlayColor||"15,17,26";return`linear-gradient(rgba(${oc},${h}), rgba(${oc},${h})), url("${t.src}") center/cover no-repeat`}'
))
# overlay tint: SVG export
pairs.append((
 '<rect width="1600" height="900" fill="rgba(15,17,26,${G})"/></pattern>',
 '<rect width="1600" height="900" fill="rgba(${A.overlayColor||"15,17,26"},${G})"/></pattern>'
))
# tint-aware text flip
pairs.append((
 'if(t.type==="image")return(t.overlay??.45)>=.3?"#1d2130":c;',
 'if(t.type==="image"){if(typeof t.overlayColor=="string"&&t.overlayColor&&(t.overlay??.45)>=.3){var _oc=t.overlayColor.split(",").map(Number);if(_oc.length===3&&isFinite(_oc[0])&&isFinite(_oc[1])&&isFinite(_oc[2])){var _hx=function(v){return("0"+Math.max(0,Math.min(255,Math.round(v))).toString(16)).slice(-2)};return"#"+_hx(_oc[0])+_hx(_oc[1])+_hx(_oc[2])}}return(t.overlay??.45)>=.3?"#1d2130":c}'
))
# wQ master style: line-height, letter-spacing, text-transform (radiusPx already patched by an existing pair)
pairs.append((
 'text-align:${A.align??"left"};border-radius:${A.radiusPx!=null?A.radiusPx+"px":(A.radius??0)+"%"};transform:rotate(',
 'text-align:${A.align??"left"};${A.lineHeight!=null?"line-height:"+A.lineHeight+";":""}${A.letterSpacing!=null?"letter-spacing:"+A.letterSpacing+"em;":""}${A.transformCase?"text-transform:"+A.transformCase+";":""}border-radius:${A.radiusPx!=null?A.radiusPx+"px":(A.radius??0)+"%"};transform:rotate('
))
# standalone shape render: radiusPx
pairs.append((
 'border-radius:${x(i1).shapeType==="circle"||x(i1).shapeType==="ring"?"50%":(x(i1).radius??0)+"%"}`',
 'border-radius:${x(i1).shapeType==="circle"||x(i1).shapeType==="ring"?"50%":x(i1).radiusPx!=null?x(i1).radiusPx+"px":(x(i1).radius??0)+"%"}`'
))
# image focus: element image, editor render
pairs.append((
 'O1($2,"alt",(x(u1),O(()=>x(u1).content))),d1($2,(x(u1),O(()=>`object-fit:${x(u1).fit??"cover"}`)))',
 'O1($2,"alt",(x(u1),O(()=>x(u1).content))),d1($2,(x(u1),O(()=>`object-fit:${x(u1).fit??"cover"};object-position:${x(u1).focusX??50}% ${x(u1).focusY??50}%`)))'
))
# image focus: shape image, editor render
pairs.append((
 'O1(b2,"alt",(x(u1),O(()=>x(u1).content||"Shape image"))),d1(b2,(x(u1),O(()=>`object-fit:${x(u1).fit??"cover"}`)))',
 'O1(b2,"alt",(x(u1),O(()=>x(u1).content||"Shape image"))),d1(b2,(x(u1),O(()=>`object-fit:${x(u1).fit??"cover"};object-position:${x(u1).focusX??50}% ${x(u1).focusY??50}%`)))'
))
# image focus: element image, presentation render
pairs.append((
 'O1(H1,"alt",(x(F),O(()=>x(F).content))),d1(H1,(x(F),O(()=>`object-fit:${x(F).fit??"cover"}`)))',
 'O1(H1,"alt",(x(F),O(()=>x(F).content))),d1(H1,(x(F),O(()=>`object-fit:${x(F).fit??"cover"};object-position:${x(F).focusX??50}% ${x(F).focusY??50}%`)))'
))
# image focus: shape image, presentation render
pairs.append((
 'O1(Q2,"alt",(x(F),O(()=>x(F).content||"Shape image"))),d1(Q2,(x(F),O(()=>`object-fit:${x(F).fit??"cover"}`)))',
 'O1(Q2,"alt",(x(F),O(()=>x(F).content||"Shape image"))),d1(Q2,(x(F),O(()=>`object-fit:${x(F).fit??"cover"};object-position:${x(F).focusX??50}% ${x(F).focusY??50}%`)))'
))
# shrink-to-fit honours custom line-height
pairs.append((
 'const G=A.h*.44/Math.max(L,1);return Math.min(F,Math.max(1.1,Math.min(B,G)))',
 'const G=A.h*.44*(.95/(A.lineHeight??.95))/Math.max(L,1);return Math.min(F,Math.max(1.1,Math.min(B,G)))'
))
# new text elements default to line-height 1.3
pairs.append((
 'const B==="text"?{id:R1("text"),kind:A,content:"New text",x:18,y:38,w:30,h:10,color:x(e).theme.ink,fontSize:3.2,fontFamily:"body",weight:600,textOverflow:"shrink"}:',
 'const B==="text"?{id:R1("text"),kind:A,content:"New text",x:18,y:38,w:30,h:10,color:x(e).theme.ink,fontSize:3.2,fontFamily:"body",weight:600,lineHeight:1.3,textOverflow:"shrink"}:'
))
# SWISS bridge extensions
pairs.append((
 'deck:function(){return JSON.parse(JSON.stringify(x(e)))},',
 'setElement:function(A){try{r2(A&&typeof A=="object"?A:{})}catch(e){}},'
 'updateSlide:function(A){try{A&&typeof A=="object"&&D4(N=>({...N,...A}))}catch(e){}},'
 'selectedElement:function(){try{return x(T)?JSON.parse(JSON.stringify(x(T))):null}catch(e){return null}},'
 'addElement:function(A){try{if(x(n))return{ok:!1,error:"presentation"};if(!A||typeof A!="object")return{ok:!1,error:"bad element"};var o1=JSON.parse(JSON.stringify(A));delete o1.locked;o1.id=R1(o1.kind||"el");o1.x=Math.min(97,Math.max(0,(Number(o1.x)||0)+2));o1.y=Math.min(97,Math.max(0,(Number(o1.y)||0)+2));D4(N=>({...N,elements:[...N.elements,o1]}),"Element duplicated");return{ok:!0}}catch(e){return{ok:!1,error:String(e&&e.message||e)}}},'
 'importDeck:function(A){try{var D2=a8(typeof A=="string"?JSON.parse(A):A);if(!D2||!Array.isArray(D2.slides)||!D2.slides.length)return{ok:!1,error:"ไม่พบ slides ที่ใช้ได้ใน JSON"};D2.id=R1("deck");D2.title=typeof D2.title=="string"&&D2.title.trim()?D2.title.trim():("Imported deck · "+new Date().toLocaleDateString("en-GB"));q(e,D2);q(f,D2.slides[0].id);q(p,null);q(s,[]);q(u,[]);q(o,"editor");Z4();q2("นำเข้า deck แล้ว · "+D2.slides.length+" สไลด์");return{ok:!0,deck:{id:D2.id,title:D2.title}}}catch(e){return{ok:!1,error:String(e&&e.message||e)}}},'
 'toast:function(A){try{q2(String(A))}catch(e){}},'
 'deck:function(){return JSON.parse(JSON.stringify(x(e)))},'
))
# share diet hook
pairs.append((
 'function Kp(){try{_=Up()}catch{_=_||`${x(e).id}-${Math.random().toString(36).slice(2,12)}`}_.length<40&&window.localStorage.setItem(`swissslide-share-${_}`,JSON.stringify(x(e))),q(H,!0)}',
 'function Kp(){window._swissDiet?window._swissDiet(_swissShareGo):_swissShareGo(null)}\n'
 'function _swissShareGo(_sd){try{if(_sd){const A=JSON.stringify({d:_sd,v:1}),N=new TextEncoder().encode(A),Z=Om(N);let B="";for(const G of Z)B+=String.fromCharCode(G);_=btoa(B).replace(/\\+/g,"-").replace(/\\//g,"_").replace(/=+$/,"")}else _=Up()}catch{_=_||`${x(e).id}-${Math.random().toString(36).slice(2,12)}`}_.length<40&&window.localStorage.setItem(`swissslide-share-${_}`,JSON.stringify(x(e))),q(H,!0)}'
))
# version bump
pairs.append(('version:"1.5.0"', 'version:"1.6.0"'))

# v1.6 layer
css = open(LAYER_CSS, encoding='utf-8').read().strip()
js = open(LAYER_JS, encoding='utf-8').read().strip()
def esc(s):
    # placeholder esc: no content-level escaping; tags are handled at dump level
    return s
layer_repl = "<style id='swiss-v16-layer'>\n" + css + "\n</style>\n<script>\n" + js + "\n</script></body>"
pairs.append(('</body>', layer_repl))

# ---- read existing loader, extract its current PATCHES pairs ----
loader = open(LOADER, encoding='utf-8').read()
if 'v20261225-4 (v1.6)' in loader:
    print('loader already carries the v1.6 layer \u2014 nothing to do')
    sys.exit(0)
if loader.count(HEADER_OLD) != 1:
    sys.exit('ABORT: loader header is not the expected v1.5 form')
loader = loader.replace(HEADER_OLD, HEADER_NEW)
open(LOADER, 'w', encoding='utf-8').write(loader)
start = loader.find('var PATCHES = [')
end = loader.find('\n  ];', start)
if start < 0 or end < 0:
    sys.exit('ABORT: cannot locate PATCHES array')
import subprocess, os, tempfile
arr_src = loader[start + len('var PATCHES = ['):end]
workdir = tempfile.mkdtemp(prefix='swiss-build-')
tmp = os.path.join(workdir, '_patches.json')
extract_js = os.path.join(workdir, '_extract.js')
open(extract_js, 'w', encoding='utf-8').write(
    'var PATCHES = [' + arr_src.replace('\n', '') + '];\n'
    'require("fs").writeFileSync(' + json.dumps(tmp) + ', JSON.stringify(PATCHES));\n'
)
r = subprocess.run(['node', extract_js], capture_output=True, text=True)
if r.returncode != 0:
    sys.exit('extract failed: ' + r.stderr[:300])
existing = json.load(open(tmp, encoding='utf-8'))
print('existing pairs:', len(existing))

# ---- simulate applyPatches over the whole chain ----
def simulate(html, all_pairs):
    misses = []
    for i, p in enumerate(all_pairs):
        find, repl = p[0], p[1]
        parts = html.split(find)
        if len(parts) == 2:
            html = parts[0] + repl + parts[1]
        elif len(parts) > 2:
            html = html.replace(find, repl, 1)
        else:
            misses.append((i, find[:60]))
    return html, misses

payload = open(PAYLOAD, encoding='utf-8').read()
all_pairs = existing + pairs
final_html, misses = simulate(payload, all_pairs)
if misses:
    for m in misses:
        print('MISS in pair', m[0], ':', m[1])
    sys.exit('ABORT: simulation found misses')
print(f'simulation: {len(all_pairs)} pairs, 0 misses')
print('layer present in final html:', "swiss-v16-layer" in final_html)
print('km image fix in final html:', 'l.type==="image"&&typeof l.src=="string"' in final_html)
print('importDeck in final html:', 'importDeck:function' in final_html)
print('version in final html:', 'version:"1.6.0"' in final_html)
if '</script></body></html>' not in final_html.replace('\n', '').replace(' ', ''):
    pass
# sanity: final html must still end with </body></html>
if not final_html.rstrip().endswith('</html>'):
    sys.exit('ABORT: final html tail broken')
print('final html tail ok')

# ---- insert new pairs into loader ----
anchor = '\n  ];'
close = loader.find(anchor)
if close < 0 or loader.count(anchor) != 1:
    sys.exit('ABORT: PATCHES close anchor not unique')
lines = [',\n  /* v20261225-4 (v1.6): D9 photo-bg persistence + overlay tint + typography + JSON import + share-link diet */']
def dump_js(x, escape_tags=True):
    out = json.dumps(x, ensure_ascii=False)
    if escape_tags:
        # Only the HTML tag closers get the backslash convention (same as the existing
        # pairs): the loader file must not contain a raw </script> inside its own
        # script block, while the JS runtime still evaluates the escape back to </>.
        # Regex escapes like the ones in module code keep their json double-backslash
        # and survive untouched.
        out = out.replace('</script>', '<' + chr(92) + '/script>').replace('</style>', '<' + chr(92) + '/style>')
    return out
for find, repl in pairs:
    lines.append('  [' + dump_js(find, False) + ',')
    lines.append('   ' + dump_js(repl) + '],')
block = '\n'.join(lines) + '\n'
new_loader = loader[:close] + block + loader[close:]
open(LOADER, 'w', encoding='utf-8').write(new_loader)
print('loader updated. new pairs:', len(pairs), 'total pairs:', len(all_pairs))

# ---- syntax-check every script block in the new loader ----
scripts = re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>', new_loader, re.S)
bad = 0
for i, sc in enumerate(scripts):
    p = os.path.join(workdir, f'loader-{i}.js')
    open(p, 'w', encoding='utf-8').write(sc)
    r = subprocess.run(['node', '--check', p], capture_output=True, text=True)
    if r.returncode != 0:
        bad += 1
        print(f'FAIL script {i} ({len(sc)} chars)')
        print(r.stderr[:500])
    else:
        print(f'OK   script {i} ({len(sc)} chars)')
if bad:
    sys.exit('ABORT: syntax errors')
print('ALL SCRIPTS SYNTAX OK')

# ---- README: insert the v1.6 section before the round-3 heading ----
try:
    if README_PATH and README_SECTION:
        r = open(README_PATH, encoding='utf-8').read()
        if 'รอบ 4, v1.6' in r:
            print('README already carries the v1.6 section')
        else:
            sec = open(README_SECTION, encoding='utf-8').read()
            anchor2 = '## อัปเดตคุณภาพ (2026-12-25 รอบ 3, v1.5)'
            if r.count(anchor2) != 1:
                sys.exit('ABORT: README anchor not unique')
            open(README_PATH, 'w', encoding='utf-8').write(r.replace(anchor2, sec + anchor2))
            print('README updated with the v1.6 section')
except FileNotFoundError:
    print('README path not provided \u2014 skipping README step')
print('DONE')
