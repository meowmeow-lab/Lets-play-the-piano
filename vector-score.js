/* Static SVG base + predecoded note atlas: no SVG generation during playback. */
(() => {
  const overlay=ScoreOverlay;
  const originalLoad=overlay.load.bind(overlay),originalDraw=overlay.draw.bind(overlay),originalBind=overlay.bindSong.bind(overlay);
  /* 默认走 Audiveris → MusicXML → Verovio 矢量谱。?score=original 仍可从 URL 强制看原 PDF 位图。 */
  overlay.mode=new URLSearchParams(location.search).get('score')==='original'?'original':'vector';
  const base='assets/scores/ai-de-huiguixian/vector/';
  const getJSON=async url=>{const r=await fetch(url);if(!r.ok)throw Error(r.status);return r.json();};
  const imageFrom=url=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=url;});
  overlay.bindSong=function(song,title){
    originalBind(song,title);
    if(this.mode==='vector'&&this.data&&song&&this.supports(title)){
      this.timeline=ScoreSequence.prepare(this.data,song.duration);this.timelineSong=song;
    }
  };
  overlay.load=function(){
    if(this.mode!=='vector')return originalLoad();
    if(this.pending)return;
    this.pending=Promise.all([getJSON(base+'alignment.json'),getJSON(base+'sprites.json')]).then(async ([data,sprites])=>{
      if(!data.sequence?.length)throw Error('Missing score sequence');
      const [images,atlases]=await Promise.all([
        Promise.all(data.systems.map(s=>imageFrom(base+s.svg))),
        Promise.all(sprites.map(s=>imageFrom(base+s.atlas)))
      ]);
      this.images=images;this.noteAtlases=atlases;this.noteSprites=sprites;this.data=data;
      this.bindSong(Player.song,Player.title);
    }).catch(()=>{this.error=true;toast('矢量谱加载失败，已恢复原谱');this.mode='original';this.pending=null;this.data=null;originalLoad();});
  };
  overlay.switchMode=async function(){
    if(this.pending)await this.pending;
    this.mode=this.mode==='vector'?'original':'vector';this.data=null;this.pending=null;this.timeline=null;this.error=false;this.load();
  };

  /* 矢量五线谱预览：直接展示 Audiveris 识谱 → 规范化 MusicXML → Verovio 生成的 SVG。
     播放谱带用的是同一套 SVG 解码后的图，预览层只做放大查看，不另造谱面。 */
  overlay._ensurePreviewStyle=function(){
    if(document.getElementById('scorePreviewStyle'))return;
    const st=document.createElement('style');st.id='scorePreviewStyle';
    st.textContent=`
#scorePreview{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:rgba(246,233,228,.86);backdrop-filter:blur(5px)}
#scorePreview[hidden]{display:none}
#scorePreview .spCard{position:relative;box-sizing:border-box;width:min(92vw,1180px);max-height:88vh;display:flex;flex-direction:column;padding:20px 24px 16px;border-radius:22px;border:2px solid #d4ac72;background:linear-gradient(#fffaf3,#f7ebe4);box-shadow:0 18px 60px #7a593d33,0 0 0 4px #fff7e8 inset}
#scorePreview .spTitle{font:600 18px/1.3 Georgia,"Times New Roman",serif;color:#6b4d38;letter-spacing:.04em}
#scorePreview .spClose{position:absolute;right:15px;top:13px;width:32px;height:32px;border-radius:50%;border:1px solid #d4ac72;background:#fff8ed;color:#6b4d38;font-size:19px;line-height:1;cursor:pointer}
#scorePreview .spScore{flex:1;min-height:0;width:100%;object-fit:contain;background:#fffdf9;border:1px solid #e6d5c4;border-radius:10px}
#scorePreview .spNav{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:14px}
#scorePreview .spArrow{min-width:34px;height:30px;padding:0 10px;border-radius:16px;border:1px solid #d4ac72;background:#fff8ed;color:#6b4d38;font-size:15px;cursor:pointer}
#scorePreview .spArrow:disabled{opacity:.35;cursor:default}
#scorePreview .spDots{display:flex;gap:4px;flex-wrap:wrap;justify-content:center;max-width:62vw}
#scorePreview .spDot{width:6px;height:6px;border-radius:50%;background:#dcc9b8}
#scorePreview .spDot.on{background:#b8895b;transform:scale(1.35)}`;
    document.head.appendChild(st);
  };
  overlay._stepPreview=function(d){
    if(!this.data||!this.data.systems)return;
    const i=Math.min(this.data.systems.length-1,Math.max(0,this._previewIndex+d));
    if(i===this._previewIndex)return;
    this._previewIndex=i;this._renderPreview();
  };
  overlay._renderPreview=function(){
    const box=document.getElementById('scorePreview');
    if(!box||!this.data)return;
    const systems=this.data.systems,s=systems[this._previewIndex];
    box.querySelector('.spScore').src=base+s.svg;
    box.querySelectorAll('.spDot').forEach((dot,i)=>dot.classList.toggle('on',i===this._previewIndex));
    box.querySelector('.spPrev').disabled=this._previewIndex<=0;
    box.querySelector('.spNext').disabled=this._previewIndex>=systems.length-1;
  };
  overlay.openPreview=function(){
    this.load();
    if(this.pending)this.pending.then(()=>this._showPreview());
    else this._showPreview();
  };
  overlay._showPreview=function(){
    if(!this.data||!this.data.systems?.length){toast('五线谱尚未加载完成，稍后再试');return;}
    this._ensurePreviewStyle();
    let box=document.getElementById('scorePreview');
    if(!box){
      box=document.createElement('div');box.id='scorePreview';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','五线谱预览');
      box.innerHTML='<div class="spCard"><div class="spTitle">爱的回归线 · 五线谱</div><button class="spClose" type="button" aria-label="关闭五线谱">×</button><img class="spScore" alt="Verovio 矢量五线谱"><div class="spNav"><button class="spArrow spPrev" type="button" aria-label="上一段">‹</button><div class="spDots"></div><button class="spArrow spNext" type="button" aria-label="下一段">›</button></div></div>';
      document.body.appendChild(box);
      box.querySelector('.spClose').onclick=()=>{box.hidden=true;};
      box.querySelector('.spPrev').onclick=()=>this._stepPreview(-1);
      box.querySelector('.spNext').onclick=()=>this._stepPreview(1);
      box.addEventListener('click',e=>{if(e.target===box)box.hidden=true;});
      document.addEventListener('keydown',e=>{
        const p=document.getElementById('scorePreview');
        if(!p||p.hidden)return;
        if(e.key==='Escape')p.hidden=true;
        else if(e.key==='ArrowLeft'){e.preventDefault();this._stepPreview(-1);}
        else if(e.key==='ArrowRight'){e.preventDefault();this._stepPreview(1);}
      });
    }
    const dots=box.querySelector('.spDots');
    if(dots.children.length!==this.data.systems.length){
      dots.innerHTML='';
      this.data.systems.forEach(()=>{const d=document.createElement('i');d.className='spDot';dots.appendChild(d);});
    }
    let si=0;
    if(this.timeline&&Player.song&&this.timelineSong===Player.song)si=ScoreSequence.at(this.timeline,Player.playhead).si;
    this._previewIndex=Math.min(si,this.data.systems.length-1);
    this._renderPreview();
    box.hidden=false;
  };

  overlay.ensureModeButton=function(){
    let b=document.getElementById('scoreMode');if(b)return b;
    b=document.createElement('button');b.id='scoreMode';b.className='btn';b.textContent='查看五线谱';b.title='Audiveris → MusicXML → Verovio 矢量谱';
    Object.assign(b.style,{position:'fixed',right:'22px',top:'132px',zIndex:35,fontSize:'12px',padding:'7px 12px'});
    b.onclick=()=>this.openPreview();document.body.appendChild(b);return b;
  };
  overlay.draw=function(g,w,h){
    const supported=this.supports(Player.title),b=this.ensureModeButton();b.hidden=!supported;
    if(this.mode!=='vector')return originalDraw(g,w,h);
    this.ensureButton().hidden=!supported;
    if(!supported||!this.enabled)return;
    this.load();if(!this.data||!Player.song)return;
    if(this.timelineSong!==Player.song)this.bindSong(Player.song,Player.title);
    if(!this.timeline)return;
    const {si,notes}=ScoreSequence.at(this.timeline,Player.playhead);
    const meta=this.noteSprites[si],im=this.images[si],box=this.layout(w,h);
    const scale=Math.min(w*.86/meta.width,(box.height-30)/meta.height);
    const dw=meta.width*scale,dh=meta.height*scale,x=(w-dw)/2,y=box.top+25;
    g.save();
    g.drawImage(im,x,y,dw,dh);
    for(const n of notes){const p=meta.sprites[n.id];if(!p)continue;g.drawImage(this.noteAtlases[si],p.x,p.y,p.w,p.h,x+p.dx*scale,y+p.dy*scale,p.dw*scale,p.dh*scale);}
    g.restore();
  };
})();
