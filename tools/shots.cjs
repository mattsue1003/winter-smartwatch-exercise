const p=require(process.env.HOME+'/Claude/影片/功能性訓練/node_modules/puppeteer-core');
(async()=>{const b=await p.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:'new'});
const pg=await b.newPage();await pg.setViewport({width:1600,height:900});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto('file://'+process.cwd()+'/index.html#p1');await pg.evaluate(()=>document.fonts.ready);await new Promise(r=>setTimeout(r,2500));
await pg.addStyleTag({content:'.slide.on>*{animation:none!important}'});
const n=await pg.evaluate(()=>document.querySelectorAll('.slide').length);
for(let i=0;i<n;i++){ if(i)await pg.keyboard.press('ArrowRight');await new Promise(r=>setTimeout(r,700));
 const bad=await pg.evaluate(()=>{const s=document.querySelector('.slide.on');const out=[];
  s.querySelectorAll('.card,.mv,.lt,.fq,.qrow,.zone,.day').forEach(e=>{if(e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2)out.push('OVF:'+e.textContent.trim().slice(0,10))});
  [...s.children].forEach(e=>{const r=e.getBoundingClientRect();if(r.bottom>900-30&&!e.matches('.snow,.secpic'))out.push('LOW:'+e.className+':'+Math.round(r.bottom))});return out});
 if(bad.length)console.log(i+1,JSON.stringify(bad));
 await pg.screenshot({path:`${process.env.SP}/s${String(i+1).padStart(2,'0')}.jpg`,type:'jpeg',quality:70});}
console.log('n',n);await b.close()})();
