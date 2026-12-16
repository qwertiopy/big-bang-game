// Run with node transitions.test.cjs. Simulate the offline page without a browser.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const noop=()=>{},listeners={},storage=new Map();
const ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},
  {get:(obj,key)=>obj[key]||(()=>ctx)});
function element(){
  return {style:{},classList:{add:noop,remove:noop,toggle:noop},getContext:()=>ctx,
    children:[],offsetWidth:180,offsetHeight:120,
    insertBefore(child,ref){
      child.remove();child.parent=this;
      this.children.splice(ref?this.children.indexOf(ref):this.children.length,0,child);
    },
    remove(){if(this.parent)this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null},
    contains(node){return node===this||this.children.some(child=>child.contains(node))},
    append(...nodes){for(const node of nodes)this.insertBefore(node,null)},
    replaceChildren(...nodes){this.children=[];this.append(...nodes)},
    getBoundingClientRect:()=>({left:8,right:52,top:40,bottom:91}),
    setAttribute:noop,focus:noop,blur:noop,
    close(){this.open=false},showModal(){this.open=true},checked:true,value:36};
}
const controls=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>({...element(),id:m[1]}));
const document={body:element(),querySelector:element,querySelectorAll:()=>controls,createElement:element};
const source=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>fs.readFileSync(m[1],'utf8')).join('\n')
  +'\n'+html.split('<script>')[1].split('</script>')[0];
