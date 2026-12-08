/* Move existing controls, preserving IDs, state and event bindings. */
(() => {
  const el = id => document.getElementById(id);
  if (!el('controls')) return;
  const header = document.createElement('header'); header.id = 'atelierHeader';
  header.innerHTML = '<div class="atelierBrand">Piano Atelier<small>LE SALON DE MUSIQUE</small></div><div id="headerActions"></div><button class="btn" id="settingsOpen" aria-controls="controls">⚙ 演奏设置</button>';
  document.body.append(header);
  ['importBtn','playlistBtn'].forEach(id => el('headerActions').append(el(id)));
  const sketchBtn=document.createElement('button');sketchBtn.className='btn sketchToggle';sketchBtn.id='sketchBtn';
  sketchBtn.textContent=sketchMode?'✦ 洛可可':'✎ 简笔画';sketchBtn.setAttribute('aria-pressed',String(sketchMode));
  sketchBtn.title=sketchMode?'切回洛可可丝绸风格':'切换为牛皮纸简笔画风格';
  sketchBtn.onclick=()=>toggleSketch();el('headerActions').append(sketchBtn);
  const transport = document.createElement('nav');transport.id='transport';transport.setAttribute('aria-label','播放控制');document.body.append(transport);
  ['restartBtn','playBtn','timeLabel','progressWrap','recBtn'].forEach(id=>transport.append(el(id)));
  el('controls').append(el('practiceBar'));
  el('settingsOpen').onclick=()=>{const closed=document.body.classList.toggle('controls-collapsed');try{localStorage.setItem('piano-controls-collapsed',closed?'1':'0')}catch{} el('settingsOpen').setAttribute('aria-expanded',String(!closed));};
  for(const cls of ['rococoCorner','rococoCorner right']){const d=document.createElement('div');d.className=cls;d.setAttribute('aria-hidden','true');document.body.append(d)}
  document.querySelectorAll('input[type=range],select').forEach(e=>{if(!e.hasAttribute('aria-label'))e.setAttribute('aria-label',e.parentElement.textContent.trim().split('\n')[0]);});
  el('settingsOpen').setAttribute('aria-expanded',String(!document.body.classList.contains('controls-collapsed')));
  // Match the approved composition: three compact groups, with secondary tools tucked away.
  const panel=el('controls');
  const section=(title)=>{const group=document.createElement('section');group.className='salonGroup';const h=document.createElement('h2');h.textContent=title;group.append(h);panel.append(group);return group;};
  const row=id=>el(id).closest('.sliderBox');
  const sound=section('♬  声音');
  ['voicingSel','volSlider','reverbSlider','pedalChk'].forEach(id=>sound.append(row(id)));
  const practice=section('◎  练习'); practice.append(el('practiceBar'));
  const capture=section('◉  录制设置'); ['resSel','fmtSel'].forEach(id=>capture.append(row(id)));
  const more=document.createElement('details');more.className='salonMore';more.innerHTML='<summary>曲库、音源与更多设置</summary>';panel.append(more);
  ['songSearch','searchBtn','refreshLibBtn'].forEach(id=>more.append(el(id)));
  ['speedSlider','versionSel','sourceSel'].forEach(id=>more.append(row(id)));
  more.append(el('collapseBtn'));
  const shell=document.createElement('div');shell.className='salonShell';shell.setAttribute('aria-hidden','true');panel.prepend(shell);
  el('recBtn').textContent='● 录制';el('headerActions').append(el('recBtn'));
  const speed=row('speedSlider');transport.append(speed);
  const toggleSound=document.createElement('button');toggleSound.className='btn transportSound';toggleSound.textContent='♬';toggleSound.title='打开声音设置';toggleSound.onclick=()=>{document.body.classList.remove('controls-collapsed');sound.scrollIntoView({block:'nearest'});};transport.append(toggleSound);
  const frame=document.createElement('div');frame.className='salonFrame';frame.setAttribute('aria-hidden','true');frame.innerHTML='<i class="floralFoot left"></i><i class="floralFoot right"></i><i class="shellFoot"></i>';document.body.append(frame);
  // 金框由 canvas 键盘几何驱动，避免 vh/vw 与琴键错位（详见 index.html syncSalonFrame）
  if(typeof syncSalonFrame==='function')syncSalonFrame();
  for(const cls of ['referenceFlora','referenceKeyboardTrim']){const ornament=document.createElement('div');ornament.className=cls;ornament.setAttribute('aria-hidden','true');document.body.append(ornament);}
  const logo=document.createElement('div');logo.className='referenceLogo';logo.setAttribute('aria-hidden','true');document.body.append(logo);
  el('importBtn').textContent='↧ 导入 MIDI';
  el('playlistBtn').firstChild.textContent='♬ 曲库 (';
  const resizeKeys=()=>{if(typeof buildKeys==='function')buildKeys();};
  new MutationObserver(resizeKeys).observe(document.body,{attributes:true,attributeFilter:['class']});resizeKeys();
  el('settingsOpen').setAttribute('aria-label','展开或收起设置');
})();
