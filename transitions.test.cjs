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
assert.ok(ui.intro.open);enterArena();
assert.equal(waveStories.length,stages.length+2);
for(let n=1;n<=waveStories.length;n++){
  assert.equal(wave,n);
  assert.ok(waveIntro && !ui.chapter.hidden);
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
  tick();
}
assert.equal(movie,'ending');
watchFilm('ending',4);
assert.ok(endingFinished && ui.menu.open);
ui.replayChapter.onclick();assert.equal(movie,'ending');
ui.chapterSkip.onclick();assert.ok(endingFinished && ui.menu.open);
ui.resume.onclick();assert.ok(waveIntro && wave===1);
ui.chapterPause.onclick();assert.ok(paused);resumeGame();
ui.chapterSkip.onclick();assert.ok(!waveIntro);
pauseGame();ui.replayChapter.onclick();assert.ok(waveIntro);
function press(key,repeat=false){
  listeners.keydown({key,repeat,target:document.body,preventDefault(){}});
}
const backtick=String.fromCharCode(96);
press(backtick);
press('w');
assert.equal(wave,2);
assert.ok(waveIntro && player.z===1 && player.n===1);
press('w',true);
assert.equal(wave,2);
listeners.keyup({key:backtick});
endWaveIntro();
press('w');
assert.ok(keys.has('w') && wave===2);
listeners.keyup({key:'w'});
press(backtick);
for(let n=2;n<=22;n++){
  press('w');
  listeners.keyup({key:'w'});
  assert.equal(wave,n+1);
  if(n<22){assert.ok(waveIntro);draw()}
}
assert.equal(movie,'ending');
finishFilm();
assert.ok(!ui.postgame.hidden && ui.menu.open);
ui.explore.onclick();
assert.ok(!waveIntro && wave===0 && ui.postgame.hidden && !paused);
press('w');assert.equal(wave,0);
listeners.keyup({key:'w'});listeners.keyup({key:backtick});
console.log('Wave skip shortcut and repeat guard passed');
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
laboratory('C',false,longest);
for(let i=1;i<longest.parts.length;i++){
  assert.ok(stageContact(player,bodies[1],20));
  bodies=[player];
  practiceStep();
}
assert.equal(player.product,longest.formula);
assert.ok(unlocked.has(player.product));
assert.equal(player.atoms.length,302);
assert.ok(radius(player)<=180);
draw();
releaseBond();practiceStep();
assert.equal(player.atoms.length,301);
enterPlanet();
console.log('Postgame planet, all elements, held ejection and long-chain practice passed');
// Hold normal movement against a fixed well, then dash through its peak.
for(const symbol of ['H','O','Fe']){
  const well={...particle(0,0,0,0),bulk:'Cloud',units:1};
  player={...particle(0,0,130,0),...atomOf(symbol)};
  bodies=[player,well];
  // Keep this two-body gravity test isolated from random Planet arrivals.
  nextArrival=Infinity;half=targetHalf();
  keys.add('d');
  for(let i=0;i<7*120;i++)tick();
  assert.ok(ui.escapeHint.hidden);
  for(let i=0;i<2*120;i++)tick();
  assert.ok(!ui.escapeHint.hidden && player.x<130);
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
console.log('Opening, all wave intros, ending, playback controls and restart passed');
`;
require('node:vm').runInNewContext(source+'\n'+test,{
  document,assert,console,structuredClone,performance,requestAnimationFrame:noop,
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
  listeners,addEventListener:(type,fn)=>{listeners[type]=fn},innerWidth:1200,innerHeight:740,devicePixelRatio:1
});

