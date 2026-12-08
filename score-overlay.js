/* Source score overlay. Shares the audio playhead and is included in recordings. */
const ScoreOverlay = {
  beginWaterfall(main,w,h){
    this.layered=this.active();if(!this.layered)return main;
    if(!this.layer)this.layer=document.createElement('canvas');
    const d=main.getTransform().a;
    if(this.layer.width!==Math.round(w*d)||this.layer.height!==Math.round(h*d)){this.layer.width=Math.round(w*d);this.layer.height=Math.round(h*d);}
    const c=this.layer.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.layer.width,this.layer.height);c.setTransform(d,0,0,d,0,0);return c;
  },
  finishWaterfall(main,w,h){
    if(!this.layered)return;this.layered=false;
    const c=this.layer.getContext('2d'),edge=this.layout(w,h).bottom;
    c.save();c.globalCompositeOperation='destination-in';
    const fade=c.createLinearGradient(0,edge,0,edge+70);fade.addColorStop(0,'transparent');fade.addColorStop(1,'#000');
    c.fillStyle=fade;c.fillRect(0,0,w,h);c.restore();main.drawImage(this.layer,0,0,w,h);
  },
  bindSong(song,title){
    if(!this.supports(title))return;
    this.load();if(!this.data || !song)return;
    const byPitch=new Map();
    for(const e of this.data.hands||[]){if(!byPitch.has(e.midi))byPitch.set(e.midi,[]);byPitch.get(e.midi).push(e);}
    for(const n of song.notes){
      const match=(byPitch.get(n.midi)||[]).find(e=>Math.abs(e.t-n.t)<.003);
      if(match){n.hand=match.hand;n.handSource=match.source;}
    }
  },
  data:null, images:[], enabled:true, pending:null, error:false,
  supports(title){return /爱的回归线/.test(title||'');},
  active(){return this.enabled && this.supports(Player.title) && !!this.data;},
  load(){
    if(this.pending)return;
    this.pending=fetch('assets/scores/ai-de-huiguixian/alignment.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(async data=>{
      this.images=await Promise.all(data.systems.map(s=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=`assets/scores/ai-de-huiguixian/${s.id}.png`;})));
      this.data=data;
      this.bindSong(Player.song,Player.title);
    }).catch(()=>{this.error=true;toast('谱面加载失败，请检查本地服务后刷新');});
  },
  layout(w,h){const top=h<650?100:Math.max(110,h*.13);const height=Math.min(h*.27,240);return {top,height,bottom:top+height+28};},
  draw(g,w,h){
    const supported=this.supports(Player.title);
    const btn=this.ensureButton();btn.hidden=!supported;
    if(!supported || !this.enabled)return;
    this.load();if(!this.data)return;
    const t=Player.playhead, ss=this.data.systems;
    let idx=0;for(let i=1;i<ss.length;i++)if(t>=ss[i].start)idx=i;
    const s=ss[idx],im=this.images[idx],box=this.layout(w,h);
    const scale=Math.min((w*.86)/s.width,(box.height-27)/s.height);
    const dw=s.width*scale,dh=s.height*scale,x=(w-dw)/2,y=box.top+24;
    g.save();g.fillStyle='#876449';g.font=`${Math.max(11,Math.min(15,w/100))}px serif`;
    g.fillText(`原谱跟随 · 第 ${s.id.match(/p(\d+)/)[1]} / 6 页 · 第 ${s.measure} 小节起`,x,box.top+12);
    g.drawImage(im,x,y,dw,dh);
    for(const e of this.data.events){
      if(e.t>t)break;if(e.si!==idx||t>=e.end)continue;
      g.beginPath();g.ellipse(x+e.x*scale,y+e.y*scale,12*scale,8*scale,-.3,0,Math.PI*2);
      g.fillStyle=e.hand==='left'?'#6d99da':'#dc7394';g.shadowColor=g.fillStyle;g.shadowBlur=9;g.fill();
    }
    g.restore();
  }
};
ScoreOverlay.ensureButton=function(){
 let b=document.getElementById('scoreToggle');if(b)return b;
 b=document.createElement('button');b.id='scoreToggle';b.className='btn';b.textContent='五线谱：'+(this.enabled?'开':'关');b.hidden=true;
 Object.assign(b.style,{position:'fixed',right:'22px',top:'95px',zIndex:35,fontSize:'12px',padding:'7px 12px'});
 b.onclick=()=>{this.enabled=!this.enabled;b.textContent='五线谱：'+(this.enabled?'开':'关');};document.body.appendChild(b);return b;
};
