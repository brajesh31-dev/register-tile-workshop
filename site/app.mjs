import {catalogue,start,move,undo,inspect,nextFocus} from './model.mjs?v=93517e50444e';
const $=id=>document.getElementById(id);
const ns='http://www.w3.org/2000/svg';
const art={register:'./art/register.svg?v=8e03ac597d48',offset:'./art/offset.svg?v=294b823fbf16',orbit:'./art/orbit.svg?v=b8c5e4ccf991'};
let levels=[],state,focused=1,tiles=[],busy=false;

function element(tag,text,parent) {
  const n=document.createElement(tag);
  n.textContent=text;
  parent.append(n);
  return n;
}
function svg(tag,attrs,parent) {
  const n=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));
  parent.append(n);
  return n;
}
function coords(pos) {return 'R'+(Math.floor(pos/3)+1)+' C'+(pos%3+1)}
function render(message) {
  const result=inspect(state.board);
  $('title').textContent=state.plate.name;
  $('correct').textContent=result.correct+'/8';
  $('moves').textContent=String(state.moves);
  $('empty').textContent=coords(result.blank);
  $('available').textContent=String(result.won?0:result.legal.length);
  $('win').hidden=!result.won;
  $('undo').disabled=!state.past.length;
  $('status').textContent=message||(result.won?'Every printed fragment is back in register.':'Slide a tile next to the blank well.');
  $('blank').dataset.pos=String(result.blank);
  $('blank').setAttribute('aria-label','Blank well, '+coords(result.blank));
  for(let tile=1;tile<=8;tile++) {
    const el=tiles[tile],pos=state.board.indexOf(tile),legal=result.legal.includes(tile)&&!result.won;
    el.dataset.pos=String(pos);
    el.className='tile'+(legal?' movable':'');
    el.disabled=result.won;
    el.tabIndex=!result.won&&tile===focused?0:-1;
    el.setAttribute('aria-label',`Tile ${tile}, ${coords(pos)}, ${tile===pos+1?'in original position':'out of register'}, ${legal?'can slide':'cannot slide'}`);
  }
}

function activate(tile) {
  const prior=state;
  focused=tile;
  state=move(state,tile);
  render(prior===state?'Tile is not adjacent to the blank well; no slide counted.':undefined);
  if(inspect(state.board).won)$('undo').focus();
}

function choose(level) {
  state=start(level);
  $('level').value=level.id;
  $('target').src=art[level.id];
  $('target').alt=level.name+' original target plate with blank lower-right well';
  $('title').textContent=level.name;
  $('board').querySelectorAll('button').forEach(n=>n.remove());
  tiles=[];
  for(let tile=1;tile<=8;tile++) {
    const button=element('button','',$('board'));
    button.type='button';button.dataset.tile=String(tile);
    const fragment=element('span','',button);
    fragment.className='fragment';
    const col=(tile-1)%3,row=Math.floor((tile-1)/3);
    const frame=svg('svg',{viewBox:`${col*100} ${row*100} 100 100`,'aria-hidden':'true'},fragment);
    svg('image',{href:art[level.id],width:300,height:300},frame);
    const number=element('span',String(tile),fragment);
    number.className='badge';number.setAttribute('aria-hidden','true');
    const marker=element('span','',fragment);
    marker.className='legal';marker.setAttribute('aria-hidden','true');
    button.addEventListener('click',()=>activate(tile));
    button.addEventListener('focus',()=>{
      focused=tile;
      for(let i=1;i<=8;i++)if(!tiles[i].disabled)tiles[i].tabIndex=i===tile?0:-1;
    });
    button.addEventListener('keydown',event=>{
      if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      event.preventDefault();
      tiles[nextFocus(state.board,tile,event.key,event.ctrlKey)].focus();
    });
    tiles[tile]=button;
  }
  focused=state.board.find(Boolean);
  render();
}

async function load() {
  if(busy)return;
  busy=true;
  $('workspace').hidden=true;
  $('level').disabled=true;
  $('retry').hidden=true;
  $('load').textContent='Opening the print register…';
  try {
    const response=await fetch('./catalogue.json?v=2f5e36ad20e0');
    if(!response.ok)throw new Error('Catalogue unavailable.');
    levels=catalogue(await response.json());
    $('level').replaceChildren();
    for(const level of levels) {
      const o=element('option',level.name,$('level'));o.value=level.id;
    }
    choose(levels[0]);
    $('level').disabled=false;
    $('workspace').hidden=false;
    $('load').textContent='Three original legally scrambled print plates loaded.';
  } catch {
    $('load').textContent='The local plate register could not be opened. Retry to play.';
    $('retry').hidden=false;
  } finally {busy=false}
}
$('level').addEventListener('change',()=>choose(levels.find(l=>l.id===$('level').value)));
$('undo').addEventListener('click',()=>{state=undo(state);render('Previous slide restored.');});
$('reset').addEventListener('click',()=>{choose(state.plate);$('status').textContent='Original scrambled plate restored.';});
$('retry').addEventListener('click',load);
load();
