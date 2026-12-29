import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {GOAL,permutation,inversions,solvable,adjacent,inspect,slide,catalogue,validatePlate,start,move,undo,nextFocus,HISTORY_LIMIT} from '../site/model.mjs';
const read=name=>fs.readFileSync(new URL('../site/'+name,import.meta.url));
const raw=JSON.parse(read('catalogue.json')),levels=catalogue(raw);
const neighbors=[[1,3],[0,2,4],[1,5],[0,4,6],[1,3,5,7],[2,4,8],[3,7],[4,6,8],[5,7]];

function swap(word,a,b) {
  const chars=[...word];
  [chars[a],chars[b]]=[chars[b],chars[a]];
  return chars.join('');
}

test('all 81 position pairs agree with independent fixed neighbor list; no wrap',()=>{
  for(let a=0;a<9;a++)for(let b=0;b<9;b++)assert.equal(adjacent(a,b),neighbors[a].includes(b));
});

test('independent BFS enumerates 181,440 reachable and all 362,880 permutations match cycle parity',()=>{
  const goal='123456780',visited=new Set([goal]),queue=[goal];
  for(let cursor=0;cursor<queue.length;cursor++) {
    const word=queue[cursor],blank=word.indexOf('0');
    const nums=[...word].map(Number),runtime=inspect(nums);
    const expectedLegal=neighbors[blank].map(i=>nums[i]).sort((a,b)=>a-b);
    assert.deepEqual(runtime.legal.slice().sort((a,b)=>a-b),expectedLegal);
    for(const n of neighbors[blank]) {
      const next=swap(word,blank,n);
      assert.equal(slide(nums,nums[n]).join(''),next);
      if(!visited.has(next)){visited.add(next);queue.push(next)}
    }
  }
  assert.equal(visited.size,181440);
  let total=0,even=0;
  function enumerate(prefix,remaining) {
    if(remaining.length===0) {
      const word=prefix.join('');
      const numbers=prefix.filter(Boolean).map(x=>x-1);
      const used=new Set();
      let cycles=0;
      for(let i=0;i<8;i++) {
        if(used.has(i))continue;
        cycles++;
        let j=i;
        while(!used.has(j)){used.add(j);j=numbers[j]}
      }
      const parity=(8-cycles)%2===0;
      assert.equal(visited.has(word),parity);
      assert.equal(solvable(prefix),parity);
      if(parity)even++;
      total++;
      return;
    }
    for(let i=0;i<remaining.length;i++)enumerate([...prefix,remaining[i]],remaining.filter((_,j)=>i!==j));
  }
  enumerate([],[0,1,2,3,4,5,6,7,8]);
  assert.equal(total,362880);
  assert.equal(even,181440);
  for(const level of levels)assert.ok(visited.has(level.initial.join('')));
});

test('three original legal scrambles independently reconstructed and restored by inverse moves',()=>{
  const witnesses=[[4,5,7,4,5,8],[6,5,2,8,7,4,1,2,5,6],[3,1,6,7,8,6,2,5,1,2,5,4,7,8]];
  levels.forEach((level,i)=>{
    let word='123456780';
    for(const tile of raw.plates[i].scramble) {
      const a=word.indexOf('0'),b=word.indexOf(String(tile));
      assert.ok(neighbors[a].includes(b));word=swap(word,a,b);
    }
    assert.equal(word,level.initial.join(''));
    let state=start(level);
    assert.equal(inspect(state.board).won,false);
    for(const tile of witnesses[i]) {
      const old=state;
      state=move(state,tile);
      assert.equal(state.moves,old.moves+1);
      assert.equal(state.board.filter((v,j)=>v!==old.board[j]).length,2);
    }
    assert.deepEqual(state.board,GOAL);
    assert.equal(inspect(state.board).won,true);
    assert.equal(move(state,8),state);
    assert.equal(undo(state).moves,witnesses[i].length-1);
  });
});

