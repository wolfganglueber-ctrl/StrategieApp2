import {createRequire} from 'module'; const {chromium}=createRequire('/')('playwright');
const L='#1a1020';
const rays=(n,r0,r1,w,c,o=1)=>Array.from({length:n},(_,i)=>`<path d="M${-w} ${-r0} L0 ${-(i%2?r1*.86:r1)} L${w} ${-r0}Z" transform="translate(120 104) rotate(${i*360/n})" fill="${c}" opacity="${o}"/>`).join('');
const eyes=(y,iris,glow)=>[-1,1].map(s=>`<g transform="translate(${120+s*15} ${y}) scale(${s} 1)">
 <path d="M-8 1Q-1 -6 8 -1Q2 5 -8 1Z" fill="#fffaf0"/><circle cx="0" cy="-.6" r="3.7" fill="${iris}"/><circle cx="0" cy="-.6" r="1.7" fill="${glow||'#20140c'}"/><circle cx="-1.2" cy="-2" r="1" fill="#fff"/>
 <path d="M-9 1Q-1 -8 10 -2" fill="none" stroke="${L}" stroke-width="2" stroke-linecap="round"/></g>`).join('');
const nose=`<path d="M122 101Q128 116 126 121Q121 126 115 121" fill="none" stroke="#7a4a30" stroke-width="2" stroke-linecap="round"/><path d="M119 98L118 117" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>`;
const skin=(id)=>`<path d="M88 88Q87 62 120 61Q153 62 152 88Q153 118 141 133Q130 146 120 147Q110 146 99 133Q87 118 88 88Z" fill="url(#${id}s)" stroke="${L}" stroke-width="2.2"/><path d="M138 66Q153 74 152 90Q153 118 141 133Q130 146 120 147Q138 128 141 104Q144 82 138 66Z" fill="#6b3420" opacity=".28"/>`;
const gods={
a:{n:'A  Sonnenvater',bg:['#ffdf8a','#c8651e','#4a1c22'],g:(id)=>`
 ${rays(24,52,104,7,'#ffe9a6',.75)}<circle cx="120" cy="104" r="60" fill="#fff0b8" opacity=".55"/>
 <path d="M80 92Q66 60 92 46Q120 30 148 46Q174 60 160 92Q172 130 158 162L82 162Q68 130 80 92Z" fill="url(#${id}h)" stroke="${L}" stroke-width="2.2"/>
 <path d="M20 240Q26 176 82 160Q120 178 158 160Q214 176 220 240Z" fill="url(#${id}r)" stroke="${L}" stroke-width="2.4"/>
 <path d="M52 240Q58 196 80 166M188 240Q182 196 160 166M36 236Q42 200 60 178M204 236Q198 200 180 178" stroke="#7d2416" stroke-width="3" fill="none" opacity=".6"/>
 <path d="M76 160Q58 172 48 186L66 196Q78 178 92 168ZM164 160Q182 172 192 186L174 196Q162 178 148 168Z" fill="url(#${id}g)" stroke="${L}" stroke-width="2"/>
 ${skin(id)}
 <path d="M89 100Q92 122 104 125Q113 118 120 121Q127 118 136 125Q148 122 151 100Q164 140 150 172Q140 200 120 216Q100 200 90 172Q76 140 89 100Z" fill="url(#${id}h)" stroke="${L}" stroke-width="2.2"/>
 <path d="M96 128Q94 160 114 200M106 136Q106 166 118 206M144 128Q146 160 126 200M134 136Q134 166 122 206M120 146L120 208" stroke="#a99a86" stroke-width="2" fill="none" stroke-linecap="round"/>
 <path d="M120 122Q106 118 96 134Q110 136 120 129Q130 136 144 134Q134 118 120 122Z" fill="#fffdf4" stroke="#8d7d6a" stroke-width="1.4"/><path d="M112 137Q120 141 128 137" stroke="#7b3227" stroke-width="3" fill="none" stroke-linecap="round"/>
 ${eyes(97,'#d9861a')}${nose}
 <path d="M94 89Q104 79 115 87L114 91Q104 86 95 93ZM146 89Q136 79 125 87L126 91Q136 86 145 93Z" fill="#fffdf4" stroke="#8d7d6a" stroke-width="1.2"/>
 <path d="M82 72L80 50L94 58L102 34L112 53L120 24L128 53L138 34L146 58L160 50L158 72Q120 58 82 72Z" fill="url(#${id}g)" stroke="${L}" stroke-width="2.2" stroke-linejoin="round"/><path d="M85 69Q120 55 155 69" stroke="#fff6c9" stroke-width="2" fill="none"/>
 <circle cx="120" cy="51" r="6" fill="#ff6b3a" stroke="${L}" stroke-width="1.6"/><circle cx="118" cy="49" r="2" fill="#ffe0b8"/>`,
 s:['#ffdcb0','#d08a58'],h:['#fffdf2','#c9bca6'],r:['#e8623a','#7d1f1c']},
b:{n:'B  Himmelskönigin',bg:['#bfe6ff','#3f6fbd','#15214f'],g:(id)=>`
 ${rays(16,58,100,3,'#fff',.35)}
 ${[[50,62],[190,70],[40,110],[202,118],[66,36],[178,38]].map(([x,y],i)=>`<path d="M0-7L1.8-1.8L7 0L1.8 1.8L0 7L-1.8 1.8L-7 0L-1.8-1.8Z" transform="translate(${x} ${y}) scale(${i%2?.8:1.15})" fill="#fff"/>`).join('')}
 <circle cx="120" cy="98" r="60" fill="none" stroke="url(#${id}g)" stroke-width="5"/><circle cx="120" cy="98" r="60" fill="#e8f6ff" opacity=".28"/>
 <path d="M84 84Q80 46 120 44Q160 46 156 84Q162 120 178 148Q190 180 178 214L62 214Q50 180 62 148Q78 120 84 84Z" fill="url(#${id}h)" stroke="${L}" stroke-width="2.2"/>
 <path d="M80 122Q66 154 70 200M88 132Q78 160 82 200M160 122Q174 154 170 200M152 132Q162 160 158 200" stroke="#8a5a1c" stroke-width="2" fill="none" opacity=".7"/>
 <path d="M107 138L107 168Q120 178 133 168L133 138Z" fill="#dca07c" stroke="${L}" stroke-width="2"/>
 <path d="M26 240Q34 186 88 168Q104 160 108 164Q120 180 132 164Q136 160 152 168Q206 186 214 240Z" fill="url(#${id}r)" stroke="${L}" stroke-width="2.4"/>
 <path d="M88 168Q104 160 108 164Q120 184 132 164Q136 160 152 168Q142 200 120 208Q98 200 88 168Z" fill="url(#${id}g)" stroke="${L}" stroke-width="2"/><path d="M120 182L127 191L120 201L113 191Z" fill="#5cc8ff" stroke="${L}" stroke-width="1.6"/>
 <path d="M58 240Q64 206 80 184M182 240Q176 206 160 184" stroke="#24407c" stroke-width="3" fill="none" opacity=".6"/>
 <path d="M90 86Q89 62 120 61Q151 62 150 86Q151 114 138 131Q128 143 120 144Q112 143 102 131Q89 114 90 86Z" fill="url(#${id}s)" stroke="${L}" stroke-width="2.2"/><path d="M137 66Q151 74 150 88Q151 114 138 131Q128 143 120 144Q135 126 139 104Q142 82 137 66Z" fill="#8a4030" opacity=".22"/>
 <ellipse cx="102" cy="114" rx="7" ry="4" fill="#e8806a" opacity=".35"/><ellipse cx="138" cy="114" rx="7" ry="4" fill="#e8806a" opacity=".35"/>
 ${eyes(98,'#2f86d8')}<path d="M122 102Q126 114 124 118Q120 121 116 118" fill="none" stroke="#9a5a44" stroke-width="1.8" stroke-linecap="round"/>
 <path d="M96 88Q105 82 114 88M144 88Q135 82 126 88" stroke="#8a5a1c" stroke-width="2.6" fill="none" stroke-linecap="round"/>
 <path d="M110 128Q116 124 120 127Q124 124 130 128Q120 137 110 128Z" fill="#c24a4e" stroke="#6e2028" stroke-width="1"/>
 <path d="M120 56Q96 60 88 100Q78 74 92 54Q120 36 148 54Q162 74 152 100Q144 60 120 56Z" fill="url(#${id}h)" stroke="${L}" stroke-width="2"/>
 <path d="M84 66Q120 48 156 66L154 56L146 42L139 52L130 34L120 18L110 34L101 52L94 42L86 56Z" fill="url(#${id}g)" stroke="${L}" stroke-width="2.2" stroke-linejoin="round"/><path d="M120 34L126 43L120 53L114 43Z" fill="#5cc8ff" stroke="${L}" stroke-width="1.5"/>`,
 s:['#ffe6cf','#e0a583'],h:['#ffdf83','#c1801f'],r:['#6fa6ef','#22397c']},
c:{n:'C  Der Verhüllte',bg:['#8fe0c0','#2c5f62','#0d1c2c'],g:(id)=>`
 ${rays(12,60,104,4,'#a9ffe0',.3)}
 <circle cx="120" cy="100" r="78" fill="none" stroke="#a9ffe0" stroke-opacity=".7" stroke-width="2"/><circle cx="120" cy="100" r="70" fill="none" stroke="#a9ffe0" stroke-opacity=".5" stroke-width="1.4"/>
 ${Array.from({length:12},(_,i)=>`<path d="${['M-3 4V-4L3 0L-3 2','M0 4V-4M-3-1L0-4L3-1','M-3-4L3 4M3-4L-3 4'][i%3]}" transform="rotate(${i*30} 120 100) translate(120 26)" stroke="#d6fff0" stroke-width="1.8" fill="none"/>`).join('')}
 <path d="M18 240Q26 182 76 160Q62 104 84 66Q98 38 120 22Q142 38 156 66Q178 104 164 160Q214 182 222 240Z" fill="url(#${id}r)" stroke="${L}" stroke-width="2.6"/>
 <path d="M50 240Q56 200 82 172M190 240Q184 200 158 172M80 150Q70 104 96 62M160 150Q170 104 144 62" stroke="#0f2430" stroke-width="3" fill="none" opacity=".6"/>
 <path d="M120 44Q150 66 152 106Q152 144 120 168Q88 144 88 106Q90 66 120 44Z" fill="#070b14" stroke="url(#${id}g)" stroke-width="5"/>
 <path d="M97 88Q99 74 120 72Q141 74 143 88Q145 120 133 136Q126 146 120 148Q114 146 107 136Q95 120 97 88Z" fill="url(#${id}s)" stroke="#d6b45a" stroke-width="1.6"/>
 <path d="M120 74V104M120 104L113 118H127ZM102 126Q112 132 111 142M138 126Q128 132 129 142" stroke="#5a6672" stroke-width="1.6" fill="none"/><path d="M114 131H126" stroke="#38424e" stroke-width="2.4" stroke-linecap="round"/>
 <g filter="url(#${id}f)"><path d="M101 100Q107 93 116 101Q108 106 101 100ZM139 100Q133 93 124 101Q132 106 139 100Z" fill="#5dffc4"/></g><path d="M103 100Q108 96 114 101Q108 103 103 100ZM137 100Q132 96 126 101Q132 103 137 100Z" fill="#f2fff9"/>
 <path d="M120 78L124 85L120 92L116 85Z" fill="#5dffc4" stroke="#0f2430" stroke-width="1"/>
 <path d="M84 170Q120 198 156 170L164 180Q120 214 76 180Z" fill="url(#${id}g)" stroke="${L}" stroke-width="2"/><circle cx="120" cy="196" r="10" fill="#2bd6a0" stroke="${L}" stroke-width="2"/><circle cx="117" cy="193" r="3" fill="#e2fff5"/>`,
 s:['#eef3f5','#8996a4'],h:['#fff','#ccc'],r:['#3d7f83','#12303f']}};
