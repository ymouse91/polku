// Axial coordinates, with the origin at the centre.
const colors = [...'KPVSHW']
const cells = []
for(let r=-4;r<=4;r++) for(let q=-4;q<=4;q++){
  const radius = Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))
  if(radius<=4) cells.push({q,r,radius,id:cells.length})
}
const at = (q,r)=>cells.find(c=>c.q===q && c.r===r).id
for(const a of cells) a.near = cells.filter(b=>{
  const q=a.q-b.q,r=a.r-b.r
  return Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))===1
}).map(b=>b.id)

function shuffle(items){
  const result=[...items]
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[result[i],result[j]]=[result[j],result[i]]
  }
  return result
}
// Positions and paired number colours inferred from the supplied board.
function makeBoard(){
  const turns=Math.floor(Math.random()*6), flip=Math.random()<.5
  const numbers={}, paint=[]
  const palette=shuffle(colors)
  const targets=[[1,1],[1,-2],[-2,1],[-1,-3],[4,-1],[-3,4],[0,4],[4,-4],[-4,0]]
  function transform([q,r]){
    if(flip) [q,r]=[r,q]
    for(let n=0;n<turns;n++) [q,r]=[-r,q+r]
    return at(q,r)
  }
  const starts=[[0,1],[1,-1],[-1,1],[0,-1]].map(transform)
  targets.map(transform).forEach((id,i)=>{
    numbers[id]=i+2
    paint[id]=palette[[0,1,2,2,3,0,4,1,5][i]]
  })
  // Fill constrained cells first. Restart if any quota cannot be met.
  for(;;){
    const tiles=paint.slice()
    for(const i of shuffle(starts)){
      const blocked=[...starts,...cells[i].near].map(j=>tiles[j])
      tiles[i]=shuffle(colors).find(k=>!blocked.includes(k))
    }
    const left=Object.fromEntries(colors.map(k=>[k,(k==='K'?11:10)-tiles.filter(t=>t===k).length]))
    const todo=shuffle(cells.filter(c=>!tiles[c.id]))
    while(todo.length){
      let best,options
      for(const c of todo){
        const blocked=c.near.map(i=>tiles[i])
        const choices=colors.filter(k=>left[k] && !blocked.includes(k))
        if(!options || choices.length<options.length){best=c; options=choices}
      }
      if(!options.length) break
      const k=shuffle(options).sort((a,b)=>left[b]-left[a])[0]
      tiles[best.id]=k
      left[k]--
      todo.splice(todo.indexOf(best),1)
    }
    if(todo.length || starts.some(i=>new Set(cells[i].near.map(j=>tiles[j])).size<4)) continue
    const order=shuffle(starts)
    return {tiles,numbers,starts:order,start:order[0]}
  }
}
function numberPoints(n,scores,claimed){
  if(scores[n]!==undefined) return scores[n]
  const reduced=claimed ? claimed.includes(n) : n<Math.max(0,...Object.keys(scores))
  return reduced?Math.ceil(n/2):n
}
function evaluateMove(game){
  const {path,moves,tiles,deck,round,numbers}=game
  const front=path.length>1 && cells[path[0]].near.includes(moves[0])
  const route=front?[...moves].reverse().concat(path):path.concat(moves)
  const ends=moves.length?[moves.at(-1)]:[path[0],path.at(-1)]
  const card=[...(deck[round]||'')]
  const scores={...game.scores}
  for(const id of moves){
    card[card.indexOf(tiles[id])]=null
    const n=numbers[id]
    if(n) scores[n]=numberPoints(n,scores,game.claimed)
  }
  const legal=new Set(ends.flatMap(i=>cells[i].near).filter(i=>!route.includes(i)&&card.includes(tiles[i])))
  return {route,scores,card,legal}
}
const deck='SVKH HHSPK PPWSK KKPWV VVWPK SSVKW WWHPV VWPSK KWSHV SVPHK PWVSH HSPV KSHW KWHV WSPH'.split(' ')
if(typeof module!=='undefined') module.exports={makeBoard,cells,deck,colors,shuffle,evaluateMove}
