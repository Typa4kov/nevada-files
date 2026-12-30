/* Nevada Online | Limited Cars. Currency, stock and rewards are server-owned. */
(function(w,d){
'use strict';
if(w.NevadaCases)return;
const RARITY={common:{label:'Обычная',color:'#9FA9B7'},rare:{label:'Редкая',color:'#6599D3'},epic:{label:'Эпическая',color:'#AF82D9'},legendary:{label:'Легендарная',color:'#D9AE6B'},mythic:{label:'Мифическая',color:'#DB747D'}};
const CAR_CLASS={Muscle:'Маслкар',Sports:'Спорткар',Supercar:'Суперкар'};
const shapes={
 muscle:['M18 57 30 47 64 43 90 23 139 23 169 42 204 46 220 54 222 73 202 78 24 78 12 70Z','M78 42 96 28 136 28 155 42Z'],
 sport:['M16 62 28 49 68 42 98 18 143 17 174 40 205 48 222 60 220 72 201 78 24 78 10 70Z','M79 40 102 23 140 22 161 40Z'],
 super:['M13 62 29 48 75 43 105 19 143 18 174 40 210 45 226 58 224 73 202 78 24 78 9 69Z','M84 40 108 24 141 23 162 40Z'],
 411:['M13 63 30 48 70 43 106 18 144 18 177 40 211 44 227 57 225 72 211 78 23 78 9 69Z','M82 40 109 23 142 23 163 39Z'],
 415:['M14 62 31 46 80 43 106 21 146 20 176 41 207 48 221 56 220 72 201 78 23 78 10 70Z','M90 39 110 26 143 25 163 39Z'],
 402:['M16 58 31 44 84 44 106 24 151 25 175 43 209 48 223 56 222 73 203 78 24 78 12 69Z','M93 41 109 29 148 30 163 42Z'],
 429:['M12 61 24 51 85 43 108 31 139 28 168 41 200 44 221 53 225 69 207 78 22 78 9 70Z','M95 43 111 33 137 32 156 42Z'],
 541:['M11 62 30 46 69 43 101 17 142 16 173 39 209 45 225 56 225 72 207 78 24 78 8 70Z','M82 40 104 22 140 21 162 39Z'],
 480:['M14 62 30 48 67 43 94 18 136 15 163 24 180 43 209 49 224 61 221 73 201 78 24 78 10 70Z','M78 40 98 23 134 20 154 27 166 41Z'],
 506:['M14 61 33 46 74 42 101 21 143 21 170 39 204 44 224 55 223 71 203 78 23 78 10 69Z','M84 40 104 26 140 26 158 40Z'],
 451:['M11 65 29 49 74 42 105 16 140 16 171 38 209 43 226 55 224 73 204 78 23 78 7 70Z','M84 39 108 21 137 21 160 38Z']
};
const STYLE="\n:host{all:initial;position:fixed;inset:0;z-index:2147482000;display:block;font:normal 14px/1.35 \"Segoe UI\",Arial,sans-serif;color:#EAE9E5}\n*{box-sizing:border-box}[hidden]{display:none!important}\n.screen{position:absolute;inset:0;overflow:auto;background:radial-gradient(ellipse at 51% -12%,rgba(126,120,105,.27),transparent 42%),radial-gradient(ellipse at 42% 46%,rgba(72,79,79,.16),transparent 68%),linear-gradient(155deg,#1d2022 0%,#111315 53%,#16191b 100%);color:#EEEEE9;scrollbar-color:#555a5a #171a1c}\n.screen:before{content:\"\";position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 58%,rgba(0,0,0,.26) 100%)}\n.page{position:relative;max-width:1535px;min-height:100%;margin:auto;padding:21px clamp(25px,4vw,70px) 25px;display:flex;flex-direction:column;justify-content:center;gap:clamp(12px,2.1vh,25px)}\n.header{display:flex;justify-content:space-between;align-items:center;gap:24px;padding-bottom:15px;border-bottom:1px solid rgba(255,255,255,.085)}\n.mark{display:flex;align-items:center;gap:11px;font-size:12px;letter-spacing:2px;color:#CECCC3;font-weight:700;white-space:nowrap}.mark img{width:24px;height:24px;object-fit:contain;opacity:.94}.mark em{font-style:normal;color:#9CA3A4;font-size:9px;letter-spacing:1.6px}\n.header-right{display:flex;gap:19px;align-items:center}.balance{border-left:1px solid #404548;padding-left:17px;display:flex;align-items:center;gap:10px;white-space:nowrap}\n.coin{width:27px;height:27px;border:1px solid #B49A70;border-radius:50%;display:grid;place-items:center;color:#E5CB9E;font-size:10px;font-weight:800;box-shadow:inset 0 0 10px rgba(206,180,129,.12)}\n.balance small,.stock-meta small{display:block;color:#9CA3A4;font-size:10px;font-weight:650;letter-spacing:.7px;text-transform:uppercase}.balance strong,.stock-meta strong{font-variant-numeric:tabular-nums;font-weight:650;color:#EEECE7;font-size:15px;display:block}\n.close,.secondary{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:8px 11px;background:#282c2e;border:1px solid #434748;border-radius:6px;color:#E0DFD9;font:inherit;cursor:pointer;white-space:nowrap}.close:hover:not(:disabled),.secondary:hover:not(:disabled){background:#383d3e}\n.close kbd{font:600 10px \"Segoe UI\",Arial,sans-serif;color:#A9ADA8;letter-spacing:.8px}.close .x{font:normal 23px/18px Arial,sans-serif;color:#e3e1da}\nbutton:focus{outline:none}button:focus-visible{outline:2px solid #E5C996;outline-offset:3px}button:disabled{opacity:.42;cursor:not-allowed!important}\n.intro{display:flex;align-items:end;justify-content:space-between;gap:18px}.eyebrow{margin:0 0 5px;color:#D1B68B;font-size:10px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase}h1{font-size:clamp(37px,4.2vw,58px);letter-spacing:-.7px;font-weight:720;line-height:1.02;margin:0;color:#F2F1EE}\n.intro p{color:#A8AEAB;max-width:620px;margin:6px 0 0;font-size:13px}.stock-meta{min-width:170px;padding:0 0 1px}.stock-meta strong{font-size:18px;font-weight:700}.stock-track{margin-top:7px;height:3px;width:100%;background:#3E4344;border-radius:99px;overflow:hidden}.stock-fill{height:100%;background:linear-gradient(90deg,#9C896A,#DDC59A);transition:width .25s ease}\n.reel-area{position:relative;padding:15px 0}.reel{--cw:clamp(133px,13.9vw,205px);--ch:clamp(142px,19vh,194px);--gap:10px;position:relative;height:calc(var(--ch) + 10px);overflow:hidden;border:1px solid #363C3D;border-radius:8px;background:linear-gradient(180deg,#141719,#1C2022);box-shadow:0 7px 25px rgba(0,0,0,.17),inset 0 1px rgba(255,255,255,.04)}\n.strip{display:flex;gap:var(--gap);position:absolute;top:4px;left:0;white-space:nowrap;will-change:transform;transform:translateX(0px)}.reel .card{width:var(--cw);height:var(--ch);flex:none}\n.card{--r:#9FA9B7;position:relative;overflow:hidden;isolation:isolate;display:flex;flex-direction:column;border:1px solid rgba(255,255,255,.10);border-bottom:3px solid var(--r);border-radius:5px;background:radial-gradient(ellipse at 50% 108%,var(--rsoft),transparent 60%),linear-gradient(145deg,#2D3234,#1C2022 80%);padding:10px 12px;min-width:0}.card:before{content:\"\";position:absolute;inset:0;pointer-events:none;z-index:-1;background:linear-gradient(162deg,rgba(255,255,255,.043),transparent 47%);border-radius:inherit}\n.card .rarity{color:var(--r);text-transform:uppercase;letter-spacing:.8px;font-size:9px;font-weight:750;display:flex;align-items:center;gap:5px;line-height:1.1}.rarity:before{content:\"\";width:6px;height:6px;background:var(--r);border-radius:2px;transform:rotate(45deg);display:inline-block}\n.vehicle-art{flex:1 1 0;min-height:35px;width:100%;display:flex;align-items:center;justify-content:center;color:var(--r);position:relative}.vehicle-art svg{width:100%;max-height:100%;overflow:visible}\n.car-name{font-size:clamp(13px,1.15vw,18px);font-weight:750;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.12;color:#F4F3EE;margin-top:3px}.car-class{color:#ACB1AF;font-size:10px;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.selected{border-color:var(--r);border-bottom-width:3px;box-shadow:inset 0 0 0 1px var(--rsoft)}\n.vignette{height:100%;position:absolute;inset:0;z-index:3;pointer-events:none;background:linear-gradient(90deg,#131517 0%,rgba(19,21,23,.91) 3%,rgba(19,21,23,.30) 15%,transparent 29%,transparent 71%,rgba(19,21,23,.30) 85%,rgba(19,21,23,.91) 97%,#131517 100%)}\n.pointer{position:absolute;left:50%;width:0;height:0;z-index:5;pointer-events:none;transform:translateX(-50%);filter:drop-shadow(0 1px 5px #111)}.pointer.top{top:0;border-left:10px solid transparent;border-right:10px solid transparent;border-top:13px solid #E8CF9E}.pointer.bottom{bottom:0;border-left:10px solid transparent;border-right:10px solid transparent;border-bottom:13px solid #E8CF9E}\n.action-area{display:flex;flex-direction:column;align-items:center;gap:6px}\n.primary{min-width:240px;min-height:47px;border:1px solid #E5CBA0;border-radius:6px;background:linear-gradient(180deg,#E1C99F,#BFA378);color:#211D18;font:700 14px \"Segoe UI\",Arial,sans-serif;padding:10px 23px;cursor:pointer;letter-spacing:.1px}.primary:hover:not(:disabled){filter:brightness(1.09)}\n.status{margin:0;min-height:17px;text-align:center;color:#A4ABA8;font-size:12px;line-height:1.3}.status.error{color:#F3B1A8}\n.content-head{display:flex;justify-content:space-between;align-items:end;margin-bottom:8px;gap:12px}h2{font-size:20px;letter-spacing:.15px;margin:0;font-weight:700}.content-head span{font-size:11px;color:#92999B;white-space:nowrap}\n.grid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:7px}.grid .card{height:clamp(116px,15vh,158px);padding:8px 9px}.grid .car-name{font-size:13px}.grid .rarity{font-size:8px}\n.odds{font-size:10px;font-weight:600;color:#B3B7B6;align-self:flex-end;margin-top:3px}\n.footer{font-size:10px;line-height:1.3;color:#969EA0;display:flex;justify-content:space-between;gap:14px;letter-spacing:.2px}\n.modal{position:fixed;inset:0;display:grid;place-items:center;background:rgba(9,11,13,.83);z-index:9;padding:16px}\n.modal-panel{--r:#9FA9B7;position:relative;width:min(460px,100%);padding:26px 26px 22px;background:radial-gradient(ellipse at 50% 10%,var(--rsoft),transparent 58%),linear-gradient(155deg,#282D30,#181C1E);border:1px solid #53595A;border-top:3px solid var(--r);border-radius:10px;box-shadow:0 28px 100px rgba(0,0,0,.55);text-align:center;max-height:95vh;overflow:auto}.modal-panel .eyebrow{color:var(--r);margin-bottom:5px}.modal-panel h2{font-size:30px}\n.prize-card-holder{display:flex;justify-content:center;margin:15px auto 10px;width:min(280px,100%)}.prize-card{width:100%;height:210px;padding:14px 18px;text-align:left;box-shadow:0 8px 30px var(--rsoft)}.prize-card .car-name{font-size:23px}.prize-card .car-class{font-size:12px}\n.modal-copy{color:#C9CDCA;font-size:13px;margin:0 0 18px}.modal-actions{display:flex;gap:9px;justify-content:center;align-items:stretch}.modal-actions .primary,.modal-actions .secondary{min-width:0;flex:1}.modal-actions .secondary{font-weight:650}\n@media(max-width:1100px){.grid{grid-template-columns:repeat(4,minmax(0,1fr))}.grid .card{height:103px}.grid .vehicle-art{min-height:28px}.page{justify-content:flex-start}.car-name{font-size:14px}.grid .car-class{margin-top:2px}}\n@media(max-width:640px){.page{padding:14px 12px;gap:10px}.header{gap:9px}.header-right{gap:7px}.mark{font-size:9px;letter-spacing:.6px;gap:4px}.mark em{display:none}.mark img{width:18px;height:18px}.balance{padding-left:6px;gap:5px}.balance strong{font-size:12px}.balance small{font-size:8px}.coin{width:20px;height:20px}.close{padding:6px}.close kbd{display:none}.stock-meta{min-width:110px}.stock-meta strong{font-size:14px}.intro p{font-size:11px}.eyebrow{font-size:9px}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.footer{display:block}.footer span{display:block}.modal-panel h2{font-size:24px}}\n@media(max-height:650px){.page{padding-top:10px;padding-bottom:12px;gap:10px}.header{padding-bottom:8px}.intro p{margin-top:3px}.reel{--ch:131px}.reel-area{padding:12px 0}.grid .card{height:105px}}\n@media(prefers-reduced-motion:reduce){.stock-fill{transition:none}}\n";
let host=null,shadow=null,refs=null,oldFocus=null,clock=0,frame=0,tx=0,active=null;
const money=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const int=n=>Number.isSafeInteger(n)&&n>=0;
const nonceValue=n=>/^(?:0|[1-9]\d{0,14})$/.test(String(n))?String(n):'';
const packet=p=>{try{if(typeof p==='string')p=JSON.parse(p);if(Array.isArray(p))p=p[0];return p&&typeof p==='object'?p:null;}catch(_){return null;}};
const create=(tag,cls,content,parent)=>{const e=d.createElement(tag);if(cls)e.className=cls;if(content!==null&&content!==undefined)e.textContent=content;if(parent)parent.appendChild(e);return e;};
const elSvg=(tag,attrs,parent)=>{const e=d.createElementNS('http://www.w3.org/2000/svg',tag);Object.keys(attrs).forEach(k=>e.setAttribute(k,String(attrs[k])));if(parent)parent.appendChild(e);return e;};
const clear=node=>{while(node.firstChild)node.removeChild(node.firstChild);};
const hide=(node,hidden)=>{node.hidden=hidden;};
function send(message){try{if(w.cef&&typeof w.cef.SendMessage==='function'){w.cef.SendMessage(message,0);return true;}if(typeof w.cefSendMessage==='function'){w.cefSendMessage(message,0);return true;}}catch(_){}return false;}
function button(parent,cls,text,fn){const b=create('button',cls,text,parent);b.type='button';b.addEventListener('click',fn);return b;}
function applyRarity(el,r){const v=RARITY[r]||RARITY.common;el.style.setProperty('--r',v.color);el.style.setProperty('--rsoft',v.color+'24');}
function silhouette(p){
 const shape=shapes[p.model]||shapes[p.class==='Muscle'?'muscle':p.class==='Supercar'?'super':'sport'];
 const a=elSvg('svg',{viewBox:'0 0 240 102','aria-hidden':'true'},null);
 elSvg('ellipse',{cx:117,cy:84,rx:104,ry:9,fill:'#090b0c','fill-opacity':'.65'},a);
 elSvg('path',{d:shape[0],fill:'currentColor','fill-opacity':'.76',stroke:'#ECEDE8','stroke-opacity':'.42','stroke-width':'.9','stroke-linejoin':'round'},a);
 elSvg('path',{d:shape[1],fill:'#171D23',stroke:'#BFC9D1','stroke-opacity':'.36','stroke-width':'.7'},a);
 elSvg('path',{d:'M23 52 76 48 169 46 206 53',stroke:'#F2F3EF','stroke-opacity':'.36','stroke-width':'1.4',fill:'none','stroke-linecap':'round'},a);
 elSvg('path',{d:'M11 65 26 68 M209 56 222 61',stroke:'#E7DECA','stroke-width':'3','stroke-linecap':'round',fill:'none'},a);
 elSvg('path',{d:'M24 77 203 76',stroke:'#101417','stroke-width':'4','stroke-opacity':'.72',fill:'none'},a);
 [57,184].forEach(cx=>{elSvg('circle',{cx,cy:72,r:17,fill:'#121518',stroke:'#32393D','stroke-width':'2'},a);elSvg('circle',{cx,cy:72,r:9,fill:'#646C70',stroke:'#A5ACAB','stroke-opacity':'.7','stroke-width':'1'},a);elSvg('circle',{cx,cy:72,r:3,fill:'#22282C'},a);});
 return a;
}
function makeCard(p,kind,odds){
 const card=create('article','card '+(kind||''));applyRarity(card,p.rarity);card.dataset.item=String(p.id);
 create('div','rarity',RARITY[p.rarity].label,card);
 const art=create('div','vehicle-art','',card);art.appendChild(silhouette(p));
 const name=create('div','car-name',p.name,card);name.title=p.name;
 create('div','car-class',CAR_CLASS[p.class]||p.class||'Автомобиль',card);
 if(odds!=null)create('span','odds',odds,card);
 return card;
}
function normalizePool(list){
 if(!Array.isArray(list)||list.length<1||list.length>120)return null;
 const ids=new Set(),out=[];
 for(const raw of list){
  if(!raw||typeof raw!=='object')return null;
  const id=Number(raw.id),model=Number(raw.model),item=Number(raw.item);
  if(!int(id)||id===0||ids.has(id)||!int(model)||!int(item)||!raw.name||typeof raw.name!=='string'||!Object.prototype.hasOwnProperty.call(RARITY,raw.rarity))return null;
  ids.add(id);out.push({id,item,model,name:raw.name.slice(0,90),rarity:raw.rarity,class:typeof raw.class==='string'?raw.class.slice(0,45):'',weight:int(raw.weight)?raw.weight:0});
 }
 return out;
}
function stateData(p){return p&&int(p.balance)&&int(p.remaining)&&p.remaining<=50&&nonceValue(p.nonce)!==''?{balance:p.balance,remaining:p.remaining,nonce:nonceValue(p.nonce)}:null;}
function status(s,bad){if(!refs)return;refs.status.textContent=s||'';refs.status.classList.toggle('error',!!bad);}
function eligible(){return !!(active&&active.balance>=active.price&&active.remaining>0&&active.nonce!=='0');}
function controls(){
 if(!refs||!active)return;
 refs.balance.textContent=money(active.balance)+' NV Coins';refs.stock.textContent='Осталось: '+active.remaining+' / '+active.limit;
 refs.stockFill.style.width=(active.remaining/active.limit*100)+'%';
 const busy=active.phase==='request'||active.phase==='spin';
 refs.close.disabled=busy;refs.buy.disabled=active.phase!=='idle'||!eligible();refs.more.disabled=active.phase!=='result'||!eligible();
 hide(refs.refresh,active.phase!=='recover');refs.buy.textContent=active.phase==='request'?'Запрос на сервер…':active.phase==='spin'?'Открываем кейс…':'Открыть кейс · '+money(active.price)+' NV';
}
function restingStatus(){
 if(active.remaining<=0)status('Тираж закончился.',true);
 else if(active.balance<active.price)status('Недостаточно NV Coins для открытия.',true);
 else if(active.nonce==='0')status('Недействительная сессия. Откройте /cases заново.',true);
 else status('После открытия сертификат появится в инвентаре.',false);
}
function weighted(pool){
 const total=pool.reduce((a,p)=>a+p.weight,0);
 if(!total)return pool[Math.floor(Math.random()*pool.length)];
 let r=Math.random()*total;for(const p of pool){r-=p.weight;if(r<0)return p;}return pool[pool.length-1];
}
function buildTrack(winner){
 clear(refs.strip);const cards=[];
 for(let i=0;i<52;i++){
  const p=winner&&i===44?winner:weighted(active.pool);const el=makeCard(p,'ticket');el.dataset.reelIndex=String(i);
  if(winner&&i===44)el.dataset.target='true';refs.strip.appendChild(el);cards.push(el);
 }
 active.cards=cards;active.target=winner?44:4;tx=0;setX(0);
}
function setX(x){tx=x;refs.strip.style.transform='translate3d('+x.toFixed(5)+'px,0,0)';}
function centerX(index,inside){
 const holder=refs.reel.getBoundingClientRect();const card=active.cards[index].getBoundingClientRect();
 return tx+holder.left+holder.width/2-(card.left+card.width*(.5+inside));
}
function alignRest(){if(active&&refs&&active.phase==='idle'&&active.cards.length)setX(centerX(active.target,active.inside||0));}
function dropGrid(){
 clear(refs.grid);const total=active.pool.reduce((n,p)=>n+p.weight,0),showOdds=total>0&&active.pool.every(p=>p.weight>0);
 active.pool.forEach(p=>{const odds=showOdds?(p.weight/total*100).toFixed(1).replace('.',',')+'%':null;refs.grid.appendChild(makeCard(p,'',odds));});
 refs.dropCount.textContent=active.pool.length+' вариантов';
}
function clickBuy(){
 if(!active||active.phase!=='idle'||!eligible())return;
 active.phase='request';active.requestNonce=active.nonce;controls();status('Подтверждаем открытие на сервере…',false);
 if(!send('nvcases|buy|'+active.requestNonce)){active.phase='recover';controls();status('Нет связи с игровым сервером. Обновите состояние.',true);return;}
 const session=active;clock=setTimeout(()=>{if(active===session&&active.phase==='request'){active.phase='recover';controls();status('Ответ задержался. Не повторяйте покупку; обновите данные или проверьте инвентарь.',true);}},18000);
}
function close(){
 if(clock){clearTimeout(clock);clock=0;}if(frame){cancelAnimationFrame(frame);frame=0;}
 if(host){host.remove();host=null;}shadow=refs=active=null;tx=0;
 if(oldFocus&&oldFocus.isConnected&&oldFocus.focus)try{oldFocus.focus();}catch(_){}oldFocus=null;
}
function requestClose(){
 if(!active)return;if(active.phase==='request'||active.phase==='spin'){status('Дождитесь результата открытия.',false);return;}
 send('nvcases|close');close();
}
function retryState(){
 if(!active||active.phase!=='recover'||active.refreshing)return;active.refreshing=true;refs.refresh.disabled=true;status('Уточняем баланс и остаток…',false);
 if(!send('nvcases|open')){active.refreshing=false;refs.refresh.disabled=false;status('Нет связи с сервером.',true);return;}
 const session=active;clock=setTimeout(()=>{if(active===session&&active.phase==='recover'){active.refreshing=false;refs.refresh.disabled=false;status('Сервер не ответил. Вы можете закрыть окно и проверить инвентарь.',true);}},10000);
}
function dismissResult(again){
 if(!active||active.phase!=='result')return;
 hide(refs.modal,true);active.phase='idle';controls();restingStatus();(refs.buy.disabled?refs.close:refs.buy).focus();
 if(again&&eligible())clickBuy();
}
function focusables(){
 if(!shadow||!refs)return [];
 const holder=refs.modal.hidden?shadow:refs.modal;
 return Array.prototype.filter.call(holder.querySelectorAll('button'),b=>!b.disabled&&b.getClientRects().length>0);
}
function key(e){
 if(!host||!active)return;
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();requestClose();return;}
 if(e.key==='Tab'){const b=focusables();if(!b.length){e.preventDefault();e.stopImmediatePropagation();return;}const i=b.indexOf(shadow.activeElement);
  if((e.shiftKey&&i<=0)||(!e.shiftKey&&(i===b.length-1||i<0))){e.preventDefault();e.stopImmediatePropagation();b[e.shiftKey?b.length-1:0].focus();}}
}
w.addEventListener('keydown',key,true);
w.addEventListener('resize',()=>{if(!active||!refs)return;if(active.phase==='idle'||active.phase==='result')setX(centerX(active.target,active.inside||0));});
function mount(){
 oldFocus=d.activeElement;host=create('div','',null,d.body||d.documentElement);host.id='nevada-cases';shadow=host.attachShadow({mode:'open'});
 create('style','',STYLE,shadow);
 const screen=create('section','screen',null,shadow);screen.setAttribute('role','dialog');screen.setAttribute('aria-modal','true');screen.setAttribute('aria-label','Limited Cars');
 const page=create('div','page',null,screen);
 const header=create('header','header',null,page);const mark=create('div','mark',null,header);
 const logo=create('img','',null,mark);logo.alt='';try{logo.src=new URL('./n.webp',scriptBase).href;}catch(_){}
 create('span','', 'NEVADA',mark);create('em','',' / CASES',mark);
 const right=create('div','header-right',null,header);
 const bal=create('div','balance',null,right);create('span','coin','NV',bal);const bl=create('div','',null,bal);create('small','','Ваш баланс',bl);const balance=create('strong','','',bl);
 const closeBtn=button(right,'close','',requestClose);closeBtn.setAttribute('aria-label','Закрыть');create('kbd','','ESC',closeBtn);create('span','x','×',closeBtn);
 const intro=create('div','intro',null,page),left=create('div','',null,intro);
 create('p','eyebrow','КОЛЛЕКЦИОННЫЙ ТИРАЖ',left);create('h1','','Limited Cars',left);create('p','','Сертификаты редких автомобилей · ограниченная серия',left);
 const stockMeta=create('div','stock-meta',null,intro);create('small','','Общий тираж сервера',stockMeta);const stock=create('strong','','',stockMeta);stock.setAttribute('aria-live','polite');const stockTrack=create('div','stock-track',null,stockMeta);const stockFill=create('div','stock-fill',null,stockTrack);
 const reelArea=create('div','reel-area',null,page);create('div','pointer top',null,reelArea);
 const reel=create('div','reel',null,reelArea);reel.setAttribute('aria-label','Лента карточек');const strip=create('div','strip',null,reel);strip.setAttribute('aria-hidden','true');create('div','vignette',null,reel);create('div','pointer bottom',null,reelArea);
 const action=create('div','action-area',null,page);const buy=button(action,'primary','Открыть кейс',clickBuy);const refresh=button(action,'secondary','Обновить состояние',retryState);hide(refresh,true);
 const msg=create('p','status','',action);msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');
 const content=create('section','content',null,page);const ch=create('div','content-head',null,content);create('h2','','Содержимое кейса',ch);const dropCount=create('span','','',ch);const grid=create('div','grid',null,content);
 const footer=create('div','footer',null,page);create('span','','Лимит общий для всех игроков · 50 открытий',footer);create('span','','Награда и остаток определяются сервером',footer);
 const modal=create('div','modal',null,screen);hide(modal,true);modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','Награда за открытие');
 const panel=create('div','modal-panel',null,modal);create('p','eyebrow','НАГРАДА ПОЛУЧЕНА',panel);create('h2','','Поздравляем!',panel);const prize=create('div','prize-card-holder',null,panel);const copy=create('p','modal-copy','',panel);const actions=create('div','modal-actions',null,panel);const take=button(actions,'secondary','Забрать',()=>dismissResult(false));const more=button(actions,'primary','Открыть ещё',()=>dismissResult(true));
 refs={screen,balance,stock,stockFill,close:closeBtn,reel,strip,buy,status:msg,grid,dropCount,modal,panel,prize,copy,take,more,refresh};
}
const scriptBase=(d.currentScript&&d.currentScript.src)||w.location.href;
// Cubic Bezier(0.08, 0.82, 0.17, 1): solve x(t), then evaluate y(t).
function easing(x){
 const bx=t=>3*(1-t)*(1-t)*t*.08+3*(1-t)*t*t*.17+t*t*t;
 const by=t=>3*(1-t)*(1-t)*t*.82+3*(1-t)*t*t+t*t*t;
 let lo=0,hi=1;for(let i=0;i<20;i++){const m=(lo+hi)/2;if(bx(m)<x)lo=m;else hi=m;}return by((lo+hi)/2);
}
function showWinner(prize){
 if(!active||!refs)return;active.phase='result';active.cards[44].classList.add('selected');applyRarity(refs.panel,prize.rarity);clear(refs.prize);refs.prize.appendChild(makeCard(prize,'prize-card'));
 refs.copy.textContent='Сертификат «'+prize.name+'» уже выдан сервером в ваш инвентарь.';hide(refs.modal,false);controls();status('Награда получена: '+prize.name+'.',false);refs.take.focus();
}
function spin(prize){
 active.phase='spin';active.inside=(Math.random()-.5)*.24;buildTrack(prize);setX(centerX(4,0));controls();status('Результат определён сервером. Останавливаем ленту…',false);
 const session=active,start=tx,duration=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches?180:5000;let started=null;
 function step(now){
  if(active!==session||!refs||active.phase!=='spin')return;if(started===null)started=now;
  const progress=Math.min(1,Math.max(0,(now-started)/duration));const target=centerX(44,active.inside);
  setX(progress===1?target:start+(target-start)*easing(progress));
  if(progress<1){frame=requestAnimationFrame(step);return;}
  frame=requestAnimationFrame(()=>{if(active!==session||!refs)return;setX(centerX(44,active.inside));frame=0;showWinner(prize);});
 }
 frame=requestAnimationFrame(step);
}
function show(payload){
 const p=packet(payload),data=stateData(p),pool=p&&normalizePool(p.pool);
 if(!data||!pool||p.limit!==50||p.price!==1500)return false;
 if(active&&(active.phase==='request'||active.phase==='spin'||active.phase==='result'))return false;
 if(!host)mount();if(clock){clearTimeout(clock);clock=0;}
 active=Object.assign(data,{pool,price:p.price,limit:p.limit,phase:'idle',requestNonce:'',refreshing:false,cards:[],inside:0,target:4});
 hide(refs.modal,true);refs.refresh.disabled=false;buildTrack(null);dropGrid();controls();restingStatus();alignRest();
 (refs.buy.disabled?refs.close:refs.buy).focus();return true;
}
function result(payload){
 const p=packet(payload);if(!active||!p||!['request','recover'].includes(active.phase)||!active.requestNonce)return false;
 if(p.requestNonce!==undefined&&nonceValue(p.requestNonce)!==active.requestNonce)return false;
 const data=stateData(p),winner=active.pool.find(x=>x.id===Number(p.id));
 if(!data||!winner||data.nonce===active.requestNonce){if(clock){clearTimeout(clock);clock=0;}active.phase='recover';controls();status('Получен неполный ответ. Проверьте инвентарь и обновите данные.',true);return false;}
 if(clock){clearTimeout(clock);clock=0;}Object.assign(active,data);active.requestNonce='';active.refreshing=false;spin(winner);return true;
}
function error(payload){
 const p=packet(payload);if(!active||!p||!['request','recover','idle'].includes(active.phase))return false;
 if(p.requestNonce!==undefined&&active.requestNonce&&nonceValue(p.requestNonce)!==active.requestNonce)return false;
 if(clock){clearTimeout(clock);clock=0;}const data=stateData(p);
 if(data){Object.assign(active,data);active.phase='idle';active.requestNonce='';}else active.phase='recover';
 active.refreshing=false;refs.refresh.disabled=false;controls();status(typeof p.message==='string'?p.message.slice(0,240):'Сервер отклонил запрос.',true);return true;
}

// Keep the restored legacy shop, including all its native products and actions.
// Scope presentation-only currency corrections to the original DonationShop component.
function legacyNvLabels(){
 create('style','', '.donation-shop .ui-az-coin::before{content:"NV"!important;font-family:"Segoe UI",Arial,sans-serif!important;font-weight:800!important;font-size:.80em!important;letter-spacing:-.03em}', d.head||d.documentElement);
 const selector='.donation-shop';
 function relabel(s){return String(s).replace(/(^|[^A-Za-zА-Яа-яЁё])(?:AZ|АЗ)(?:[\s-]*coins?)?(?=$|[^A-Za-zА-Яа-яЁё])/gi,(full,edge)=>edge+(/coins?/i.test(full.slice(edge.length))?'NV Coins':'NV'));}
 function scan(root){
  if(!root||!root.isConnected)return;
  const walker=d.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
  while((n=walker.nextNode())){if(!n.parentElement||/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName))continue;const next=relabel(n.nodeValue);if(next!==n.nodeValue)n.nodeValue=next;}
  for(const node of root.querySelectorAll('[title],[aria-label],[placeholder]'))for(const k of ['title','aria-label','placeholder']){const old=node.getAttribute(k);if(old!==null){const next=relabel(old);if(next!==old)node.setAttribute(k,next);}}
  const suffix=root.querySelector('.donation-shop__balance-currency-caption');
  if(suffix&&/^\s*coins\s*$/i.test(suffix.textContent)&&suffix.textContent!=='Coins')suffix.textContent='Coins';
 }
 let scheduled=false;
 const schedule=()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;d.querySelectorAll(selector).forEach(scan);});};
 new MutationObserver(records=>{for(const r of records){const t=r.target.nodeType===1?r.target:r.target.parentElement;if(t&&t.closest&&t.closest(selector)){schedule();return;}
  if(r.type==='childList')for(const el of r.addedNodes)if(el.nodeType===1&&((el.matches&&el.matches(selector))||(el.querySelector&&el.querySelector(selector)))){schedule();return;}
 }}).observe(d.body||d.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','aria-label','placeholder']});
 schedule();
}
legacyNvLabels();

w.NevadaCases=Object.freeze({show,result,error,close,open:function(){if(active)return false;return send('nvcases|open');}});
// Both skin pairs are part of the same versioned updater transaction as this all-page script.
w.NevadaMineAssets374375=true;
})(window,document);
