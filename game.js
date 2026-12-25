const $=id=>document.getElementById(id)
const key='polku-1'
const names={K:'Keltainen',P:'Punainen',V:'Vihreä',S:'Sininen',H:'Harmaa',W:'Valkoinen'}
const fill={K:'#ffcf47',P:'#ff685f',V:'#63d39a',S:'#51aaf7',H:'#8995a8',W:'#f5f7fc'}
function fresh(){
  const board=makeBoard()
  return {...board,deck:shuffle(deck),round:0,path:[board.start],moves:[],scores:{}}
}
let game
try{game=JSON.parse(localStorage.getItem(key))}catch{}
game ||= fresh()
const xy=i=>[(cells[i].q+cells[i].r/2)*69,cells[i].r*69*Math.sqrt(3)/2]
function preview(){
  const view=evaluateMove(game)
  if(game.locked) view.legal.clear()
  return view
}
const hex='0,-37 32,-18.5 32,18.5 0,37 -32,18.5 -32,-18.5'
function render(){
  if(!game.claimed && !game.moves.length){
    while(game.round<15 && !evaluateMove(game).legal.size){
      game.round++
      game.skipped=(game.skipped||0)+1
    }
  }
  try{if(!game.claimed) localStorage.setItem(key,JSON.stringify(game))}catch{}
  const {round,tiles,numbers,moves}=game
  const {route,scores,card,legal}=preview()
  const done=round===15
  const points=Object.values(scores).reduce((a,b)=>a+b,0)
  const total=points+route.length-61
  const group=(i,body,attrs='')=>`<g transform="translate(${xy(i)})" ${attrs}>${body}</g>`
  let svg=cells.map(({id:i})=>group(i,`<polygon points="${hex}" fill="${fill[tiles[i]]}" opacity="${route.includes(i)?.74:1}"/>
    ${legal.has(i)?`<polygon points="${hex}" transform="scale(.84)" fill="none" stroke="#142231" stroke-width="2.7" stroke-dasharray="5 4"/>`:''}`)).join('')
  svg+=`<polyline points="${route.map(xy).join(' ')}" fill="none" stroke="#101924" stroke-width="8" stroke-linejoin="round"/>`
  for(const i of new Set([route[0],route.at(-1)])){
    svg+=group(i,'<circle r="13" fill="#101924" stroke="white" stroke-width="3"/><circle r="4" fill="white"/>')
  }
  for(const {id:i} of cells){
    const n=numbers[i],taken=route.includes(i)
    const value=n && numberPoints(n,scores,game.claimed)
    const label=n ? `Ruutu ${n}, ${value} ${value===1?'piste':'pistettä'}` : ''
    if(n) svg+=group(i,`<title>${label}</title><circle r="17" fill="${taken?'#101924':'#ffffffec'}" ${value<n?'stroke="#000000" stroke-width="4"':''}/>${taken && value<n?'<circle r="14" fill="none" stroke="white" stroke-width="2"/>':''}<text y="7" text-anchor="middle" fill="${taken?'white':'#101924'}">${value}</text>`,`data-number="${n}"`)
    if(legal.has(i)) svg+=group(i,`<polygon points="${hex}" fill="transparent"/>`,
      `data-id="${i}" tabindex="0" role="button" aria-label="${names[tiles[i]]} ${label}, rivi ${cells[i].r+5}, sarake ${i-cells.find(c=>c.r===cells[i].r).id+1}"`)
  }
  $('board').innerHTML=svg
  $('round').textContent=done?'Peli päättyi':`Kierros ${round+1} / 15`
  $('progress').innerHTML=game.deck.map((_,i)=>`<i class="${i<=round?'lit':''}"></i>`).join('')
  $('count').textContent=done?'':`Käytetty ${moves.length} / ${card.length}`
  $('card').innerHTML=done?`<b>${total} pistettä</b>`:card.map((c,i)=>{
    const k=game.deck[round][i]
    return `<span title="${names[k]}" style="background:${fill[k]}" class="${c?'':'used'}" aria-label="${names[k]}${c?'':' käytetty'}">${c?'':'✓'}</span>`
  }).join('')
  $('undo').disabled=!moves.length || !!game.locked
  $('undo').hidden=done
  const skipping=!done && !game.locked && !moves.length
  $('next').style.backgroundColor=skipping?fill.P:''
  $('next').style.filter=skipping?'none':''
  $('next').textContent=done?'Uusi peli':moves.length?'Seuraava →':'Ohita kierros'
  if(game.claimed){
    $('next').disabled=!!game.locked
    $('next').textContent=done?'Tulokset':game.locked?'Odotetaan…':moves.length?'Valmis ✓':'Ohita kierros'
  }
  $('points').textContent='+'+points
  $('minus').textContent=route.length-61
  $('total').textContent=total
  $('targets').innerHTML=Array.from({length:9},(_,i)=>{
    const n=i+2, value=numberPoints(n,scores,game.claimed)
    return `<span class="${scores[n]?'lit ':''}${value<n?'half':''}" title="Ruutu ${n} · ${value} p">${n}</span>`
  }).join('')
  $('hint').textContent=game.locked?'Siirto vahvistettu. Odotetaan muita pelaajia.':done?'Lopputulos on laskettu.':!legal.size?card.some(Boolean)?'Ei mahdollisia askelia.':'Kaikki värit käytetty.':moves.length?'Jatka samasta päästä tai päätä kierros.':route.length===1?'Valitse katkoviivalla merkitty ruutu.':'Valitse askel reitin jommastakummasta päästä.'
  if(game.auto){
    $('hint').textContent='Ei mahdollisia askelia. Kierros ohitettiin automaattisesti. Odotetaan muita.'
  }else if(game.skipped && !moves.length && !game.locked){
    $('hint').textContent='Ei mahdollisia askelia. Ohitettu automaattisesti '+game.skipped+
      (game.skipped===1?' kierros.':' kierrosta.')+(done?' Peli päättyi.':' Jatka uudella kortilla.')
  }
}
function select(e){
  const node=e.target.closest('[data-id]')
  if((game.claimed && busy) || !node || !preview().legal.has(+node.dataset.id)) return
  game.moves.push(+node.dataset.id)
  render()
  if(e.type==='keydown') ($('board').querySelector('[data-id]')||$('next')).focus()
}
$('board').onclick=select
$('board').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select(e)}}
$('undo').onclick=()=>{if(game.claimed && busy)return;game.moves.pop();render()}
function restart(){game=fresh();render()}
$('next').onclick=()=>{
  if(game.claimed) return submitRound()
  if(game.round===15) return restart()
  const {route,scores}=preview()
  Object.assign(game,{path:route,scores,moves:[],round:game.round+1,skipped:0})
  render()
}
$('help').onclick=()=>$('instructions').showModal()
$('reset').onclick=()=>game.round===15?restart():$('confirm').showModal()
$('fresh').onclick=restart
render()
if('serviceWorker' in navigator && location.protocol!=='file:') navigator.serviceWorker.register('./sw.js')
