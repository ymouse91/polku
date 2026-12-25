const http=require('node:http')
const fs=require('node:fs')
const types={'online.js':'text/javascript','index.html':'text/html; charset=utf-8','game.js':'text/javascript','board.js':'text/javascript','sw.js':'text/javascript','style.css':'text/css','app.webmanifest':'application/manifest+json','icon192.png':'image/png','icon512.png':'image/png'}
const {action}=require('./rooms.cjs')
const lan=process.argv.includes('--lan')
const port=Number(process.env.PORT||(lan?48951:8174))
function allowed(ip){
 if(!require('node:net').isIPv4(ip)) return false
 const [a,b]=ip.split('.').map(Number)
 return ip==='127.0.0.1'||a===192&&b===168||a===10||a===172&&b>=16&&b<=31||a===100&&b>=64&&b<=127
}
http.createServer(async(req,res)=>{
 const host=req.headers.host||''
 if(!allowed(req.socket.remoteAddress)||!(allowed(host.split(':')[0])||host.split(':')[0]==='localhost')||
    (req.headers.origin && req.headers.origin!=='http://'+host))return res.writeHead(403).end()
 res.setHeader('Cache-Control','no-store')
 if(req.url==='/api' && req.method==='POST' && req.headers['content-type']==='application/json'){
   res.setHeader('Content-Type','application/json; charset=utf-8')
   let body=''
   try{
     req.setEncoding('utf8')
     for await(const part of req){
       body+=part
       if(body.length>2048)return res.writeHead(413).end()
     }
     res.end(JSON.stringify(action(JSON.parse(body))))
   }catch(e){res.writeHead(400).end(JSON.stringify({error:e.constructor===Error?e.message:'Virheellinen pyyntö.'}))}
   return
 }
 const name=req.url.slice(1)||'index.html'
 if(!Object.hasOwn(types,name))return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':types[name]})
 res.end(fs.readFileSync(require('node:path').join(__dirname,name)))
 }).listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{
 if(lan){
   console.log('Polku | Avaa sama kotiverkon osoite kaikilla laitteilla, myös tällä PC:llä.')
   for(const ip of Object.values(require('node:os').networkInterfaces()).flat()){
     if(!ip.internal && allowed(ip.address))console.log('http://'+ip.address+':'+port+'/')
   }
   console.log('Valitse Wi-Fi- tai Ethernet-yhteyden osoite. Pidä ikkuna auki pelin ajan.')
 }
 console.log('Vain tällä tietokoneella: http://127.0.0.1:'+port+'/')
}).on('error',error=>{
 console.error(error.code==='EADDRINUSE'?'Portti '+port+' on varattu. Tarkista, onko peli jo käynnissä.':error.message)
 process.exitCode=1
})
