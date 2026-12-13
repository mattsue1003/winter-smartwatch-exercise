{
const S=[...document.querySelectorAll('.slide')],stage=document.getElementById('stage');
let cur=0;
function scale(){const k=Math.min(innerWidth/1600,innerHeight/900);stage.style.transform=`scale(${k})`;}
addEventListener('resize',scale);scale();

/* fit: grow each card's --fs to the largest that fits */
function fitCard(c,max){
  const base=parseFloat(getComputedStyle(c).getPropertyValue('--fs'))||28;
  let lo=base*0.5,hi=max||base*1.6;
  const ok=()=>c.scrollHeight<=c.clientHeight+1&&c.scrollWidth<=c.clientWidth+1;
  for(let i=0;i<9;i++){const m=(lo+hi)/2;c.style.setProperty('--fs',m+'px');ok()?lo=m:hi=m;}
  c.style.setProperty('--fs',lo+'px');
}
function fitSlide(s){s.querySelectorAll('.card').forEach(c=>{if(!c.dataset.base)c.dataset.base=getComputedStyle(c).getPropertyValue('--fs');c.style.setProperty('--fs',c.dataset.base);});
  s.querySelectorAll('.card').forEach(c=>fitCard(c,parseFloat(c.dataset.base)*1.55));}

const notes=document.getElementById('notes');
function go(i){
  i=Math.max(0,Math.min(S.length-1,i));
  if(window.closeYtG)closeYtG();S[cur].classList.remove('on');cur=i;const s=S[cur];s.classList.add('on');
  fitSlide(s);
  document.getElementById('pg').textContent=`${cur+1} / ${S.length}`;
  document.getElementById('ttl').textContent=s.dataset.title||'';
  document.getElementById('foot').classList.toggle('light',s.classList.contains('blue'));
  document.getElementById('bar').style.width=((cur+1)/S.length*100)+'%';
  notes.innerHTML=`<b>講稿｜${s.dataset.title}</b><br>${s.dataset.note||''}`;
  history.replaceState(null,'','#p'+(cur+1));
  s.querySelectorAll('.fl').forEach(f=>{f.style.width=0;requestAnimationFrame(()=>requestAnimationFrame(()=>f.style.width=f.dataset.w+'%'));});
}
addEventListener('hashchange',()=>{const m=location.hash.match(/^#p(\d+)$/);if(m&&+m[1]-1!==cur)go(+m[1]-1);});
document.fonts&&document.fonts.ready.then(()=>fitSlide(S[cur]));

/* zoom any card / move / light */
const zoom=document.getElementById('zoom'),zin=document.getElementById('zin'),ov=document.getElementById('ov');
const ZSEL='.card,.mv,.lt';let zc=null;
function openZoom(c){zc=c;zin.innerHTML='';zin.className=c.matches('.card')?'card':'';
  if(c.matches('.mv')){const im=c.querySelector('img');zin.innerHTML=`<div style="display:flex;gap:50px;align-items:center;flex:1;min-height:0"><img src="${im.src}" style="width:52%;border-radius:12px"><div style="flex:1;display:flex;flex-direction:column;gap:20px;font-size:var(--fs);line-height:1.5">${c.querySelector('.tx').innerHTML}</div></div>`;zin.querySelectorAll('b').forEach(b=>b.style.fontSize='1.3em');}
  else if(c.matches('.lt')){zin.innerHTML=`<div style="font:700 calc(var(--fs)*1.4)/1.2 var(--serif);color:${getComputedStyle(c).getPropertyValue('--c')}">${c.querySelector('.hd').innerText.replace('\n','　')}</div><div style="font-size:var(--fs);line-height:1.6">${[...c.querySelectorAll('.bd>div')].map(d=>d.outerHTML).join('')}</div>`;}
  else [...c.children].forEach(x=>zin.appendChild(x.cloneNode(true)));
  zin.style.setProperty('--c',getComputedStyle(c).getPropertyValue('--c')||'var(--cobalt)');zoom.classList.add('on');
  zin.style.setProperty('--fs','40px');let lo=30,hi=110;const ok=()=>zin.scrollHeight<=zin.clientHeight+1&&zin.scrollWidth<=zin.clientWidth+1;
  for(let i=0;i<10;i++){const m=(lo+hi)/2;zin.style.setProperty('--fs',m+'px');ok()?lo=m:hi=m;}zin.style.setProperty('--fs',lo+'px');}
function closeZoom(){zoom.classList.remove('on');zc=null;}
function stepZoom(d){const cs=[...S[cur].querySelectorAll(ZSEL)];const k=cs.indexOf(zc)+d;if(cs[k])openZoom(cs[k]);}
stage.addEventListener('click',e=>{const c=e.target.closest(ZSEL);if(c&&!zoom.contains(c)&&!e.target.closest('a,button'))openZoom(c);});
zoom.addEventListener('click',closeZoom);
function toggleOv(){if(ov.classList.toggle('on')){ov.innerHTML=S.map((s,i)=>`<button data-i="${i}" class="${i===cur?'cur':''}"><b>${i+1}</b>${s.dataset.title}</button>`).join('');}}
ov.addEventListener('click',e=>{const b=e.target.closest('button');if(b){ov.classList.remove('on');go(+b.dataset.i);}});
document.getElementById('prev').onclick=()=>go(cur-1);
document.getElementById('next').onclick=()=>go(cur+1);
document.getElementById('ovb').onclick=toggleOv;
document.getElementById('nb').onclick=()=>notes.classList.toggle('on');
addEventListener('keydown',e=>{
  if(zoom.classList.contains('on')){if(e.key==='Escape')closeZoom();else if(e.key==='ArrowRight')stepZoom(1);else if(e.key==='ArrowLeft')stepZoom(-1);return;}
  if(e.key==='Escape'&&ov.classList.contains('on')){ov.classList.remove('on');return;}
  if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();go(cur+1);}
  else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();go(cur-1);}
  else if(e.key==='Home')go(0);else if(e.key==='End')go(S.length-1);
  else if(e.key==='g'||e.key==='G')toggleOv();
  else if(e.key==='n'||e.key==='N')notes.classList.toggle('on');
  else if(e.key==='f'||e.key==='F'){try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});}catch(_){}}
});
let tx=null;addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
addEventListener('touchend',e=>{if(tx===null||zoom.classList.contains('on'))return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>60)go(cur+(d<0?1:-1));tx=null;});

