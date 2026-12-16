// Guidance advances on simulation time only. Moving targets, failed attempts
// and redoing a lost step never postpone a hint.
let hintStarted=null;
let guidanceWave=-1,bestProgress=-1,lastProgress=0;
let lastRoster=-Infinity,rosterView='';
const speciesTiles=new Map();
let trappedSince=0,trappedPlayer=null;
function updateEscapeHint(cloud){
  const trapped=cloud && !player.bulk &&
    cloudPullFraction(Math.hypot(player.x-cloud.x,player.y-cloud.y))>walkSpeed/dashSpeed;
  if(!trapped || trappedPlayer!==player){
    trappedPlayer=trapped?player:null;
    trappedSince=clock;
  }
  ui.escapeHint.hidden=!trapped || clock-trappedSince<8;
}
function resetGuidance(){
  updateEscapeHint(null);
  hintStarted=null;guidanceWave=-1;bestProgress=-1;lastProgress=0;lastRoster=-Infinity;
}
function hintDelay(){
  const n=mainWave();
  if(n===16)return 150;
  if(n===15)return 120;
  if(stage()?.[2]==='bond'||n===10||n>=19)return 90;
  return 60;
}
function stageProgress(){
  if(!stage())return wave===2?Math.max(0,player.z+player.n-2):0;
  if(stage()[2]!=='bond'||pendingSeed)return samples;
  if(countsForDelivery())return samples+.95;
  if(!followsRecipe())return samples;
  return samples+(player.atoms?.length||1)/(recipe.parts.length+1);
}
function updateGuidance(){
  if(wave===0 || wave>22)return;
  if(wave<=2){
    selectNearest(b=>b!==player && !b.removed && canFuse(player,b));
    trackTarget();
  }
  if(guidanceWave!==wave){
    guidanceWave=wave;lastProgress=clock;bestProgress=-1;
  }
  const progress=stageProgress()+(pendingSeed?0:.01);
  if(progress>bestProgress){
    bestProgress=progress;lastProgress=clock;hintStarted=null;
  }
  if(hintStarted===null && (hintVisible() || recoveryHint()))hintStarted=clock;
}
function recoveryHint(){
  if(wave===1||wave===2)return player.e?'Press X to eject the electron before merging.':'';
  if(!stage() || guidanceWave!==wave || clock-lastProgress<hintDelay() || hintVisible())return '';
  return player.atoms?'Press X to undo a bond and try again.':'';
}
function canSkipStuckWave(){
  return wave>0 && wave<=22 && guidanceWave===wave && hintStarted!==null && clock-hintStarted>=30;
}
function hintVisible(){
  if(!targetBody || targetBody.removed || scaleChange)return false;
  if(wave===1||wave===2)return true;
  if(!stage()||guidanceWave!==wave||clock-lastProgress<hintDelay())return false;
  return stage()[2]!=='bond'||pendingSeed!==null||countsForDelivery()||followsRecipe();
}
function speciesName(b){
  if(b.bulk||b.atoms)return bodyLabel(b);
  if(!b.z)return b.n?'Neutron':'Electron';
  if(b.z===1&&!b.e&&!b.n)return 'Proton';
  if(b.z===1&&b.n===1&&!b.e)return 'Deuteron';
  return elements[b.z]+'-'+(b.z+b.n)+(b.e===b.z?'':' ('+(b.z>b.e?'+':'')+(b.z-b.e)+')');
}
function setLabel(el,text){
  if(el.textContent!==text)el.textContent=text;
}
// Identical glyphs in the arena roster, both galleries and their detail cards.
const atomColours={
  H:'#e5f3ff',He:'#8bdeea',Li:'#cd9cff',C:'#91a2bc',N:'#779aff',O:'#ff7676',
  F:'#9fef95',Na:'#cba3ff',Mg:'#99df91',Si:'#edbc99',P:'#ffac60',S:'#f5da57',
  Cl:'#74dc85',Fe:'#ec9462',Br:'#e78669',I:'#cd95ff',Au:'#ffdc67'
};
function speciesIcon(body,large=false){
  const canvas=document.createElement('canvas');
  const size=large?180:96;
  canvas.width=canvas.height=size;
  canvas.setAttribute('aria-hidden','true');
  const g=canvas.getContext('2d');
  g.translate(size/2,size/2);
  if(body.bulk){
    const scale=size*.36/radius(body);
    g.scale(scale,scale);paintMatter(g,body,0);
    return canvas;
  }
  const atoms=body.atoms||[body];
  const points=body.atoms?structureLayout(body,'atoms').locations:[[0,0]];
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const x=Math.min(...xs),y=Math.min(...ys);
  const w=Math.max(...xs)-x,h=Math.max(...ys)-y;
  const fit=size/(Math.max(w,h)+24);
  g.scale(fit,fit);g.translate(-x-w/2,-y-h/2);
  g.strokeStyle='#cad2df';g.lineWidth=3;
  for(const [a,b] of body.bonds||[]){
    g.beginPath();g.moveTo(...points[a]);g.lineTo(...points[b]);g.stroke();
  }
  atoms.forEach((a,i)=>{
    const [cx,cy]=points[i];
    const free=!a.z || (a.z===1&&!a.n&&!a.e);
    const label=free?(a.z?'p+':a.n?'n':'e\u2212'):symbols[a.z];
    const colour=free?(a.z?'#fa7668':a.n?'#b6c4d4':'#71bbff'):
      atomColours[label]||'hsl('+((a.z*137)%360)+' 65% 72%)';
    const r=atoms.length>1 && a.z===1?7:10;
    g.fillStyle=colour;g.beginPath();g.arc(cx,cy,r,0,2*Math.PI);g.fill();
    if(large || atoms.length===1){
      g.fillStyle='#10151e';g.textAlign='center';g.textBaseline='middle';
      g.font='bold '+(label.length===1?r*1.2:r*.92)+'px system-ui';
      g.fillText(label,cx,cy+.5);
    }
  });
  return canvas;
}
function galleryCompound(rule){
  const atoms=rule.parts.map((symbol,i)=>atomOf(symbol,rule.type==='Primordial ion' && i===1?1:0));
  if(rule.type==='Ionic')balanceSalt(atoms);
  const bonds=atoms.slice(1).map((_,i)=>[bondParent(rule,i+1),i+1]);
  return {...atoms[0],atoms,bonds,rule,product:rule.formula,bondType:rule.type};
}
function configuration(body){
  if(body.bulk)return [body.bulk==='Cloud'?'Soft gas over a dark matter well':'Aggregate of '+body.units+' units'];
  const parts=body.atoms||[body];
  const total=key=>parts.reduce((n,a)=>n+a[key],0);
  const charge=total('z')-total('e');
  const rows=[total('z')+' p  \u00b7  '+total('n')+' n  \u00b7  '+total('e')+' e  \u00b7  Charge '+(charge>0?'+':'')+charge];
  const grouped=new Map();
  for(const a of parts){
    if(!a.z)continue;
    const line=symbols[a.z]+'-'+(a.z+a.n)+'   \u00b7   '+(a.e?'Shells '+shells(a).join(' / '):'No electrons');
    grouped.set(line,(grouped.get(line)||0)+1);
  }
  for(const [line,n] of grouped)rows.push((n>1?n+' \u00d7 ':'')+line);
  return rows;
}
let activeTile=null;
function hideSpeciesHint(){
  ui.elementHint.hidden=true;
  activeTile=null;
}
function bindSpecies(tile,body,title,extra='',anchor=tile){
  if(body)tile.append(speciesIcon(body));
  else tile.textContent='?';
  const rows=body?configuration(body):[];
  if(extra)rows.push(extra);
  tile.setAttribute('aria-label',[title,...rows].join(', '));
  function show(){
    const hint=ui.elementHint;
    activeTile=tile;
    // A modal dialog lives above the normal document stacking order.
    (ui.gallery.open?ui.gallery:document.body).append(hint);
    hint.replaceChildren();
    const heading=document.createElement('strong');
    heading.textContent=title;hint.append(heading);
    if(body)hint.append(speciesIcon(body,true));
    for(const row of rows){
      const line=document.createElement('div');
      line.textContent=row;hint.append(line);
    }
    hint.hidden=false;
    const rect=tile.getBoundingClientRect();
    const left=(rect.left+rect.right-hint.offsetWidth)/2;
    const bounds=anchor.getBoundingClientRect();
    const below=bounds.bottom+10;
    const top=below+hint.offsetHeight<=innerHeight-6?below:bounds.top-hint.offsetHeight-10;
    hint.style.left=Math.max(6,Math.min(left,innerWidth-hint.offsetWidth-6))+'px';
    hint.style.top=Math.max(6,top)+'px';
  }
  tile.onpointerenter=tile.onfocus=tile.onclick=show;
  tile.onpointerleave=tile.onblur=()=>{if(activeTile===tile)hideSpeciesHint()};
}
function rosterEntry(body,badge,fan){
  const tile=document.createElement(fan?'button':'span');
  if(!fan){tile.className='species';tile.tabIndex=0}
  const title=body.product?body.rule.name+' / '+body.product:speciesName(body);
  bindSpecies(tile,{...body},title,body.bondType,fan||tile);
  if(fan){
    const label=document.createElement('span');
    label.textContent=body.bulk?body.units+' units':bodyLabel(body);
    tile.append(label);
  }
  tile.append(badge);
  return tile;
}
function makePile(body,badge){
  const tile=document.createElement('span'),fan=document.createElement('span');
  tile.className='species pile';tile.tabIndex=0;
  fan.className='speciesFan';
  tile.setAttribute('aria-label',(body.bulk||body.atoms?speciesName(body):elements[body.z])+' configurations');
  // Use the element glyph even when the first hydrogen is a bare proton.
  tile.append(speciesIcon(body.z===1 && !body.atoms?{...body,e:1}:body),badge,fan);
  tile.onpointerenter=tile.onfocus=()=>{
    const rect=tile.getBoundingClientRect(),x=(rect.left+rect.right)/2;
    const pad=fan.offsetWidth/2+5;
    fan.style.left='calc(50% + '+(Math.max(pad,Math.min(innerWidth-pad,x))-x)+'px)';
  };
  return {tile,fan,badge,entries:new Map()};
}
// Keep existing DOM nodes in place as counts and neighbouring piles change.
function syncTiles(parent,cache,groups,create){
  for(const [id,item] of cache){
    if(groups.has(id) && item.kind===groups.get(id).kind)continue;
    if(activeTile && item.tile.contains(activeTile))hideSpeciesHint();
    item.tile.remove();cache.delete(id);
  }
  let i=0;
  for(const id of [...groups.keys()].sort()){
    const group=groups.get(id);
    if(!cache.has(id)){
      const badge=document.createElement('b');
      const item=create(group,badge);
      item.kind=group.kind;
      cache.set(id,item);
      parent.insertBefore(item.tile,parent.children[i]||null);
    }
    const {tile,badge,fan,entries}=cache.get(id);
    setLabel(badge,'x'+group.count);
    tile.setAttribute('aria-description',group.count+' in arena');
    if(fan)syncTiles(fan,entries,group.variants,({body},badge)=>({tile:rosterEntry(body,badge,fan),badge}));
    i++;
  }
}
function renderRoster(){
  if(clock-lastRoster<.15 && rosterView===waveView())return;
  lastRoster=clock;
  const groups=new Map();
  for(const b of bodies){
    if(b===player||b.removed)continue;
    const id=b.bulk||b.atoms||!b.z?speciesName(b):symbols[b.z];
    const config=b.bulk?String(b.units):(b.atoms||[b]).map(a=>[a.z,a.n,a.e].join('.')).join('-');
    if(!groups.has(id))groups.set(id,{body:b,count:0,variants:new Map()});
    const group=groups.get(id);
    group.count++;
    if(!group.variants.has(config))group.variants.set(config,{body:b,count:0});
    group.variants.get(config).count++;
    group.kind=group.variants.size>1?'pile':config;
  }
  if(rosterView!==waveView()){
    syncTiles(ui.speciesList,speciesTiles,new Map());
    rosterView=waveView();
  }
  syncTiles(ui.speciesList,speciesTiles,groups,({body,kind},badge)=>kind==='pile'?
    makePile(body,badge):{tile:rosterEntry(body,badge),badge});
}
function waveObjective(){
  if(wave<=2)return wave===1?'Form deuterium':'Build helium-4';
  if(stage()[2]==='bulk')return stage()[1]+' ('+stage()[5]+' merges)';
  return stage()[1];
}
// Approximate ages along the campaign path. Several waves share one era.
const cosmicAges=[
  '3 minutes','3 minutes',
  '20 minutes','10,000 years','100,000 years','380,000 years',
  '400,000 years','1 million years','100 million years',
  '200 million years','200 million years','200 million years','200 million years',
  '0.2 to 9 billion years','9 billion years','9 billion years',
  '9.2 billion years','9.2 billion years','9.2 billion years',
  '9.2 billion years','9.2 billion years','9.2 billion years'
];
function renderHud(){
  ui.assistedSkip.hidden=!canSkipStuckWave();
  const recovery=recoveryHint();
  ui.recoveryHint.hidden=!recovery;
  if(recovery)setLabel(ui.recoveryHint,recovery);
  ui.waveHud.hidden=ui.mission.hidden=!!scaleChange;
  if(scaleChange)return;
  const tutorial=wave===1||wave===2;
  const goal=stage();
  const amount=tutorial?wave:goal?.[5]||1;
  const current=tutorial?stageProgress():Math.min(amount,samples);
  const label=tutorial?'Tutorial '+wave+' / 2':goal?'Wave '+mainWave()+' / 20':homeElement?'Earth':'Planet';
  setLabel(ui.waveIndex,label);
  const story=waveStories[wave-1];
  setLabel(ui.waveName,story?'~'+cosmicAges[wave-1]+' after the Big Bang':practiceRule?.name||'Free play');
  ui.activeRecipe.hidden=goal?.[2]!=='bond';
  if(!ui.activeRecipe.hidden){
    const remaining=goal[4]==='choice'?'':remainingRecipes().map(r=>r.formula).join(' / ');
    const text=countsForDelivery()?'Ready to deliver '+player.product:
      remaining && remaining!==recipe.formula?'Selected '+recipe.formula+'  \u00b7  Remaining '+remaining:'Recipe  '+recipe.name+'  \u00b7  '+recipe.formula;
    setLabel(ui.activeRecipe,text);
  }
  ui.ejectKeys.hidden=wave!==0;
  ui.waveTrack.hidden=ui.progressCount.hidden=wave===0;
  const percent=Math.round(Math.min(1,stageProgress()/amount)*100);
  ui.waveFill.style.width=percent+'%';
  ui.waveTrack.setAttribute('aria-valuenow',String(percent));
  setLabel(ui.progressCount,current+' / '+amount);
  ui.missionSummary.hidden=!story;
  if(ui.mission.tabIndex!==(story?0:-1))ui.mission.tabIndex=story?0:-1;
  setLabel(ui.missionEra,story?.[0]||'');
  setLabel(ui.missionStory,story?.[1]||'');
  if(tutorial||goal)setLabel(ui.objective,waveObjective());
  ui.collectionStatus.hidden=wave!==0;
  if(wave===0){
    const found=Object.values(discoveries).filter(list=>list.length).length;
    if(!practiceRule)setLabel(ui.objective,homeElement?'Explore Earth':'Identify the planet');
    setLabel(ui.collectionStatus,found+' / 118 elements  \u00b7  '+unlocked.size+' / '+recipes.length+' recipes');
  }
  renderRoster();
}
