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
// Lichtritter (Wunsch von Wolfgang): drei Fassungen
const wing=(id)=>[-1,1].map(q=>`<g transform="translate(120 0) scale(${q} 1)"><path d="M36 84Q46 60 88 28Q90 44 82 54Q92 52 94 56Q90 70 78 76Q86 76 86 81Q76 94 60 96Q48 100 38 98Z" fill="url(#${id}w)" stroke="${L}" stroke-width="2.2" stroke-linejoin="round"/><path d="M44 84Q58 66 82 52M46 90Q62 80 79 75" stroke="#8d9bb0" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="40" cy="91" r="7" fill="url(#${id}g)" stroke="${L}" stroke-width="2"/></g>`).join('');
const plate=(id)=>`
 <path d="M58 240Q58 188 92 168H148Q182 188 182 240Z" fill="url(#${id}m)" stroke="${L}" stroke-width="2.4"/>
 <path d="M120 172V240" stroke="#5c6b80" stroke-width="2"/><path d="M112 186H128V200H142V214H128V240H112V214H98V200H112Z" fill="url(#${id}g)" stroke="${L}" stroke-width="2"/>
 ${[-1,1].map(q=>`<g transform="translate(120 0) scale(${q} 1)"><path d="M42 172Q74 158 98 186Q108 206 106 236L62 240Q66 204 42 172Z" fill="url(#${id}m)" stroke="${L}" stroke-width="2.4"/><path d="M42 172Q74 158 98 186L92 194Q70 172 48 180Z" fill="url(#${id}g)" stroke="${L}" stroke-width="1.8"/><path d="M62 204Q84 196 104 212M65 220Q86 212 106 226" stroke="#5c6b80" stroke-width="2" fill="none"/><path d="M62 186Q80 184 90 200" stroke="#fff" stroke-width="3" opacity=".7" fill="none" stroke-linecap="round"/></g>`).join('')}
 <path d="M86 160Q120 178 154 160L158 174Q120 194 82 174Z" fill="url(#${id}g)" stroke="${L}" stroke-width="2.2"/>`;
