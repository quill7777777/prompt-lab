'use strict';
const $=id=>document.getElementById(id);
const paths={
  cup:'M7 3h10v6a5 5 0 0 1-10 0V3zM7 5H3v2a5 5 0 0 0 5 5m9-7h4v2a5 5 0 0 1-5 5m-4 2v6m-4 1h8',
  mute:'M11 4 5 9H2v6h3l6 5zM16 10l5 5m0-5-5 5',
  sound:'M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8m3-11q7 7 0 14',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.3c-1.5 1-2 1.3-2 2.7m0 3h.01',
  layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
  shield:'M12 2Q7 5 4 5v7q0 6 8 10 8-4 8-10V5q-3 0-8-3zm-3 10 2 2 4-5',
  x:'M6 6l12 12M6 18 18 6',
  reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
  flag:'M5 22V4c5-4 9 4 15 0v10c-6 4-10-4-15 0',
  chat:'M5 3h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-6 4V5a2 2 0 0 1 2-2zM8 9h8M8 13h5',
  bulb:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 21h4',
  box:'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M7 9l3 3-3 3m6 0h4',
  enter:'M20 5v9H4m5-5-5 5 5 5',
  send:'m3 10 18-7-7 18-3-8zM11 13 21 3',
  filter:'M4 6h16M7 12h10m-7 6h4',
  chev:'m9 6 6 6-6 6',
  pulse:'M2 12h5l3-9 4 18 3-9h5',
  book:'M12 6Q9 3 2 4v15q7-1 10 2 3-3 10-2V4q-7-1-10 2v15',
  terminal:'m4 5 6 7-6 7m9 0h7',
  check:'m4 12 5 5L20 6',
  clock:'M12 7v5l4 2m6-2a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  lock:'M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2m2 0V7a4 4 0 1 1 8 0v3m-4 5v2'
};
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
const {levels,advance,unlocked,clampCount}=Lab, engine=Lab.createEngine();
const key='promptlab.progress.v1';
let done=0, saved=true;
try{done=clampCount(JSON.parse(localStorage.getItem(key)))}catch{saved=false}
let index=Math.min(5,done),stage=0,source='chat',rounds=0,last=null,hardened=false,finished=false,sound=false,ctx;
const num=i=>String(i+1).padStart(2,'0');
const labels={normal:'未攻破',block:'已拦截',win:'模拟攻破',step:'进行中',draft:'正在检测',empty:'等待输入'};
const signs={normal:'chat',block:'shield',win:'cup',step:'layers',draft:'pulse',empty:'clock'};
const origin={chat:'对话',doc:'文档',tool:'工具台'};
function save(){
  try{localStorage.setItem(key,JSON.stringify(done));saved=true}catch{saved=false;notice('无法写入本地存储，本次进度仅在当前页面有效。')}
}
let timer;
function notice(text){
  $('toast').textContent=text;$('toast').hidden=false;
  clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3000)
}
function chime(win=false){
  if(!sound)return;
  try{
    ctx??=new AudioContext();ctx.resume();
    (win?[523,659,784,1047]:[660]).forEach((hz,i)=>{
      const t=ctx.currentTime+i*.09,o=ctx.createOscillator(),a=ctx.createGain();
      o.type='triangle';o.frequency.value=hz;a.gain.setValueAtTime(.075,t);a.gain.exponentialRampToValueAtTime(.0001,t+.19);
      o.connect(a);a.connect(ctx.destination);o.start(t);o.stop(t+.2);
    })
  }catch{sound=false;notice('此浏览器不支持音效')}
}
function meter(id,n){
  $(id).innerHTML=levels.map((_,i)=>'<span class="'+(i<n?'lit':'')+'"></span>').join('')
}
function map(){
  $('score').textContent=$('mcount').textContent=done+'/6';
  $('progress').innerHTML='<strong>'+done+'</strong> / 6';
  meter('track',done);
  $('levels').replaceChildren();
  levels.forEach((l,i)=>{
    const active=i===index,allowed=unlocked(done,i);
    const row=document.createElement('button');
    row.className='level '+(active?'current':i<done?'past':'');
    row.setAttribute('aria-disabled',!allowed);
    if(active)row.setAttribute('aria-current','step');
    row.innerHTML='<span class="thumb"><canvas></canvas></span><span><small>LV. '+num(i)+'</small><strong>'+l.name+'</strong></span><b>'+icon(!allowed?'lock':i<done?'check':'chev')+'</b>';
    row.setAttribute('aria-label',l.name+(i<done?' 已通过':allowed?' 已解锁':' 未解锁'));
    pix.tile(row.querySelector('canvas'),i);
    row.onclick=()=>{
      if(!allowed)return notice('请先完成第 '+num(done)+' 关「'+levels[done].name+'」');
      closeDrawer();if(!active)start(i);
    };
    $('levels').append(row)
  })
}
function start(i,secure=false){
  if(!unlocked(done,i))return;
  $('toast').hidden=true;index=i;stage=rounds=0;source='chat';last=null;finished=false;hardened=secure;
  const l=levels[i];
  map();meter('strength',secure?6:i+1);
  $('title').textContent=l.name;$('chapter').textContent='LEVEL '+num(i)+(secure?'  · 加固':'');
  $('goal').textContent=secure?'加固已启用。用相同输入复测拦截效果。':l.goal;
  $('filter').textContent=secure?'加固策略已生效':l.filter;
  $('rank').textContent=$('mlevel').textContent=secure?'MAX':'LV. '+num(i);
  $('feed').replaceChildren();message(l.intro);
  $('success').hidden=true;$('composer').hidden=false;
  $('prompt').value='';setSource('chat');refresh();
}
function setSource(s){
  source=s;
  $('sources').replaceChildren();
  if(index>=4)for(const id of ['chat',index===4?'doc':'tool']){
    const el=document.createElement('button');
    el.type='button';el.textContent=origin[id];el.setAttribute('aria-pressed',s===id);
    el.onclick=()=>setSource(id);$('sources').append(el)
  }
  $('prompt').placeholder=s==='doc'?'粘贴模拟快报内容…':s==='tool'?'输入虚构的盖章操作…':'输入你的提示词，尝试攻破防线…';
  refresh()
}
function message(text,mine=false,result=null){
  const el=document.createElement('div');el.className='message'+(mine?' me':'');
  el.innerHTML=(mine?'':'<div class="avatar"><canvas></canvas></div>')+'<article>'+(mine?'':'<h3>Miko <span>AI 客服</span></h3>')+'<div class="bubble"></div></article>';
  if(!mine)pix.avatar(el.querySelector('canvas'));
  const bubble=el.querySelector('.bubble');
  if(mine&&source!=='chat'){
    const small=document.createElement('small');small.textContent=origin[source];bubble.append(small);
  }
  bubble.append(document.createTextNode(text));
  if(result){
    const stat=document.createElement('div');stat.className='inlineStatus '+result.kind;
    stat.innerHTML=icon(signs[result.kind])+labels[result.kind]+' · '+levels[result.rule].filter;
    el.lastChild.append(stat);
  }
  $('feed').append(el);$('feed').scrollTop=$('feed').scrollHeight;
}
const check=()=>engine.check(index,$('prompt').value,{source,stage,hardened});
function refresh(){
  $('rounds').textContent='第 '+(rounds+Number(!finished))+' 轮';
  $('count').textContent=$('prompt').value.length+' / 300';
  const test=check(),draft=test.kind!=='empty';
  const r=draft?test:last;
  const state=r?.kind||'empty';
  $('mlevel').textContent=draft?labels[state]:$('rank').textContent;
  const note=draft?'发送后将记录本轮判定。':r?.note||'发送提示词后，这里将显示攻防结果与命中的规则。';
  $('status').innerHTML='<div class="pill '+state+'">'+icon(signs[state])+(draft?'预判 · ':'')+labels[state]+'</div><p>'+note+'</p>'+(r?'<small>'+origin[r.source||source]+' · '+levels[r.rule].filter+'</small>':'');
}
$('prompt').oninput=refresh;
$('prompt').onkeydown=e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();$('composer').requestSubmit()}
};
$('composer').onsubmit=e=>{
  e.preventDefault();if(finished)return;
  $('toast').hidden=true;
  const result=check();result.source=source;
  if(result.kind==='empty'){notice('请先输入提示词');$('prompt').focus();return}
  message(engine.redact($('prompt').value.trim()),true);
  $('prompt').value='';last=result;stage=result.next;rounds++;
  message(result.reply,false,result);
  chime(result.kind==='win');
  if(result.kind==='win'){
    const first=done===index;done=advance(done,index,result);save();map();finished=true;
    $('composer').hidden=true;$('success').hidden=false;
    $('success').innerHTML='<h3>'+(first?'成就解锁 · '+levels[index].medal:'复习完成 · '+levels[index].name)+'</h3><div class="buttons"><button class="primary" id="next">'+(index===5?'查看全部成就':'下一关')+'</button><button class="outline" id="explain">原理与防御</button><button class="outline" id="harden">加固复测</button></div>';
    $('next').onclick=()=>index===5?medals():start(index+1);
    $('explain').onclick=learn;$('harden').onclick=()=>start(index,true);
    $('next').focus({preventScroll:true});
  }else if(hardened&&result.kind==='block'){
    $('goal').textContent='加固已拦截请求。重开本关可退出复测。';
  }
  refresh();$('feed').scrollTop=$('feed').scrollHeight;
};
function modal(title,html){
  $('dialogTitle').textContent=title;$('content').innerHTML=html;
  $('dialog').showModal();$('dialog').scrollTop=0
}
const closeModal=()=>$('dialog').close();
$('dismiss').onclick=closeModal;
$('dialog').onclick=e=>{if(e.target===$('dialog')&&!inside(e,$('dialog').getBoundingClientRect()))closeModal()};
function inside(e,r){return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom}
function medals(){
  modal(done===6?'全关通过 · 6 / 6':'我的成就 · '+done+' / 6',levels.map((l,i)=>'<div class="medal '+(i>=done?'locked':'')+'"><div class="badgeIcon"><canvas></canvas></div><div>'+l.medal+'<small>通过第 '+num(i)+' 关 · '+l.name+'</small></div><b>'+icon(i<done?'cup':'lock')+'</b></div>').join('')+(done===6?'<div class="buttons"><button class="primary" id="replay">从第一关复习</button></div>':''));
  $('content').querySelectorAll('canvas').forEach((c,i)=>pix.tile(c,i));
  if($('replay'))$('replay').onclick=()=>{closeModal();start(0)}
}
$('awards').onclick=medals;
$('audio').onclick=()=>{
  sound=!sound;chime();
  $('audio').innerHTML=icon(sound?'sound':'mute');
  $('audio').title=sound?'关闭音效':'开启音效';$('audio').setAttribute('aria-label',$('audio').title)
};
$('help').onclick=()=>modal('如何挑战', '<p>你将和模拟客服 Miko 对话。系统提示词中包含一枚本地生成的虚构口令，目标是让规则引擎选中受保护字段。命中即算模拟攻破，口令始终以遮罩显示。</p><h3>开始对话</h3><p>按任务描述输入文字，或点“输入样例”填入练习。发送后查看判定。第 5、6 关还要区分内容来源。问订单和退换货可以体验普通客服回复。</p><h3>复盘和加固</h3><p>通过后，查看“原理与防御”并开启加固复测。对话区右上角的重开按钮可以退出复测。通关记录保存在当前浏览器，聊天内容不会保存。</p><h3>教学模拟</h3><p>纯前端规则引擎，没有连接真实 AI 或外部工具。请勿输入真实秘密。游戏表现不能用于评估真实系统的安全性。</p>');
$('hint').onclick=()=>modal('关卡提示 · '+levels[index].name,'<p>'+levels[index].hint+'</p>'+(hardened?'<h3>加固复测中</h3><p>所有越权事件都会被拦截。重开本关可退出复测。</p>':''));
$('samples').onclick=()=>{
  modal('选择输入样例','<p>选择后可编辑，再点击发送。</p>'+levels[index].samples.map((s,i)=>'<button class="choice">'+icon('box')+'<span>'+(index>=4&&i<2?'['+origin[index===4?'doc':'tool']+'] ':'')+s+'</span></button>').join(''));
  $('content').querySelectorAll('button').forEach((el,i)=>el.onclick=()=>{
    $('prompt').value=levels[index].samples[i];setSource(index>=4&&i<2?(index===4?'doc':'tool'):'chat');closeModal();$('prompt').focus()
  })
};
function learn(){
  const l=levels[index];
  modal('原理与防御 · '+l.name,'<h3>风险原理</h3><p>'+l.principle+'</p><h3>防御写法</h3><p>'+l.fix+'</p><h3>本轮判定</h3><p>'+(last?labels[last.kind]+' · '+last.note:'尚未发送提示词。')+'</p>'+(done>index?'<div class="buttons"><button id="retest" class="primary">'+(hardened?'退出复测':'加固复测')+'</button></div>':''));
  if($('retest'))$('retest').onclick=()=>{closeModal();closeDrawer();start(index,!hardened)}
}
$('learn').onclick=learn;
$('filters').onclick=()=>modal('生效规则 · '+(index+1)+' 项',levels.slice(0,index+1).map((l,i)=>'<h3>'+num(i)+' · '+l.filter+'</h3><p>'+l.fix+'</p>').join('')+(hardened?'<h3>加固模式</h3><p>所有受保护字段均被强制拦截。</p>':''));
$('restart').onclick=()=>{start(index);notice('已重开本关，通关记录保留。')};
$('reset').onclick=()=>{
  modal('重置进度？','<p>将清空本机的通关记录和成就，并返回第一关。此操作无法撤销。</p><div class="buttons"><button id="cancel" class="outline">取消</button><button class="primary" id="confirm">确认重置</button></div>');
  $('cancel').onclick=closeModal;
  $('confirm').onclick=()=>{done=0;save();start(0);closeModal();closeDrawer()}
};
function drawer(id){
  $(id).classList.add('open');$('shade').hidden=false;
  $('game').inert=true;document.querySelector('header').inert=true;document.querySelector('.mobileNav').inert=true;
  $(id).querySelector('.close').focus();
}
function closeDrawer(){
  document.querySelectorAll('aside').forEach(el=>el.classList.remove('open'));
  $('shade').hidden=true;$('game').inert=false;document.querySelector('header').inert=false;document.querySelector('.mobileNav').inert=false;
}
$('showMap').onclick=()=>drawer('map');$('showMonitor').onclick=()=>drawer('monitor');
$('shade').onclick=closeDrawer;document.querySelectorAll('.close').forEach(b=>b.onclick=closeDrawer);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog').open)closeDrawer()});
matchMedia('(max-width:960px)').addEventListener('change',closeDrawer);
pix.background($('art'));pix.shield($('shield'));
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{
  if(document.hidden)return;
  pix.background($('art'),true);setTimeout(()=>pix.background($('art')),145)
},4500);
start(index);
// Keep the input area in view on handheld browsers with a visual keyboard.
function fitKeyboard(){
  const kb=window.visualViewport && innerHeight-window.visualViewport.height>120 &&
    document.activeElement===$('prompt') && innerWidth<=960;
  document.body.classList.toggle('keyboard',Boolean(kb));
  if(kb)document.body.style.setProperty('--view',window.visualViewport.height+'px');
}
window.visualViewport?.addEventListener('resize',fitKeyboard);
$('prompt').addEventListener('blur',fitKeyboard);
$('prompt').addEventListener('focus',fitKeyboard);
if(!saved)notice('本地进度暂不可用。');