/* heart-rate calculator */
let age=65;const ageEl=document.getElementById('age');
function calc(){ageEl.textContent=age;const m=220-age,r=(a,b)=>`${Math.round(m*a)}–${Math.round(m*b)}`;
  document.getElementById('z1').textContent=r(.5,.63);document.getElementById('z2').textContent=r(.64,.76);document.getElementById('z3').textContent=`${Math.round(m*.77)}+`;}
document.querySelectorAll('[data-age]').forEach(b=>b.onclick=()=>{age=Math.max(40,Math.min(95,age+ +b.dataset.age));calc();});calc();

/* go / no-go */
const vd=document.getElementById('vd'),vt=document.getElementById('vt'),vp=document.getElementById('vp2');
const OC=['#4c8a5b','#c9961f','#b8362a'];
document.querySelectorAll('#gq .opt').forEach(b=>{b.style.setProperty('--oc',OC[+b.dataset.v]);b.onclick=()=>{b.parentNode.querySelectorAll('.opt').forEach(x=>x.classList.toggle('on',x===b));judge();};});
function judge(){const v={};document.querySelectorAll('#gq .opts').forEach(o=>v[o.dataset.k]=+o.querySelector('.on').dataset.v);
  let lv=Math.max(...Object.values(v));const soft=(v.h+v.s+(v.b===1?1:0));if(lv<2&&soft>=2)lv=2;
  const T=[['綠燈：出門動','挑中午前後，暖身 10–15 分鐘後出發'],['黃燈：在家動，或中午短時間','在家 4 招、運動量減一半，注意保暖'],['紅燈：今天休息','輕鬆伸展就好；有胸悶、發燒、血壓很高請就醫']];
  if(v.x===2)T[2][1]='有胸悶、頭暈、發燒：今天不運動，請就醫';
  vd.style.setProperty('--vc',OC[lv]);vt.textContent=T[lv][0];vp.textContent=T[lv][1];}
judge();

/* faq */
document.querySelectorAll('.fq').forEach(f=>f.onclick=()=>f.classList.toggle('show'));

/* week checklist */
const days=[...document.querySelectorAll('.day')];
try{const st=JSON.parse(localStorage.getItem('winter-watch-week')||'[]');days.forEach((d,i)=>d.classList.toggle('done',!!st[i]));}catch(_){}
days.forEach(d=>d.onclick=()=>{d.classList.toggle('done');try{localStorage.setItem('winter-watch-week',JSON.stringify(days.map(x=>x.classList.contains('done'))));}catch(_){}});