const glory=(id)=>`${rays(24,54,106,6,'#fff6cf',.7)}<circle cx="120" cy="100" r="64" fill="#fffbe6" opacity=".55"/>`;
const mouth=`<path d="M111 129Q120 132 129 129" stroke="#8a4436" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
const KB={s:['#ffe0bf','#cf9166'],r:['#fff','#b9c4d4'],h:['#e7bb62','#8c5a22']};
Object.assign(gods,{
d:{n:'1  Geschlossener Helm',bg:['#fff0b0','#d99a34','#4d3218'],...KB,g:(id)=>`${glory(id)}${plate(id)}${wing(id)}
 <path d="M80 92Q80 42 120 38Q160 42 160 92L156 146Q142 166 120 174Q98 166 84 146Z" fill="url(#${id}m)" stroke="${L}" stroke-width="2.6"/>
 <path d="M140 44Q160 56 160 92L156 146Q142 166 120 174Q142 140 146 96Q148 62 140 44Z" fill="#33415a" opacity=".28"/>
 <path d="M90 74Q94 54 110 48" stroke="#fff" stroke-width="5" opacity=".85" fill="none" stroke-linecap="round"/>
 <g filter="url(#${id}f)"><path d="M86 90L114 97V107L88 102ZM154 90L126 97V107L152 102Z" fill="#ffdf6a"/></g>
 <path d="M85 88L115 96V108L87 103ZM155 88L125 96V108L153 103Z" fill="#2a1a08" stroke="${L}" stroke-width="2"/><path d="M89 93L113 99V104L90 100ZM151 93L127 99V104L150 100Z" fill="#fff3b8"/>
 <path d="M114 38Q120 34 126 38V82L156 78L157 88L126 97V172L120 175L114 172V97L83 88L84 78L114 82Z" fill="url(#${id}g)" stroke="${L}" stroke-width="2.2" stroke-linejoin="round"/>
 ${[[98,120],[98,130],[98,140],[106,125],[106,135],[106,145]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="#1d2636"/><circle cx="${240-x}" cy="${y}" r="2" fill="#1d2636"/>`).join('')}`},
e:{n:'2  Offener Flügelhelm',bg:['#fff3c0','#6f9fd8','#1a2f5c'],...KB,g:(id)=>`${glory(id)}<path d="M88 120H152L156 172H84Z" fill="#59677c" stroke="${L}" stroke-width="2"/><path d="M100 130H140V176H100Z" fill="#a8704c" stroke="${L}" stroke-width="2"/>${plate(id)}${wing(id)}
 ${skin(id)}
 <path d="M89 102Q93 120 106 124Q120 116 134 124Q147 120 151 102Q154 126 141 137Q130 152 120 153Q110 152 99 137Q86 126 89 102Z" fill="url(#${id}h)" stroke="${L}" stroke-width="1.8"/><path d="M106 129Q120 122 134 129Q128 137 120 137Q112 137 106 129Z" fill="#d79c74"/>${mouth}
 ${eyes(98,'#3b8fd6')}${nose}
 <path d="M78 96Q76 42 120 36Q164 42 162 96L158 142L144 152Q150 122 149 96Q138 84 124 86L120 104L116 86Q102 84 91 96Q90 122 96 152L82 142Z" fill="url(#${id}m)" stroke="${L}" stroke-width="2.6" stroke-linejoin="round"/>
 <path d="M91 96Q102 84 116 86L120 104L124 86Q138 84 149 96L151 86Q138 74 120 74Q102 74 89 86Z" fill="url(#${id}g)" stroke="${L}" stroke-width="2"/>
 <path d="M114 38Q120 32 126 38L125 74H115Z" fill="url(#${id}g)" stroke="${L}" stroke-width="2"/><path d="M90 70Q95 54 108 48" stroke="#fff" stroke-width="5" opacity=".85" fill="none" stroke-linecap="round"/>
 <path d="M120 72L127 81L120 90L113 81Z" fill="#6fd0ff" stroke="${L}" stroke-width="1.6"/>`},
f:{n:'3  Mit Lichtschwert',bg:['#fff0b0','#c98a3a','#3c2440'],...KB,g:(id)=>`${glory(id)}
 <circle cx="120" cy="96" r="62" fill="none" stroke="url(#${id}g)" stroke-width="6"/>
 <path d="M84 96Q76 46 120 44Q164 46 156 96Q158 116 168 128Q166 134 160 134Q168 146 176 150Q168 160 152 156L146 176H94L88 156Q72 160 64 150Q72 146 80 134Q74 134 72 128Q82 116 84 96Z" fill="url(#${id}h)" stroke="${L}" stroke-width="2.2" stroke-linejoin="round"/><path d="M86 112Q84 134 76 148M154 112Q156 134 164 148" stroke="#6e431a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M100 130H140V176H100Z" fill="#a8704c" stroke="${L}" stroke-width="2"/>
 ${plate(id)}${skin(id)}
 <path d="M89 104Q93 120 106 124Q120 117 134 124Q147 120 151 104Q154 126 141 137Q130 151 120 152Q110 151 99 137Q86 126 89 104Z" fill="url(#${id}h)" stroke="${L}" stroke-width="1.8"/><path d="M106 129Q120 122 134 129Q128 137 120 137Q112 137 106 129Z" fill="#d79c74"/>${mouth}
 ${eyes(98,'#d9961a')}${nose}
 <path d="M94 89Q104 81 115 89M146 89Q136 81 125 89" stroke="#7a4b1c" stroke-width="3.4" fill="none" stroke-linecap="round"/>
 <path d="M87 100Q78 50 120 47Q162 50 153 100Q150 82 140 76H100Q90 82 87 100Z" fill="url(#${id}h)" stroke="${L}" stroke-width="2"/><path d="M100 64Q106 54 118 51M140 64Q134 54 124 51" stroke="#fff0c0" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/>
 <path d="M86 80Q120 64 154 80V70Q120 54 86 70Z" fill="url(#${id}g)" stroke="${L}" stroke-width="2"/><path d="M120 58L127 67L120 77L113 67Z" fill="#fffbe0" stroke="${L}" stroke-width="1.6"/>
 <g transform="translate(182 0) rotate(7 0 200)"><g filter="url(#${id}f)"><path d="M-9 176V60L0 40L9 60V176Z" fill="#ffe88a"/></g><path d="M-7 176V60L0 42L7 60V176Z" fill="#fffdf0" stroke="#d99a26" stroke-width="1.8"/><path d="M0 56V174" stroke="#ffd76a" stroke-width="2"/><path d="M-24 176H24V186H-24Z" fill="url(#${id}g)" stroke="${L}" stroke-width="2"/><path d="M-5 186H5V222H-5Z" fill="#6b3a22" stroke="${L}" stroke-width="2"/><path d="M-13 194Q-14 189-8 189H9Q15 190 14 196Q15 201 13 205Q14 211 8 213H-8Q-14 212-13 206Q-15 200-13 194Z" fill="url(#${id}m)" stroke="${L}" stroke-width="2.2"/><path d="M-12 197H13M-12 205H12" stroke="#5c6b80" stroke-width="1.8"/></g>`},
});
let k=0;
const lg=(id,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`;
function svg(key,size,mode){const d=gods[key],id=key+k++;return `<svg width="${size}" height="${size}" viewBox="0 0 240 240"><defs>
<radialGradient id="${id}b" cy=".42"><stop stop-color="${d.bg[0]}"/><stop offset=".55" stop-color="${d.bg[1]}"/><stop offset="1" stop-color="${d.bg[2]}"/></radialGradient>
${lg(id+'s',d.s)}${lg(id+'h',d.h)}${lg(id+'r',d.r)}${lg(id+'m',['#f6f9fd','#7f8fa6'])}${lg(id+'w',['#ffffff','#c3cede'])}${lg(id+'g',['#fff0a8','#b8791c'])}<filter id="${id}f" x="-1" y="-2" width="3" height="5"><feGaussianBlur stdDeviation="4"/></filter><clipPath id="${id}c"><circle cx="120" cy="120" r="106"/></clipPath></defs>
<g clip-path="url(#${id}c)" ${mode==='cd'?'style="filter:grayscale(.85) brightness(.55)"':''}><rect width="240" height="240" fill="url(#${id}b)"/>${d.g(id)}</g>
<circle cx="120" cy="120" r="109" fill="none" stroke="${L}" stroke-width="16"/><circle cx="120" cy="120" r="109" fill="none" stroke="${mode==='cd'?'#6b7280':`url(#${id}g)`}" stroke-width="11"/>
${mode==='cd'?`<path d="M120 11A109 109 0 0 1 229 120" fill="none" stroke="#ffd76a" stroke-width="11"/><text x="120" y="158" text-anchor="middle" font-size="112" font-weight="800" fill="#fff" stroke="#0d2238" stroke-width="12" paint-order="stroke" font-family="sans-serif">3</text>`:''}</svg>`}
const html=`<body style="margin:0;background:#0d2238;color:#f1f5f9;font:16px sans-serif;width:780px"><div style="display:flex">${(process.argv[2]||'def').split('').map(x=>`<div style="width:260px;text-align:center;padding:18px 0"><b style="font-size:19px">${gods[x].n}</b><br><div style="margin:12px 0">${svg(x,236)}</div><div style="display:flex;justify-content:center;gap:26px"><div>${svg(x,56)}<br><small>bereit</small></div><div>${svg(x,56,'cd')}<br><small>noch 3 Runden</small></div></div></div>`).join('')}</div></body>`;
const b=await chromium.launch(),p=await b.newPage({viewport:{width:780,height:430},deviceScaleFactor:2});await p.setContent(html);await p.screenshot({path:'schutzgott.png'});await b.close();