let k=0;
const lg=(id,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`;
function svg(key,size,mode){const d=gods[key],id=key+k++;return `<svg width="${size}" height="${size}" viewBox="0 0 240 240"><defs>
<radialGradient id="${id}b" cy=".42"><stop stop-color="${d.bg[0]}"/><stop offset=".55" stop-color="${d.bg[1]}"/><stop offset="1" stop-color="${d.bg[2]}"/></radialGradient>
${lg(id+'s',d.s)}${lg(id+'h',d.h)}${lg(id+'r',d.r)}${lg(id+'g',['#fff0a8','#b8791c'])}<filter id="${id}f" x="-1" y="-2" width="3" height="5"><feGaussianBlur stdDeviation="4"/></filter><clipPath id="${id}c"><circle cx="120" cy="120" r="106"/></clipPath></defs>
<g clip-path="url(#${id}c)" ${mode==='cd'?'style="filter:grayscale(.85) brightness(.55)"':''}><rect width="240" height="240" fill="url(#${id}b)"/>${d.g(id)}</g>
<circle cx="120" cy="120" r="109" fill="none" stroke="${L}" stroke-width="16"/><circle cx="120" cy="120" r="109" fill="none" stroke="${mode==='cd'?'#6b7280':`url(#${id}g)`}" stroke-width="11"/>
${mode==='cd'?`<path d="M120 11A109 109 0 0 1 229 120" fill="none" stroke="#ffd76a" stroke-width="11"/><text x="120" y="158" text-anchor="middle" font-size="112" font-weight="800" fill="#fff" stroke="#0d2238" stroke-width="12" paint-order="stroke" font-family="sans-serif">3</text>`:''}</svg>`}
const html=`<body style="margin:0;background:#0d2238;color:#f1f5f9;font:16px sans-serif;width:780px"><div style="display:flex">${Object.keys(gods).map(x=>`<div style="width:260px;text-align:center;padding:18px 0"><b style="font-size:19px">${gods[x].n}</b><br><div style="margin:12px 0">${svg(x,236)}</div><div style="display:flex;justify-content:center;gap:26px"><div>${svg(x,56)}<br><small>bereit</small></div><div>${svg(x,56,'cd')}<br><small>noch 3 Runden</small></div></div></div>`).join('')}</div></body>`;
const b=await chromium.launch(),p=await b.newPage({viewport:{width:780,height:430},deviceScaleFactor:2});await p.setContent(html);await p.screenshot({path:'schutzgott.png'});await b.close();