test('only orthogonal legal moves and truthful Register Bloom intermediate receipt',()=>{
  let state=start(levels[0]);
  assert.deepEqual(inspect(state.board),{blank:4,correct:4,legal:[2,7,6,4],won:false});
  assert.equal(move(state,1),state);
  assert.equal(move(state,8),state);
  state=move(state,4);
  assert.deepEqual(state.board,[1,2,3,7,4,6,5,0,8]);
  assert.deepEqual(inspect(state.board),{blank:7,correct:4,legal:[4,5,8],won:false});
  assert.equal(state.moves,1);
  assert.deepEqual(undo(state).board,levels[0].initial);
});

test('undo retention, reset and no mutation after an illegal move',()=>{
  let state=start(levels[0]);
  const initial=structuredClone(state);
  assert.equal(move(state,3),state);
  assert.equal(undo(state),state);
  for(let i=0;i<140;i++)state=move(state,4);
  assert.equal(state.moves,140);
  assert.equal(state.past.length,HISTORY_LIMIT);
  for(let i=0;i<HISTORY_LIMIT;i++)state=undo(state);
  assert.equal(state.moves,12);
  assert.equal(state.past.length,0);
  assert.equal(undo(state),state);
  assert.deepEqual(start(levels[0]),initial);
});

test('native focus on actual occupied positions with no wrap or blank focus',()=>{
  const b=levels[0].initial;
  assert.equal(nextFocus(b,2,'ArrowDown'),4);
  assert.equal(nextFocus(b,1,'ArrowRight'),2);
  assert.equal(nextFocus(b,3,'ArrowRight'),3);
  assert.equal(nextFocus(b,7,'Home'),7);
  assert.equal(nextFocus(b,7,'End'),6);
  assert.equal(nextFocus(b,6,'Home',true),1);
  assert.equal(nextFocus(b,1,'End',true),8);
  for(const level of levels)for(const n of level.initial.filter(Boolean)) {
    for(const key of ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'])assert.ok(nextFocus(level.initial,n,key)>0);
  }
});

test('reject malformed permutation, nonadjacent scramble, unreachable or mismatched initial state',()=>{
  assert.throws(()=>permutation([1,2,3,4,5,6,7,7,0]));
  assert.throws(()=>permutation(Array(9)));
  assert.equal(inversions([2,1,3,4,5,6,7,8,0]),1);
  assert.equal(solvable([2,1,3,4,5,6,7,8,0]),false);
  assert.throws(()=>validatePlate({...raw.plates[0],initial:[2,1,3,4,5,6,7,8,0]}));
  assert.throws(()=>validatePlate({...raw.plates[0],scramble:[1]}));
  assert.throws(()=>validatePlate({...raw.plates[0],initial:raw.plates[1].initial}));
  assert.throws(()=>catalogue({kind:'bad'}));
  assert.throws(()=>move(start(levels[0]),0));
});

test('exact canonical, local CSP, three distinct SVG originals and hash references',()=>{
  const html=read('index.html').toString(),app=read('app.mjs').toString(),missing=read('404.html').toString();
  assert.deepEqual(Array.from(html.matchAll(/<link rel="canonical" href="([^"]+)">/g),m=>m[1]),['https://brajesh31-dev.github.io/register-tile-workshop/']);
  assert.ok(html.includes("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'"));
  for(const [file,parent] of [['art/register.svg',html],['art/register.svg',app],['art/offset.svg',app],['art/orbit.svg',app],['style.css',html],['style.css',missing],['app.mjs',html],['model.mjs',app],['catalogue.json',app]]) {
    const hash=crypto.createHash('sha256').update(read(file)).digest('hex').slice(0,12);
    assert.ok(parent.includes(file+'?v='+hash),file);
  }
  assert.equal(new Set(['register','offset','orbit'].map(x=>crypto.createHash('sha256').update(read('art/'+x+'.svg')).digest('hex'))).size,3);
});