const test=`
function watchFilm(kind,sceneCount){
  assert.equal(movie,kind);
  const initial=JSON.stringify(bodies),time=clock;
  ui.chapterPause.onclick();
  const frozenAt=filmTime;
  frame(last+50);
  assert.equal(filmTime,frozenAt);
  ui.chapterPause.onclick();
  const titles=new Set();
  for(let i=0;movie && i<900;i++){
    frame(last+75);
    if(movie){
      titles.add(ui.chapterTitle.textContent);
      assert.ok(ui.chapterStory.textContent.length>50);
      assert.ok(!ui.chapter.hidden);
    }
  }
  assert.equal(titles.size,sceneCount);
  assert.equal(movie,null);
  assert.equal(clock,time);
  assert.equal(JSON.stringify(bodies),initial);
}
watchFilm('opening',3);
assert.ok(!ui.intro.open && waveIntro);
assert.equal(waveStories.length,stages.length+2);
for(let n=1;n<=waveStories.length;n++){
  assert.equal(wave,n);
  assert.ok(waveIntro && !ui.chapter.hidden);
  const intro=waveIntro;
  assert.ok(ui.chapterSkip.hidden);
  press(' ');press('Escape');ui.chapterSkip.onclick();
  assert.equal(waveIntro,intro);
  const snapshot=JSON.stringify(bodies),now=clock;
  assert.equal(ui.chapterGoal.textContent,waveObjective());
  assert.ok(ui.chapterStory.textContent.length>50);
  for(let i=0;waveIntro && i<1800;i++){
    if(i%45===0)draw();
    tick();
  }
  assert.ok(!waveIntro && !scaleChange);
  assert.equal(clock,now);
  assert.equal(JSON.stringify(bodies),snapshot);
  draw();
  assert.equal(ui.objective.textContent,ui.chapterGoal.textContent);
  assert.ok(cosmicAges[n-1]);
  assert.equal(ui.waveName.textContent,'~'+cosmicAges[n-1]+' after the Big Bang');
  assert.equal(ui.missionStory.textContent,ui.chapterStory.textContent);
  assert.equal(ui.missionEra.textContent,waveStories[n-1][0]);
  assert.ok(!ui.missionSummary.hidden && ui.mission.tabIndex===0);
  if(n===1){
    pauseGame();ui.replayOpening.onclick();
    assert.equal(movie,'opening');ui.chapterSkip.onclick();
    assert.ok(!waveIntro && !ui.intro.open && !paused);
  }
  // Force only the completion condition, then use the real wave advancement.
  bodies=[player];
  if(n===1)player.n=1;
  else if(n===2)Object.assign(player,atomOf('He',2));
  else samples=stage()[5];
  if(n===18)completed=new Set(['CO',formulaText('H2O'),formulaText('CH4')]);
  tick();
  assert.equal(wave,n);
  assert.ok(waveIntro.recap && !movie && !ui.chapterSkip.hidden);
  assert.equal(ui.skipLabel.textContent,'Continue');
  if(n===18)assert.equal(ui.chapterGoal.textContent,[...completed].join('  /  '));
  const finished=JSON.stringify(bodies),endTime=clock;
  for(let t=0;t<600 && waveIntro?.recap;t++){
    if(t%30===0)draw();
    tick();
    if(waveIntro?.recap)assert.equal(JSON.stringify(bodies),finished);
    if(n===2 && t===30)ui.chapterSkip.onclick();
  }
  assert.equal(clock,endTime);
  assert.equal(wave,n+1);
  assert.ok(!waveIntro?.recap);
}
assert.equal(movie,'ending');
watchFilm('ending',4);
assert.ok(endingFinished && ui.menu.open);
ui.replayChapter.onclick();assert.equal(movie,'ending');
ui.chapterSkip.onclick();assert.ok(endingFinished && ui.menu.open);
ui.resume.onclick();assert.ok(waveIntro && wave===1);
ui.chapterPause.onclick();assert.ok(paused);resumeGame();
ui.chapterSkip.onclick();assert.ok(objectiveIntroPlaying());
pauseGame();press(String.fromCharCode(96));press('w');ui.skipWaveButton.onclick();
assert.ok(paused && ui.skipWaveButton.hidden && wave===1 && objectiveIntroPlaying());
resumeGame();
function watchIntro(){
  for(let i=0;i<1800 && objectiveIntroPlaying();i++)tick();
  assert.ok(!waveIntro);
}
watchIntro();
pauseGame();ui.replayChapter.onclick();assert.ok(waveIntro);
function press(key,repeat=false){
  listeners.keydown({key,repeat,target:document.body,preventDefault(){}});
}
const backtick=String.fromCharCode(96);
press(backtick);press('w');
assert.equal(wave,1);
assert.ok(!cheatsOpen());
listeners.keyup({key:backtick});
endWaveIntro();draw();
assert.equal(lessons.active,'move');
assert.ok(half>220 && bodies[1].x-player.x>140);
press('w');
for(let t=0;t<24;t++)tick();
assert.ok(lessons.done.has('move'));
listeners.keyup({key:'w'});
pauseGame();
assert.ok(ui.cheats.hidden && ui.cheats.disabled);
ui.playAtom.onclick();assert.equal(wave,1);
press(backtick);assert.ok(cheatsOpen());
listeners.keyup({key:backtick});assert.ok(!cheatsOpen());
press('w');assert.equal(wave,1);
press(backtick);listeners.blur();
assert.ok(ui.cheats.hidden && !cheatsOpen());
ui.help.onclick();assert.ok(ui.intro.open);
ui.start.onclick();assert.ok(ui.menu.open && paused);
ui.showLessons.checked=false;ui.showLessons.onchange();
ui.resume.onclick();draw();assert.ok(ui.lesson.hidden);
pauseGame();ui.replayLesson.onclick();draw();
assert.equal(lessons.active,'move');assert.ok(!ui.lesson.hidden);
ui.dismissLesson.onclick();draw();assert.ok(ui.lesson.hidden);
pauseGame();
press(backtick);press('w');
assert.equal(wave,2);
assert.ok(waveIntro && !cheatsOpen() && !paused);
press('w',true);assert.equal(wave,2);
listeners.keyup({key:backtick});
endWaveIntro();draw();
assert.equal(lessons.active,'dash');
press('shift');press('w');
for(let t=0;t<18;t++)tick();
assert.ok(lessons.done.has('dash'));
listeners.keyup({key:'shift'});listeners.keyup({key:'w'});
for(let n=2;n<=22;n++){
  pauseGame();press(backtick);press('w');
  listeners.keyup({key:'w'});listeners.keyup({key:backtick});
  assert.equal(wave,n+1);
  if(n<22){assert.ok(waveIntro);draw();watchIntro()}
}
assert.equal(movie,'ending');
finishFilm();
assert.ok(!ui.postgame.hidden && ui.menu.open);
ui.explore.onclick();
assert.ok(!waveIntro && wave===0 && ui.postgame.hidden && !paused);
press('w');assert.equal(wave,0);
listeners.keyup({key:'w'});listeners.keyup({key:backtick});
console.log('Lesson replay, controls, pause-only cheats, skip and repeat guard passed');
{
  reset();resumeGame();endWaveIntro();
  function begin(n,spec){
    player=Object.assign(particle(0,0,0,0),spec);
    bodies=[player];startStage(n);scaleChange=null;
    resetLesson();draw();
  }
  begin(3,atomOf('C'));
  assert.equal(lessons.active,'transfer');
  const seed=Object.assign(particle(0,0,20,0),pendingSeed);
  bodies.push(seed);
  press('e');stageContact(player,seed,5);assert.equal(handoff,null);
  listeners.keyup({key:'e'});stageContact(player,seed,5);
  finishHandoff();assert.equal(player,seed);
  draw();clock+=2;draw();assert.equal(lessons.active,'capture');
  begin(5,atomOf('He'));
  assert.equal(lessons.active,'bond');
  stageContact(player,atomOf('H',1),10);draw();
  assert.equal(lessons.active,'deliver');
  assert.ok(ui.activeRecipe.textContent.includes(player.product));
  begin(7,atomOf('C'));assert.equal(lessons.active,'merge');
  samples=3;pauseGame();ui.replayLesson.onclick();draw();
  assert.equal(lessons.active,'merge');assert.equal(samples,3);
  begin(8,atomOf('He'));assert.equal(lessons.active,'strip');
  begin(9,{z:1,n:1,e:0});assert.equal(lessons.active,'fusion');
  begin(15,atomOf('O'));
  const cloud=bodies.find(b=>b.bulk==='Cloud');
  const place=spec=>Object.assign(particle(0,0,cloud.x,cloud.y,20,5),spec,{grace:2});
  const group=[place(atomOf('O')),place(atomOf('H',1)),place({z:0,n:1,e:0}),
    place({z:0,n:0,e:1}),place(galleryCompound(recipes[1]))];
  Object.assign(player,place(atomOf('O')));
  const absorbed=player;
  bodies=[player,...group,cloud];
  half=targetHalf(environment());
  tick();
  assert.ok(group.every(b=>b.removed) && absorbed.removed);
  assert.ok(!player.removed && player===bodies[0] && sameSpecies(player,atomOf('O')));
  assert.ok(bodies.includes(cloud) && !contactPatch(player,cloud));
  assert.equal(samples,0);
  const nextAtom=Object.assign(particle(0,0,-220,60),atomOf('N'));
  Object.assign(player,place(galleryCompound(recipes.find(r=>r.formula===formulaText('H2O')))));
  bodies=[player,cloud,nextAtom];
  tick();
  assert.equal(player,nextAtom);assert.equal(samples,1);
  assert.ok(completed.has(formulaText('H2O')));
  begin(19,atomOf('C'));
  const rock=x=>Object.assign(particle(0,0,x,0),stageBody('Rock'));
  const near=rock(60),far=rock(100);
  bodies=[player,near,far];targetBody=null;refreshTarget();updateGuidance();
  assert.equal(targetBody,near);
  const size=targetHalf(environment());
  assert.ok(size>470);
  near.x=300;
  clock+=.99;refreshTarget();assert.equal(targetBody,near);
  clock+=.02;refreshTarget();trackTarget();assert.equal(targetBody,far);
  assert.equal(marker.x,far.x);
  far.removed=true;refreshTarget();assert.equal(targetBody,near);
  bodies=[player,near];assert.equal(targetHalf(environment()),size);
  clock+=hintDelay();updateGuidance();trackTarget();draw();
  assert.ok(hintVisible() && ui.assistedSkip.hidden);
  clock+=29.9;updateGuidance();draw();ui.assistedSkip.onclick();
  assert.equal(mainWave(),19);assert.ok(ui.assistedSkip.hidden);
  clock+=.2;updateGuidance();draw();assert.ok(!ui.assistedSkip.hidden);
  samples++;updateGuidance();draw();assert.ok(ui.assistedSkip.hidden && !hintVisible());
  clock+=hintDelay()+.1;updateGuidance();clock+=31;updateGuidance();draw();
  assert.ok(!ui.assistedSkip.hidden);
  ui.assistedSkip.onclick();assert.ok(waveIntro && !waveIntro.recap && mainWave()===20);
  endWaveIntro();
  console.log('Simultaneous absorption, replacement, delivery, nearest hint and timed skip passed');
  begin(15,atomOf('O'));assert.equal(lessons.active,'choice');
  const oldRecipe=recipe;press('r');listeners.keyup({key:'r'});
  assert.notEqual(oldRecipe,recipe);
  pauseGame();ui.menuGallery.onclick();
  ui.foundOnly.checked=true;ui.findSpecies.value='hydrogen';ui.findSpecies.oninput();
  assert.equal(ui.lightElements.children.length,1);
  ui.compoundTab.onclick();
  ui.findSpecies.value='does not exist';ui.findSpecies.oninput();
  assert.ok(!ui.emptyGallery.hidden);
  ui.closeGallery.onclick();assert.ok(ui.menu.open);
  press(backtick);ui.elementPicker.value='O';ui.playAtom.onclick();
  assert.ok(!cheatsOpen() && !paused && wave===0 && player.z===8);
  draw();assert.equal(lessons.active,'planet');
  console.log('Transfer, E override, capture, cloud delivery, merging, stripping, fusion, recipe and Planet lessons passed');
}
laboratory('Og',false);
bodies=[player];
ejectPlanetParticle('3');
const released=bodies.at(-1);
assert.ok(Math.hypot(released.x-player.x,released.y-player.y)>radius(player)+radius(released));
for(let i=0;i<117;i++)ejectPlanetParticle('1');
assert.equal(player.z,1);
assert.equal(player.e,1);
assert.ok(symbols.slice(1).every((_,i)=>discoveries[i+1]?.length));
assert.equal(bodies.reduce((n,b)=>n+b.z,0),118);
assert.equal(bodies.reduce((n,b)=>n+b.e,0),118);
assert.equal(player.decayAt,undefined);
laboratory('O',false);
ui.reactions.checked=false;
for(const [key,part] of [['3','e'],['2','n'],['1','z']]){
  const before=player[part];
  press(key);
  assert.equal(player[part],before-1);
  for(let i=0;i<65;i++)tick();
  listeners.keyup({key});
  assert.ok(player[part]<before-1);
  const stopped=player[part];
  for(let i=0;i<24;i++)tick();
  assert.equal(player[part],stopped);
}
const longest=recipes.find(r=>r.formula===formulaText('C100H202'));
for(const rule of recipes){
  practiceRule=rule;
  player={...particle(0,0,0,0),...atomOf(rule.parts[0])};
  bodies=[player];
  spawnPracticeIngredients(rule);
  assert.equal(bodies.length,rule.parts.length,rule.formula);
  bodies.forEach((b,i)=>{
    assert.equal(symbols[b.z],rule.parts[i]);
    assert.equal(b.z-b.e,rule.type==='Primordial ion' && i===1?1:0);
    assert.ok(Math.hypot(b.x,b.y)+radius(b)<targetHalf());
  });
}
console.log('All recipe starting inventories passed');
laboratory('C',false,longest);
assert.equal(bodies.length,302);
assert.equal(bodies.filter(b=>b.z===6).length,100);
assert.equal(bodies.filter(b=>b.z===1).length,202);
for(let i=0;i<240;i++)tick();
assert.equal(bodies.length,302);
assert.ok(bodies.every(b=>!b.atoms && !b.vx && !b.vy));

for(let i=1;i<longest.parts.length;i++){
  assert.ok(stageContact(player,bodies[1],20));
  bodies.splice(1,1);
  practiceStep();
  assert.equal(bodies.length,longest.parts.length-i);
  if(i===135){
    // 100 carbons and 36 hydrogens, still building the backbone's side groups.
    const partial=bodyLabel(player);
    assert.ok(partial.length<35,partial);
    assert.ok(!partial.includes('H-H'));
  }
}
assert.equal(player.product,longest.formula);
assert.equal(bodyLabel(player),formulaText('CH3\u2013(CH2)98\u2013CH3'));
for(const [formula,label] of [
  ['C2H6','CH3\u2013CH3'],['C2H4','H2C=CH2'],['C2H2','HC\u2261CH'],
  ['C100H200','H2C=CH\u2013(CH2)97\u2013CH3'],['C100H198','HC\u2261C\u2013(CH2)97\u2013CH3'],
  ['H2O','H\u2013O\u2013H'],['CO2','O=C=O'],['CH3OH','CH3\u2013OH'],['NaCl','NaCl']
]){
  const molecule=galleryCompound(recipes.find(r=>r.formula===formulaText(formula)));
  assert.equal(bodyLabel(molecule),formulaText(label));
  assert.equal(molecule.product,formulaText(formula));
}
for(const r of recipes)assert.ok(bodyLabel(galleryCompound(r)).length<40,r.formula);
console.log('Structural labels passed');
assert.ok(unlocked.has(player.product));
assert.equal(player.atoms.length,302);
assert.ok(radius(player)<=180);
{
  const {locations,scale}=structureLayout(player,'atoms');
  const [x,y]=locations[4];
  const probe=particle(0,0,player.x+x*scale,player.y+(y+50)*scale);
  assert.equal(contactPatch(player,probe),null); // gap between folded rows
  probe.y=player.y+y*scale;
  assert.ok(contactPatch(probe,player));
  const twin={...player,x:player.x+2*radius(player)-5};
  assert.equal(contactPatch(twin,player),null);
  twin.x=player.x+1;
  assert.ok(contactPatch(twin,player)); // large-pair spatial index
  const before=hitShape(player);
  assert.equal(before.circles.length,302+301);
  assert.equal(before.circles[301].r,atomSize*scale);
  player.x=half-before.right+1;player.vx=1;
  containBody(player);
  assert.ok(Math.abs(player.x+before.right-half)<1e-8 && player.vx<0);
  player.x=0;player.vx=0;
}
draw();
releaseBond();practiceStep();
assert.equal(player.atoms.length,301);
assert.equal(hitShape(player).circles.length,301+300);
{
  const co=recipes.find(r=>r.formula==='CO');
  player={...particle(0,0,0,0),...galleryCompound(co)};
  const oxygen={...particle(0,0,0,30,0,-20),...atomOf('O')};
  bodies=[player,oxygen];
  collide(player,oxygen);
  assert.equal(player.product,'CO');
  assert.equal(oxygen.y,30);
  // The oxygen at the far end is at (25,0). The contact normal is vertical.
  oxygen.x=25;oxygen.y=19;
  const patch=contactPatch(player,oxygen);
  assert.deepEqual([patch.nx,patch.ny,patch.overlap],[0,1,1]);
  const cloud={...particle(0,0,-44,0),bulk:'Cloud',units:1};
  assert.equal(contactPatch(player,cloud),null);
  cloud.x=66;
  assert.ok(contactPatch(player,cloud));
  collide(player,oxygen);
  assert.equal(player.product,formulaText('CO2'));
  assert.ok(oxygen.removed);
  const h=particle(1,0,0,0);h.e=1;
  practiceRule=null;clock=0;
  const electron=particle(0,0,-13,0);
  assert.equal(contactPatch(h,electron),null);
  clock=Math.PI;
  assert.ok(contactPatch(h,electron));
  assert.equal(hitShape(player).circles.length,player.atoms.reduce((n,a)=>n+a.z+a.n+a.e,0));
}
console.log('Composite gaps, atom contacts, cloud, wall, orbit and folded-chain hitboxes passed');
enterPlanet();
console.log('Postgame planet, all elements, held ejection and long-chain practice passed');
// Hold normal movement against a fixed well, then dash through its peak.
for(const symbol of ['H','O','Fe']){
  const well={...particle(0,0,0,0),bulk:'Cloud',units:1};
  player={...particle(0,0,130,0),...atomOf(symbol)};
  bodies=[player,well];
  // Test the warning outside the absorption radius, then dash to safety.
  nextArrival=Infinity;half=targetHalf();
  updateEscapeHint(well);clock+=7;updateEscapeHint(well);
  assert.ok(ui.escapeHint.hidden);
  clock+=2;updateEscapeHint(well);
  assert.ok(!ui.escapeHint.hidden);
  keys.add('d');
  keys.add('shift');
  for(let i=0;i<5*120 && player.x<210;i++)tick();
  assert.ok(player.x>=210,symbol+' should escape on dash');
  assert.ok(ui.escapeHint.hidden);
  assert.equal(well.x,0);
  keys.clear();
}
console.log('Cloud trapping, delayed hint and dash escape passed');
bodies=[player,...Array.from({length:6},()=>atomOf('He',2)),atomOf('He',1),{...atomOf('He'),n:1}];
clock++;renderRoster();
assert.equal(ui.speciesList.children.length,1);
const pile=speciesTiles.get('He');
assert.equal(pile.badge.textContent,'x8');
assert.equal(pile.fan.children.length,3);
pile.tile.onpointerenter();
for(const [key,item] of pile.entries){
  item.tile.onpointerenter();
  const variant=pile.entries.get(key);
  assert.equal(variant.badge.textContent,key==='2.2.0'?'x6':'x1');
  const [z,n,e]=key.split('.').map(Number);
  assert.equal(ui.elementHint.children[0].textContent,speciesName({z,n,e}));
  assert.equal(ui.elementHint.children[2].textContent,configuration({z,n,e})[0]);
}
const selected=pile.entries.get('2.2.0').tile;
selected.onfocus();
bodies.push(atomOf('He',2),atomOf('C'));clock++;renderRoster();
assert.equal(pile.badge.textContent,'x9');
assert.equal(activeTile,selected);
bodies=[player,atomOf('He')];clock++;renderRoster();
assert.ok(ui.elementHint.hidden);
assert.equal(ui.speciesList.children.length,1);
assert.equal(speciesTiles.get('He').fan,undefined);
console.log('Species stacks, configuration tooltips and live counts passed');
assert.equal(planetMix.length,78);
const distribution={};
for(let i=0;i<100000;i++){
  const symbol=symbols[planetAtom((i+.5)/100000).z];
  distribution[symbol]=(distribution[symbol]||0)+1;
}
assert.ok(distribution.O>45000 && distribution.O<51000);
assert.ok(distribution.Fe>13000 && distribution.Fe<16000);
assert.ok(distribution.Mg>distribution.Fe && distribution.Si>13000);
enterPlanet();
assert.ok(bodies.every(b=>b.z && b.e===b.z && planetPPM[symbols[b.z]]));
bodies=[player];nextArrival=0;tick();
assert.equal(bodies.length,2);
assert.ok(planetPPM[symbols[bodies[1].z]]);
assert.equal(bodies[1].z,bodies[1].e);
assert.equal(homeElement,0);
assert.equal(movie,null);
for(const r of recipes)unlocked.add(r.formula);
const og=discoveries[118];
delete discoveries[118];
checkPlanetReveal();
assert.equal(movie,null);
unlocked.delete('CO');discoveries[118]=og;
laboratory('O',false);
assert.equal(movie,null);
assert.equal(homeElement,0);
const carbon=Object.assign(particle(0,0,1,1),atomOf('C'));
bodies=[player,carbon];
tick();
assert.equal(player.product,'CO');
assert.equal(homeElement,8);
assert.equal(ui.chapterTitle.textContent,'Earth');
watchFilm('discovery',2);
assert.equal(ui.waveIndex.textContent,'Earth');
assert.equal(localStorage.getItem(homeKey),'8');
homeElement=0;
laboratory('C',false);
assert.equal(homeElement,8);
assert.equal(movie,null);
pauseGame();assert.equal(ui.replayChapter.hidden,false);
assert.ok(ui.elementPicker.children.every(o=>o.textContent.startsWith('\u2713')));
assert.ok(ui.practicePicker.children.every(o=>o.textContent.startsWith('\u2713')));
ui.replayChapter.onclick();
assert.equal(movie,'discovery');
filmTime=filmBeat+1;draw();
assert.ok(ui.chapterTitle.textContent.includes('Oxygen'));
ui.chapterSkip.onclick();
assert.equal(movie,null);assert.equal(player.z,6);
localStorage.setItem(homeKey,'');homeElement=0;
delete discoveries[118];
laboratory('Og',true);
assert.equal(movie,'discovery');
assert.equal(homeElement,118);
ui.chapterSkip.onclick();
console.log('Planet mix, both collection gates, inhabited element, save and replay passed');
reset();resumeGame();
for(const room of [1,2]){
  assert.equal(wave,room);
  watchIntro();
  const start=clock;
  for(let i=0;i<1500 && !waveIntro;i++){
    updateGuidance();
    keys.clear();
    assert.ok(targetBody,'A marked tutorial target must remain reachable on the direct route');
    const dx=targetBody.x-player.x,dy=targetBody.y-player.y;
    if(Math.abs(dx)>6)keys.add(dx>0?'d':'a');
    if(Math.abs(dy)>6)keys.add(dy>0?'s':'w');
    if(room===2 && i<40)keys.add('shift');
    tick();
  }
  assert.ok(waveIntro?.recap && clock-start>1);
  console.log('Tutorial',room,'steered to completion in',(clock-start).toFixed(2),'seconds');
  pauseGame();ui.replayChapter.onclick();assert.ok(waveIntro.recap);
  press(' ');assert.ok(waveIntro && !waveIntro.recap);
}
assert.equal(wave,3);
console.log('Opening, all wave intros and recaps, ending, playback controls and restart passed');
`;
require('node:vm').runInNewContext(source+'\n'+test,{
  document,assert,console,structuredClone,performance,requestAnimationFrame:noop,
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
  listeners,addEventListener:(type,fn)=>{listeners[type]=fn},innerWidth:1200,innerHeight:740,devicePixelRatio:1
});

