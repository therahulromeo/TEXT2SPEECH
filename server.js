const http=require('http');const fs=require('fs');const path=require('path');
const fs2=require('fs');const env=fs2.readFileSync(require('path').join(__dirname,'.env'),'utf8');const API_KEY=env.match(/FISH_API_KEY=(.+)/)[1].trim();
const server=http.createServer(async(req,res)=>{
  if(req.url==='/tts' && req.method==='POST'){
    let body='';req.on('data',d=>body+=d);req.on('end',async()=>{
      try{
        const {text,voice}=JSON.parse(body);
        const voiceId = voice==='Female' ? '933563129e564b19a115bedd57b7406a' : voice==='Old man' ? '28dbb820ad434187bec6b14f7942e50a' : null;
        const bodyObj={text,format:'mp3'};
        if(voiceId)bodyObj.reference_id=voiceId;
        const r=await fetch('https://api.fish.audio/v1/tts',{
          method:'POST',headers:{'Authorization':'Bearer '+API_KEY,'Content-Type':'application/json'},
          body:JSON.stringify(bodyObj)
        });
        const buf=Buffer.from(await r.arrayBuffer());
        res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({audio:buf.toString('base64')}));
      }catch(e){res.writeHead(500);res.end(JSON.stringify({error:e.message}));}
    });
    return;
  }
  let fp=path.join(__dirname,req.url==='/'?'index.html':req.url);
  fs.readFile(fp,(e,d)=>{if(e){res.writeHead(404);res.end('not found');return;}res.writeHead(200);res.end(d);});
});
server.listen(3000,()=>console.log('Server on http://localhost:3000'));
