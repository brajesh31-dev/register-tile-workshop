export const GOAL=[1,2,3,4,5,6,7,8,0];
export const HISTORY_LIMIT=128;
export const SIZE=3;

export function permutation(board) {
  if(!Array.isArray(board)||board.length!==9||!Array.from(board).every(v=>Number.isInteger(v)&&v>=0&&v<=8)||new Set(board).size!==9) {
    throw new TypeError('Invalid numbered tile permutation.');
  }
  return board;
}

export function inversions(board) {
  permutation(board);
  let count=0;
  for(let i=0;i<9;i++) {
    if(board[i]===0)continue;
    for(let j=i+1;j<9;j++)if(board[j]!==0&&board[i]>board[j])count++;
  }
  return count;
}

export function solvable(board) {
  return inversions(board)%2===0;
}

export function adjacent(a,b) {
  if(!Number.isInteger(a)||a<0||a>8||!Number.isInteger(b)||b<0||b>8)throw new RangeError('Invalid plate position.');
  return Math.abs(Math.floor(a/3)-Math.floor(b/3))+Math.abs(a%3-b%3)===1;
}

export function inspect(board) {
  permutation(board);
  const blank=board.indexOf(0);
  const correct=board.filter((tile,i)=>tile!==0&&tile===i+1).length;
  const legal=board.filter((tile,i)=>tile!==0&&adjacent(i,blank));
  return {blank,correct,legal,won:correct===8&&blank===8};
}

export function slide(board,tile) {
  permutation(board);
  if(!Number.isInteger(tile)||tile<1||tile>8)throw new RangeError('Invalid tile identity.');
  const blank=board.indexOf(0),index=board.indexOf(tile);
  if(!adjacent(index,blank))return board;
  const copy=board.slice();
  copy[blank]=tile;copy[index]=0;
  return copy;
}

export function validatePlate(spec) {
  if(!spec||typeof spec.id!=='string'||typeof spec.name!=='string'||
     !['register','offset','orbit'].includes(spec.id)||!spec.name||
     !Array.isArray(spec.scramble)||!spec.scramble.length||spec.scramble.length>60||
     !Array.from(spec.scramble).every(v=>Number.isInteger(v)&&v>=1&&v<=8))throw new TypeError('Invalid plate definition.');
  const initial=permutation(spec.initial);
  if(!solvable(initial)||inspect(initial).won)throw new TypeError('Plate must be reachable and initially unsolved.');
  let board=GOAL.slice();
  for(const tile of spec.scramble) {
    const next=slide(board,tile);
    if(next===board)throw new TypeError('Invalid authored scramble move.');
    board=next;
  }
  if(!board.every((v,i)=>v===initial[i]))throw new TypeError('Scramble and initial permutation disagree.');
  return {id:spec.id,name:spec.name,initial:initial.slice()};
}

export function catalogue(raw) {
  if(!raw||raw.kind!=='original-fictional-print-plates'||!Array.isArray(raw.plates)||raw.plates.length!==3)throw new TypeError('Invalid plate catalogue.');
  const plates=raw.plates.map(validatePlate);
  if(new Set(plates.map(p=>p.id)).size!==3)throw new TypeError('Duplicate plate.');
  return plates;
}

export function start(plate) {
  return {plate,board:plate.initial.slice(),moves:0,past:[]};
}

export function move(state,tile) {
  if(!Number.isInteger(tile)||tile<1||tile>8)throw new RangeError('Invalid tile identity.');
  if(inspect(state.board).won)return state;
  const board=slide(state.board,tile);
  if(board===state.board)return state;
  return {...state,board,moves:state.moves+1,past:[...state.past,state.board.slice()].slice(-HISTORY_LIMIT)};
}

export function undo(state) {
  if(!state.past.length)return state;
  return {...state,board:state.past.at(-1).slice(),moves:state.moves-1,past:state.past.slice(0,-1)};
}

export function nextFocus(board,tile,key,ctrl=false) {
  permutation(board);
  if(!Number.isInteger(tile)||tile<1||tile>8)throw new RangeError('Invalid tile identity.');
  const pos=board.indexOf(tile),r=Math.floor(pos/3),c=pos%3;
  if(key==='Home'||key==='End') {
    const cells=ctrl?board:board.slice(r*3,r*3+3);
    const choices=cells.filter(Boolean);
    return key==='Home'?choices[0]:choices.at(-1);
  }
  const dirs={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};
  if(!Object.hasOwn(dirs,key))return tile;
  const [dr,dc]=dirs[key];
  let rr=r+dr,cc=c+dc;
  while(rr>=0&&rr<3&&cc>=0&&cc<3) {
    const value=board[rr*3+cc];
    if(value!==0)return value;
    rr+=dr;cc+=dc;
  }
  return tile;
}