/* youtube clips */
const CL=[["Y69QQEiRGRU", "冬天最危險的 4 小時：起床想出門怎麼做", "心臟科 林謂文醫師｜祝你健康"], ["xOb3tr72dxc", "冬天窩在家不運動，小心「成長冬眠期」", "TVBS 新聞"], ["Ear21QYv_gA", "手錶血氧偵測是什麼？醫師解說", "心臟內科醫師｜自由電子報"], ["Y2sVe1IKOSU", "Apple Watch 心電圖 ECG 怎麼操作", "iPhone瘋先生"], ["ZMgIvttjCDI", "開啟跌倒偵測、設定緊急醫療卡", "束褲3C團"], ["PYbzRI9ZKsw", "冬天怎麼穿才保暖：3 層穿法", "祝你健康"], ["VTPR3BodBIA", "天冷運動要小心：暖身怎麼做", "民視新聞"], ["Cq5J_JL_Bs0", "坐姿起立 肌力訓練", "臺北市立大學 活躍老化運動學院"], ["6PRR24CvtHA", "坐著踮腳踏步", "早安健康"], ["cZjDaObAByk", "扶牆挺身 肌力訓練", "臺北市立大學 活躍老化運動學院"], ["0eg2g716Hho", "單腳站立平衡運動", "雙和醫院"], ["38xII3z5RrY", "運動到一半胸悶胸痛怎麼辦", "安妮怎麼了｜全民學急救"], ["hBkbEDyjXpo", "膝關節退化了，還能做什麼運動", "陳相宏醫師｜早安健康"], ["CEvxXrH8-iA", "日行萬步才健康？醫師：7 千步就夠", "八大民生新聞"], ["h5ol6XPpWVE", "拋開日行萬步迷思：刺胳針研究", "人間福報"]];const CM={};CL.forEach(([i,t,s])=>CM[i]={t,s});
const qrOf=i=>{const e=document.querySelector('#ytq [data-q="'+i+'"]');return e?e.innerHTML:''};
const canEmbed=/github\.io$|^localhost$|^127\./.test(location.hostname);
const yt=document.createElement('div');yt.id='yt';yt.setAttribute('role','dialog');yt.setAttribute('aria-label','示範短片');stage.appendChild(yt);
let yl=[];
function playYt(id){const c=CM[id];
  const scr=canEmbed?`<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${c.t}"></iframe>`
    :`<img src="media/yt/${id}.jpg" alt=""><a href="https://youtu.be/${id}" target="_blank" rel="noopener">▶ 在 YouTube 播放</a>`;
  yt.innerHTML=`<div class="pl"><div class="scr">${scr}</div><div class="cap">${c.t}<small>來源：${c.s}　youtu.be/${id}</small></div></div>
  <div class="side"><button class="x" data-x>關閉 ESC</button><div class="qrb">${qrOf(id)}手機掃描觀看</div>
  <div class="lst">${yl.length>1?yl.map(i=>`<button data-p="${i}" class="${i===id?'cur':''}"><img src="media/yt/${i}.jpg" alt="">${CM[i].t}</button>`).join(''):''}</div></div>`;
  yt.classList.add('on');}
function openYt(ids,id){yl=ids;playYt(id||ids[0]);}
window.closeYtG=()=>closeYt();function closeYt(){yt.classList.remove('on');yt.innerHTML='';}
yt.addEventListener('click',e=>{const p=e.target.closest('[data-p]');if(p)playYt(p.dataset.p);else if(e.target.closest('[data-x]')||e.target===yt)closeYt();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&yt.classList.contains('on')){e.stopImmediatePropagation();closeYt();}},true);
S.forEach(s=>{if(!s.dataset.yt)return;const ids=s.dataset.yt.split(',');const b=document.createElement('button');b.className='ytbtn';b.innerHTML=`▶ 示範短片${ids.length>1?' '+ids.length+' 支':''}`;b.onclick=()=>openYt(ids);s.appendChild(b);});
const ylib=document.getElementById('ylib');
ylib.innerHTML=CL.map(([i,t,s])=>`<button class="yc" data-y="${i}"><img src="media/yt/${i}.jpg" alt=""><span class="tt">${t}</span><span class="sr">${s}</span><span class="q">${qrOf(i)}</span></button>`).join('');
ylib.addEventListener('click',e=>{const b=e.target.closest('[data-y]');if(b)openYt(CL.map(c=>c[0]),b.dataset.y);});
const h=location.hash.match(/^#p(\d+)$/);go(h?+h[1]-1:0);
}
