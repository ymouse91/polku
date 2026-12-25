const {makeBoard,shuffle,deck,evaluateMove}=require('./board.js')
const {randomBytes,randomInt}=require('node:crypto')
const rooms=new Map()
function check(ok,message='Virheellinen pyyntö.'){
  if(!ok) throw new Error(message)
}
function advance(r){
  while(r.started && r.round<15){
    for(const p of r.players){
      if(p.pending) continue
      const view=evaluateMove(state(r,p))
      if(!view.legal.size) p.pending={...view,moves:[],auto:true}
    }
    if(!r.players.every(p=>p.pending)) return
    // Only prior rounds affect the value of a number.
    for(const p of r.players){
      p.path=p.pending.route
      p.scores=p.pending.scores
      p.skipped=p.pending.auto?(p.skipped||0)+1:0
      p.pending=null
      for(const n of Object.keys(p.scores)) if(!r.claimed.includes(+n)) r.claimed.push(+n)
    }
    r.round++
  }
}
function state(r,p){
  return {...r.board,match:r.match,round:r.round,claimed:r.claimed,locked:!!p.pending,
    deck:Array.from({length:15},(_,i)=>i===r.round?r.deck[i]:''),
    auto:!!p.pending?.auto,skipped:p.skipped,path:p.path,moves:p.pending?.moves||[],scores:p.scores}
}
function action({op,code,token,name,moves,round,match=1}){
  let r=rooms.get(code),p
  if(op==='create'||op==='join'){
    check(typeof name==='string' && name.trim() && name.length<=18,'Tarkista pelaajan nimi.')
    name=name.trim()
    if(op==='create'){
      check(rooms.size<200,'Palvelin on täynnä.')
      do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
      r={players:[],match:0,round:0,started:false,claimed:[]}
      rooms.set(code,r)
    }
    check(r,'Huonetta ei löydy.')
    check(!r.started && r.players.length<4,'Peli on alkanut tai huone on täynnä.')
    check(!r.players.some(x=>x.name===name),'Nimi on jo käytössä.')
    p={name,token:randomBytes(24).toString('hex'),scores:{}}
    r.players.push(p)
  }else{
    p=r?.players.find(x=>x.token===token)
    if(!p) return {expired:true}
    if(op==='start'||op==='rematch'){
      check(p===r.players[0],'Vain pelinjohtaja voi aloittaa pelin.')
      check(r.players.length>=2,'Peliin tarvitaan vähintään kaksi pelaajaa.')
      check(op==='start'?!r.started:r.round===15 && match===r.match,'Peli on jo käynnissä.')
      r.board=makeBoard()
      r.deck=shuffle(deck)
      r.match++
      r.round=0
      r.claimed=[]
      r.players.forEach((x,i)=>Object.assign(x,{path:[r.board.starts[i]],scores:{},pending:null,skipped:0}))
      r.started=true
      advance(r)
    }else if(op==='play'){
      check(r.started && match===r.match && r.round<15 && round===r.round && !p.pending,'Kierros on jo vahvistettu.')
      check(Array.isArray(moves)&&moves.length<=5)
      const g=state(r,p)
      for(const id of moves){
        check(evaluateMove(g).legal.has(id),'Siirto ei ole sallittu.')
        g.moves.push(id)
      }
      p.pending={...evaluateMove(g),moves}
      advance(r)
    }else if(op==='remove'){
      const index=r.players.findIndex(x=>x.name===name)
      check(r.players[0]===p && index>0 && Date.now()-r.players[index].seen>90000,'Pelaaja on taas paikalla.')
      r.players.splice(index,1)
      advance(r)
    }else if(op==='leave'){
      r.players.splice(r.players.indexOf(p),1)
      if(!r.players.length) rooms.delete(code)
      else advance(r)
      return {}
    }else check(op==='state')
  }
  p.seen=r.seen=Date.now()
  if(Date.now()-r.players[0].seen>90000){
    r.players.splice(r.players.indexOf(p),1)
    r.players.unshift(p)
  }
  return {code,token:p.token,host:r.players[0]===p,game:r.started?state(r,p):null,
    players:r.players.map(x=>({name:x.name,me:x===p,ready:!!x.pending,
      offline:Date.now()-x.seen>90000,
      total:(x.path?.length||1)-61+Object.values(x.scores).reduce((a,b)=>a+b,0)}))}
}
setInterval(()=>{
  for(const [code,r] of rooms) if(Date.now()-r.seen>6*3600000)rooms.delete(code)
},60000).unref()
module.exports={action,advance}
