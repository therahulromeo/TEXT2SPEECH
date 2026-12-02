const http=require('http');const fs=require('fs');const path=require('path');
const fs2=require('fs');const env=fs2.readFileSync(require('path').join(__dirname,'.env'),'utf8');const API_KEY=env.match(/FISH_API_KEY=(.+)/)[1].trim();
const server=http.createServer(async(req,res)=>{
  if(req.url==='/tts' && req.method==='POST'){
    let body='';req.on('data',d=>body+=d);req.on('end',async()=>{
      try{
        const {text,voice,lang}=JSON.parse(body);
        const voiceMap={
          'en-US':{Male:null,Female:'933563129e564b19a115bedd57b7406a','Old man':'28dbb820ad434187bec6b14f7942e50a'},
          'zh-CN':{Male:'28df7fe4d3ec45f692af03d0a372805b',Female:'02c739af51cf42b1ada35cc9ba1061f0','Old man':'28dbb820ad434187bec6b14f7942e50a'},
          'hi-IN':{Male:'299fa68785894df38c816180f9472aa2',Female:'4d7609058bd34213b1378b29efbde1f1','Old man':'28dbb820ad434187bec6b14f7942e50a'},
          'es-ES':{Male:'3f45a7fd7a614655a61eb7027b955783',Female:'bfed5c0810a347dbb62e8ccce7f59c48','Old man':'28dbb820ad434187bec6b14f7942e50a'},
          'de-DE':{Male:'40f470ff12064bf1897215b41819147c',Female:'deb28100c45547c8871753ab1fdf9856','Old man':'28dbb820ad434187bec6b14f7942e50a'},
          'it-IT':{Male:'0f24f95139fc42fead865b7a3527fde1',Female:'2f3f972e6cc844dbb9585425be11d385','Old man':'28dbb820ad434187bec6b14f7942e50a'},
          'ta-IN':{Male:'c9cbdcd106524e16850e52b1bd3e89ad',Female:'001c2f131e894b9fbe1a1815d50edab7','Old man':'28dbb820ad434187bec6b14f7942e50a'},
        };
        const voiceId = voiceMap[lang]?.[voice] ?? null;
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
