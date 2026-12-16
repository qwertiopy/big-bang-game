// One scene per playable wave. The objective itself comes from the HUD data.
const waveStories=[
  ['The first minutes','The universe has cooled enough for a proton and a neutron to stay together. Their new nucleus, deuterium, opens the way to heavier nuclei.'],
  ['The first minutes','Deuterium can now take part in more reactions. Adding a second proton and neutron gives you helium-4, the most abundant helium isotope.'],
  ['The hot plasma','Most hydrogen nuclei are lone protons. Before atoms can survive, these charged particles keep changing direction as they pass one another.'],
  ['Before neutral atoms','Electrons still move freely among nuclei. Light scatters off them, making the early universe opaque. Your encounters show how crowded this plasma is.'],
  ['The universe cools','Helium holds electrons more tightly than hydrogen. A helium nucleus can now keep two electrons, balancing the charge of its two protons.'],
  ['About 380,000 years after the Big Bang','A proton can finally hold an electron. As more hydrogen becomes neutral, fewer free electrons scatter light and the universe turns transparent.'],
  ['The first molecules','Neutral helium can bind a proton to form helium hydride, one of the first molecular ions. Carry it into the gas that will feed the first stars.'],
  ['The cosmic dark ages','Molecular hydrogen lets gas shed heat. Delivering pairs of hydrogen atoms shows how gas can cool enough for gravity to pull it together.'],
  ['Before the first stars','Cold gas collects in dark matter wells. As gravity draws more gas inward, the cloud contracts and its centre heats up. Each circle now carries gas.'],
  ['A star takes shape','The collapsing cloud heats up. Inside the forming star, collisions strip electrons from atoms. Follow a helium atom as it becomes a bare nucleus again.'],
  ['Inside a young star','Hydrogen fusion releases energy that helps support a star against gravity. Here, two deuterons stand in for the longer chain that builds helium.'],
  ['A star runs low on hydrogen','The core contracts and heats up. Two helium nuclei briefly form beryllium-8. A third can join them to make carbon, a building block of life.'],
  ['Inside a massive star','Carbon can capture another helium nucleus. This makes oxygen, the element that will later bind with hydrogen to form water.'],
  ['Between generations of stars','Stellar winds and explosions scatter newly made elements into space. Gather parcels of this enriched gas to follow the material into a future star system.'],
  ['Cooling interstellar gas','As the ejected gas cools, oxygen ions can keep electrons again. Restoring two missing electrons gives this oxygen atom a neutral charge.'],
  ['Between the stars','Carbon and oxygen can now bond. Carbon monoxide gives off radiation that helps molecular clouds cool. Carry the molecule into the cloud.'],
  ['Inside a cold molecular cloud','Hydrogen joins oxygen and nitrogen to make water and ammonia. Both can freeze onto dust grains. Bring them into the cloud in either order.'],
  ['A dense cloud core','Dust grains collect different kinds of ice. Deliver three different substances to represent the mix of materials that a new planetary system inherits.'],
  ['About 4.6 billion years ago','Part of the cloud collapses around the young Sun. Icy grains in the surrounding disk stick together, building the first solid clumps.'],
  ['The disk around the young Sun','Small grains collide as they orbit the Sun. When they stick, loose clusters grow into pebbles. Each encounter adds material to your pebble.'],
  ['The first rocky bodies','Concentrated swarms of pebbles can collapse into planetesimals. These bodies have enough gravity to gather more fragments and grow.'],
  ['The young Solar System','Planetesimals collide and merge into protoplanets. Gather smaller bodies to follow one growing world through the final stage of this journey.']
];
// Recaps replay the wave illustration before any scale or control change.
const recapStories=[
  ['Deuterium','A proton bound to a neutron, forming a heavier nucleus of hydrogen.'],
  ['Helium-4','Deuterium gained another proton and neutron. The four particles stayed bound as helium-4.'],
  ['Protons deflected','Your encounters changed the paths of charged particles in the hot plasma.'],
  ['Electrons scattered','You scattered free electrons. Light also scattered off them, keeping the universe opaque.'],
  ['Neutral helium','Two electrons balanced the charge of the two protons in helium-4.'],
  ['Neutral hydrogen','An electron joined a proton. With fewer free electrons, light could travel farther.'],
  ['Helium hydride','A helium atom bound to a proton. You carried the resulting ion into the cloud.'],
  ['Molecular hydrogen','Two hydrogen atoms bonded. Molecules like this helped early gas clouds cool.'],
  ['A contracting cloud','You gathered cold gas. Gravity compressed the cloud and heated its centre.'],
  ['A bare helium nucleus','Both electrons came loose, leaving the helium nucleus exposed in the hot gas.'],
  ['Helium-4','Two deuterons combined in this simplified picture of stellar fusion.'],
  ['Carbon-12','Two helium nuclei formed short-lived beryllium-8. A third joined them to make carbon.'],
  ['Oxygen-16','A carbon nucleus captured a helium nucleus, building oxygen inside the star.'],
  ['Enriched gas','You gathered gas carrying elements that earlier stars had scattered through space.'],
  ['Neutral oxygen','Oxygen regained two missing electrons as the gas cooled.'],
  ['Carbon monoxide','Carbon bonded with oxygen. You delivered a molecule that helps clouds lose heat.'],
  ['Water and ammonia','You brought both molecules into the cold cloud, where they could freeze onto dust.'],
  ['A mixture of ices','You delivered three different substances to the cloud that would feed a young planetary system.'],
  ['Icy dust','You gathered icy grains in the rotating disk around the young Sun.'],
  ['A pebble','Small grains stuck together, building a larger clump with each collision.'],
  ['A planetesimal','Rocky fragments accumulated into a body with a stronger gravitational pull.'],
  ['A rocky protoplanet','Smaller bodies merged into a growing world in the young Solar System.']
];
let waveIntro=null;
function beginRecap(){
  const [result,story]=recapStories[wave-1];
  const mode=stage()?.[2];
  const deliveries=mode==='bond'?[...completed]:[];
  const detail=deliveries.length?deliveries.join('  /  '):
    mode==='bulk'?stage()[5]+' merges':mode==='scatter'?stage()[5]+' encounters':'';
  const label=wave<=2?'Tutorial '+wave:'Wave '+mainWave();
  keys.clear();hideSpeciesHint();ui.notice.textContent='';
  ui.chapter.classList.add('recap');
  showChapter(label+' complete  \u00b7  '+waveStories[wave-1][0],result,story,detail||'Objective complete');
  ui.chapterGoal.hidden=!detail;
  ui.skipLabel.textContent='Continue';
  ui.chapterFill.style.width='0%';
  ui.chapterSkip.focus();
  waveIntro={elapsed:0,duration:4.2,recap:true,deliveries};
}
function objectiveIntroPlaying(){
  return !!waveIntro && !waveIntro.recap;
}
function finishChapter(){
  if(!waveIntro || (objectiveIntroPlaying() && waveIntro.elapsed<waveIntro.duration))return;
  const advance=waveIntro?.recap;
  endWaveIntro();
  if(advance)nextWave();
}
function beginWaveIntro(){
  const story=waveStories[wave-1];
  if(!story || movie || practiceRule)return;
  if(scaleChange)scaleChange.elapsed=0;
  keys.clear();hideSpeciesHint();
  ui.notice.textContent='';messageUntil=0;
  const tutorial=wave<=2;
  const count=tutorial?'Tutorial '+wave+' / 2':'Wave '+mainWave()+' / '+stages.length;
  showChapter(count+'  \u00b7  '+story[0],
    tutorial?(wave===1?'The first nuclei':'A helium nucleus'):stage()[0],
    story[1],waveObjective(),scaleSteps[mainWave()]||'');
  const duration=Math.max(8,story[1].split(' ').length*.32+1.5);
  waveIntro={elapsed:0,duration,bridge:!!scaleChange};
  ui.chapterFill.style.width='0%';
  ui.chapterSkip.hidden=true;
  ui.chapterPause.focus();
}
function endWaveIntro(){
  ui.chapterPause.blur();
  ui.chapterSkip.hidden=false;
  ui.chapter.classList.remove('recap');
  ui.chapterGoal.hidden=false;ui.skipLabel.textContent='Play';
  waveIntro=null;scaleChange=null;
  keys.clear();
  ui.chapter.hidden=true;
  document.body.classList.remove('cinematic');
  ui.chapterSkip.blur();
}
function advanceIntro(){
  waveIntro.elapsed+=step;
  if(scaleChange){
    scaleChange.elapsed=waveIntro.elapsed;
    if(scaleChange.elapsed>=1.6)scaleChange=null;
  }
  if(waveIntro.elapsed>=waveIntro.duration)finishChapter();
}
function illustration(t){
  const g=ui.chapterArt.getContext('2d');
  g.setTransform(2,0,0,2,480,150);g.clearRect(-240,-75,480,150);
  const ease=x=>{const v=Math.max(0,Math.min(1,x));return v*v*(3-2*v)};
  function body(b,x,y,view='particles'){
    g.save();g.translate(x,y);paintMatter(g,b,t,view);g.restore();
  }
  function glow(x,y,r,opacity){
    g.save();g.globalAlpha=opacity;
    const light=g.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,'#fff');light.addColorStop(.28,'#ffc47e88');light.addColorStop(1,'#ffc47e00');
    g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
  }
  return {g,ease,body,glow};
}
function drawWaveIntro(){
  const {elapsed,duration,bridge}=waveIntro;
  const delay=bridge?1.6:0;
  const t=Math.max(0,elapsed-delay);
  const progress=t/(duration-delay);
  ui.chapterFill.style.width=100*elapsed/duration+'%';
  ui.chapterArt.style.opacity=Math.min(1,t*3,(duration-elapsed)*3);
  if(t<=0)return;
  const {g,ease,body,glow}=illustration(t);
  const n=mainWave();
  const proton=atomOf('H',1),neutron={z:0,n:1,e:0},electron={z:0,n:0,e:1};
  const alpha=atomOf('He',2),deuteron={z:1,n:1,e:0};
  const u=ease((progress-.05)/.65);
  if(wave<=2 || stage()[2]==='fusion'){
    const steps=wave===1?[proton,neutron]:wave===2?[deuteron,proton,neutron]:
      n===9?[deuteron,deuteron]:n===10?[alpha,alpha,alpha]:[atomOf('C',6),alpha];
    const core={...steps[0]};
    for(let i=1;i<steps.length;i++){
      const phase=progress*(steps.length-1)*1.2-(i-1);
      const distance=(1-ease(phase))*150;
      if(phase>=.94){
        core.z+=steps[i].z;core.n+=steps[i].n;
        glow(0,0,72,Math.max(0,1-(phase-.94)*4));
      }else body(steps[i],(i===1?1:-1)*distance,Math.sin(distance*.02)*24);
    }
    body(core,0,0);
  }else if(n===1 || n===2){
    body(alpha,0,0);
    for(let i=0;i<stage()[5];i++){
      const p=progress*1.4-i*.14,sign=i%2?-1:1;
      if(p<0 || p>1)continue;
      const x=(p-.5)*400,y=sign*(20+Math.max(0,x)*.32);
      g.strokeStyle='#ffffff45';g.beginPath();g.moveTo(-200,sign*20);g.lineTo(Math.min(0,x),sign*20);g.lineTo(x,y);g.stroke();
      body(n===1?proton:electron,x,y);
    }
  }else if(stage()[2]==='capture'||n===8){
    const atom=atomOf(stage()[3]);
    const count=stage()[5];
    const p=n===8?1-progress:progress;
    for(let i=0;i<count;i++){
      const phase=p*1.3-i*.43;
      if(phase>=.72)continue;
      atom.e--;
      const d=20+145*(1-ease(phase/.72));
      body(electron,(i?-1:1)*d,Math.sin(d*.026)*30);
    }
    if(n===8){
      const x=360*(progress-.5);
      body(proton,x,15);glow(0,0,55,Math.max(0,1-Math.abs(x)/55));
    }
    body(atom,0,0);
  }else if(stage()[2]==='bond'){
    const choices=waveIntro.deliveries?.length?waveIntro.deliveries:n===16?['CO',formulaText('H2O'),formulaText('CH4')]:stage()[4].split(' ');
    const view=waveView();
    g.save();g.translate(148,0);cosmicFields.gas(g,30,t);g.restore();
    choices.forEach((formula,i)=>{
      const rule=recipes.find(r=>r.formula===formula),compound=galleryCompound(rule);
      const p=progress*1.35-i*.15,join=ease(p*2.3),carry=ease((p-.43)*2);
      const x=-112+260*carry,y=(i-(choices.length-1)/2)*49*(1-carry);
      const positions=structureLayout(compound,view).locations;
      g.save();g.globalAlpha=1-ease((carry-.87)*8);
      g.translate(x,y);g.scale(.8,.8);
      if(join===1)body(compound,0,0,view);
      else compound.atoms.forEach((atom,j)=>{
        const [dx,dy]=positions[j];
        body(atom,dx*(3-2*join)-j*12*(1-join),dy*(1.3-.3*join),view);
      });
      g.restore();
    });
  }else if(n===17){
    // Settling dust traces a thin rotating disk around the young Sun.
    glow(0,0,55,1);
    for(let i=0;i<110;i++){
      const r=41+i*137%155;
      const a=i*2.4+t*1.6*(60/r)**1.5;
      const y=r*.22*Math.sin(a)+(1-u)*26*Math.cos(13*i);
      g.fillStyle=i%3?'#deb694':'#b9e4ff';
      g.beginPath();g.arc(Math.cos(a)*r,y,1+i%3*.6,0,Math.PI*2);g.fill();
    }
  }else if(n===18 || n===19){
    // Grains stick on contact. Larger rocks follow curved infall paths.
    const rocks=n===19;
    const count=rocks?10:28;
    let mass=1;
    if(rocks)cosmicFields.pulse(g,0,0,17,52,t,.65);
    for(let i=0;i<count;i++){
      const phase=ease((progress-i*.55/count)/.4);
      if(phase===1){mass++;continue}
      const a=i*2.4+(rocks?phase*1.3:0);
      const d=14+(1-phase)*(90+i*47%100);
      const x=Math.cos(a)*d,y=Math.sin(a)*d*.31;
      if(rocks){
        g.save();g.translate(x,y);g.scale(.56,.56);
        body({bulk:'Rock',units:1},0,0,'bulk');g.restore();
      }else{
        g.fillStyle=i%3?'#dab494':'#a9dbff';
        g.beginPath();g.arc(x,y,3,0,Math.PI*2);g.fill();
      }
    }
    body({bulk:stage()[3],units:rocks?mass:mass*.35},0,0,'bulk');
  }else if(n===20){
    const hit=ease((progress-.08)/.56);
    const x=145*(1-hit);
    cosmicFields.pulse(g,0,0,28,46,t,.5);
    if(hit<1)body({bulk:'Planetesimal',units:3},x,26*Math.sin(hit*Math.PI),'bulk');
    body({bulk:'Protoplanet',units:hit<1?9:12},-x*.28,0,'bulk');
    const age=progress-.52;
    if(age>0){
      glow(14,0,73,Math.max(0,1-age*4));
      for(let i=0;i<16;i++){
        const a=i*2.4,r=age*(72+i*5);
        g.fillStyle='rgba(255,200,130,'+Math.max(0,1-age*2.3)+')';
        g.beginPath();g.arc(14+r*Math.cos(a),r*Math.sin(a),2,0,Math.PI*2);g.fill();
      }
    }
  }else{
    const eject=n===12,fraction=eject?1-u:u;
    glow(0,0,70,eject?1-u*.85:.25+.55*u);
    for(let i=0;i<30;i++){
      const a=i*2.4+t*.15,d=10+(1-fraction)*(65+(i*17)%118);
      const x=Math.cos(a)*d,y=Math.sin(a)*d*.34;
      g.fillStyle=eject?['#ffd58e','#c6cced','#fa7668'][i%3]:'#c6cced';
      g.beginPath();g.arc(x,y,3,0,Math.PI*2);g.fill();
    }
    if(!eject)cosmicFields.gas(g,12+20*u,t);
  }
}

// Bookends share the wave title, illustration, caption and playback strip.
const films={
  opening:[
    ['13.8 billion years ago','The Big Bang',
      'The early universe was hot and dense everywhere. As space expanded, the sea of particles began to cool.',
      'Space expands',0,'expansion'],
    ['The first microseconds','Quarks bind together',
      'As the universe cooled, the strong force bound quarks into groups of three. Different combinations formed protons and neutrons.',
      'The first protons and neutrons',.5,'quarks'],
    ['The first minutes','One tiny proton',
      'You begin as the red proton. A nearby neutron can now bind to you. Together you can build the nucleus of a heavier form of hydrogen.',
      'Your journey starts here',1,'proton']
  ],
  ending:[
    ['The first atoms','From nuclei to atoms',
      'You began with one proton. Across the cooling universe, electrons settled around nuclei. Neutral hydrogen and helium filled the darkness.',
      'The raw material for stars',2,'atoms'],
    ['Generations of stars','The elements of a world',
      'Gravity gathered gas into stars. Fusion made carbon and oxygen in their cores. Stellar winds and explosions carried these elements back into space.',
      'New elements enter the gas',6,'stars'],
    ['4.6 billion years ago','The Sun takes shape',
      'A cloud enriched by earlier stars collapsed. The Sun grew at its centre. Around it, dust grains stuck together and grew into the rocky bodies you gathered.',
      'A disk becomes a nursery for planets',8,'disk'],
    ['Today','Our Solar System',
      'Eight planets orbit the Sun. The hydrogen in our oceans dates back to the early universe. The oxygen in that same water was forged in stars.',
      'From a proton to a planetary system',9,'planets']
  ]
};
let homeElement=0;
const homeKey='bigBang.homeElement.v1';
function collectionsComplete(){
  return unlocked.size===recipes.length && symbols.slice(1).every((_,i)=>discoveries[i+1]?.length);
}
function checkPlanetReveal(){
  if(homeElement || movie || wave!==0 || !collectionsComplete())return;
  let saved=0;
  try{saved=Number(localStorage.getItem(homeKey))}catch{}
  if(Number.isInteger(saved) && saved>0 && saved<symbols.length){
    homeElement=saved;
    return;
  }
  // Bonds can reorder atoms. Follow the controlled side of each attachment.
  let origin=player;
  while(origin.previous)origin=origin.previous;
  if(!origin.z)return;
  homeElement=origin.z;
  showPlanetReveal();
}
function showPlanetReveal(){
  const name=elements[homeElement],symbol=symbols[homeElement];
  films.discovery=[
    ['The third planet','Earth',
      'The rocky world you built around the young Sun is the one you call home. You have been exploring Earth.',
      '118 elements  \u00b7  '+recipes.length+' recipes',9,'earth'],
    ['One atom on Earth',name+' ('+symbol+')',
      'You began as a single proton. Now, on a planet made of countless atoms, the one you inhabit is '+name.toLowerCase()+'.',
      'Atomic number '+homeElement,9,'inhabit']
  ];
  hideSpeciesHint();
  startFilm('discovery');
}
function drawHome(g,t,r){
  g.save();g.scale(r/60,r/60);
  g.shadowColor='#61bbff';g.shadowBlur=22;
  g.fillStyle='#2164aa';g.beginPath();g.arc(0,0,60,0,Math.PI*2);g.fill();
  g.shadowBlur=0;g.clip();
  // Project stylised coastlines onto a slowly turning hemisphere.
  function coast(points,colour){
    g.fillStyle=colour;g.beginPath();
    for(const [lon,lat] of points){
      const angle=Math.max(-90,Math.min(90,lon-7-t*4))*Math.PI/180;
      const phi=lat*Math.PI/180;
      g.lineTo(60*Math.sin(angle)*Math.cos(phi),-60*Math.sin(phi));
    }
    g.closePath();g.fill();
  }
  coast([[-17,15],[-10,29],[9,37],[32,31],[43,12],[52,11],[41,-6],[35,-22],[20,-35],[13,-29],[9,1],[-5,5]],'#86ad78');
  coast([[-16,15],[-10,29],[9,37],[32,31],[41,12],[26,15],[13,12]],'#d9bb82');
  coast([[-10,36],[-9,44],[6,48],[3,55],[19,71],[29,69],[40,60],[65,73],[98,77],[151,62],[127,42],[106,16],[89,24],[76,8],[66,25],[55,26],[48,40],[32,42],[25,36],[13,44],[0,42]],'#72a77e');
  coast([[35,31],[56,23],[49,13],[42,15]],'#d4b37c');
  coast([[44,-16],[50,-12],[47,-25],[43,-24]],'#85b179');
  coast([[-90,-71],[-24,-74],[11,-70],[69,-68],[150,-71],[150,-90],[-90,-90]],'#e1efff');
  for(let i=0;i<18;i++){
    const y=49*Math.sin(i*7.2),x=(i*47+t*4)%150-75;
    g.fillStyle='#ffffff73';g.beginPath();g.ellipse(x,y,6+i%10,1+i%3,-.25,0,Math.PI*2);g.fill();
  }
  const shade=g.createRadialGradient(-28,-26,8,-18,-16,79);
  shade.addColorStop(0,'#c2f3ff42');shade.addColorStop(.55,'#06193610');shade.addColorStop(1,'#010718eb');
  g.fillStyle=shade;g.fillRect(-60,-60,120,120);
  g.strokeStyle='#c3eeff';g.lineWidth=1.5;g.beginPath();g.arc(0,0,60,0,Math.PI*2);g.stroke();
  g.restore();
}
const filmBeat=8;
let filmIndex=-1,filmPaused=false;
function showChapter(index,title,story,goal,scale=''){
  ui.chapterIndex.textContent=index;
  ui.chapterTitle.textContent=title;
  ui.chapterStory.textContent=story;
  ui.chapterGoal.textContent=goal;
  ui.chapterScale.textContent=scale;
  ui.chapter.hidden=false;
  document.body.classList.add('cinematic');
}
function filmScene(){
  const scenes=films[movie];
  const index=Math.min(scenes.length-1,Math.floor(filmTime/filmBeat));
  const [era,title,story,goal,phase,scene]=scenes[index];
  if(index!==filmIndex){
    filmIndex=index;
    const label=movie==='discovery'?'Discovery':movie==='opening'?'Prologue':'Epilogue';
    showChapter(label+'  '+(index+1)+' / '+scenes.length+'  \u00b7  '+era,title,story,goal);
  }
  return {phase,scene,index,elapsed:filmTime-index*filmBeat};
}
function startFilm(kind){
  movie=kind;filmTime=0;filmIndex=-1;filmPaused=false;debt=0;keys.clear();
  ui.chapter.classList.add('bookend');
  ui.skipLabel.textContent=kind==='discovery'?'Continue exploring':kind==='opening'?'Skip opening':'Skip ending';
  ui.pauseLabel.textContent='Pause';
  ui.chapterFill.style.width='0%';
  filmScene();ui.chapterSkip.focus();
}
function toggleFilmPause(){
  filmPaused=!filmPaused;
  ui.pauseLabel.textContent=filmPaused?'Resume':'Pause';
}
function finishFilm(){
  if(!movie)return;
  const ending=movie==='ending',discovery=movie==='discovery';
  movie=null;filmPaused=false;
  ui.chapter.classList.remove('bookend');
  ui.skipLabel.textContent='Play';ui.pauseLabel.textContent='Pause';
  ui.chapterCopy.style.opacity=ui.chapterHeading.style.opacity='';
  endWaveIntro();
  last=performance.now();debt=0;
  if(discovery){
    try{localStorage.setItem(homeKey,String(homeElement))}catch{}
    return;
  }
  if(ending){
    endingFinished=true;ui.postgame.hidden=false;pauseGame();
    ui.menuTitle.textContent='Run complete';ui.resume.textContent='Play again';
  }else playFirstIntro();
}
function drawFilm(w,h){
  const {phase,scene,index,elapsed}=filmScene();
  const p=elapsed/filmBeat;
  const previous=index?films[movie][index-1][4]:phase;
  cosmicSky.background(ctx,w,h,previous+(phase-previous)*Math.min(1,elapsed/1.6),filmTime,false);
  const fade=Math.min(1,elapsed*3,(filmBeat-elapsed)*3);
  ui.chapterFill.style.width=100*filmTime/(filmBeat*films[movie].length)+'%';
  ui.chapterArt.style.opacity=ui.chapterHeading.style.opacity=ui.chapterCopy.style.opacity=fade;
  const {g,ease,body,glow}=illustration(elapsed);
  const tau=Math.PI*2;
  function dot(x,y,r,colour){
    g.fillStyle=colour;g.beginPath();g.arc(x,y,r,0,tau);g.fill();
  }
  const proton=atomOf('H',1),neutron={z:0,n:1,e:0};
  if(scene==='earth'){
    drawHome(g,elapsed,12+49*ease(p*1.7));
  }else if(scene==='inhabit'){
    const open=ease(p*2);
    g.save();g.translate(-95*open,0);drawHome(g,elapsed+filmBeat,61-19*open);g.restore();
    g.save();g.globalAlpha=open;g.translate(95*open,0);
    const atom=atomOf(symbols[homeElement]);
    const scale=48/unitRadius(atom,'particles');
    g.scale(scale,scale);body(atom,0,0);g.restore();
  }else if(scene==='expansion'){
    // Every separation grows together, with no central point of emission.
    const scale=.44+1.55*ease(p);
    for(let i=0;i<240;i++){
      const x=((i*137)%475-237)*scale+Math.sin(elapsed*2+i)*3;
      const y=((i*41)%147-73)*scale+Math.cos(elapsed+i)*3;
      dot(x,y,1.3+i%4*.55,['#ff9272','#ffe19b','#95cbff'][i%3]);
    }
  }else if(scene==='quarks'){
    const bind=ease((p-.12)/.62);
    for(let j=0;j<6;j++){
      const x=(j-2.5)*66,y=Math.sin(j*3+1)*18;
      for(let i=0;i<3;i++){
        const a=i*tau/3+elapsed*(j%2?1:-1);
        const r=(1-bind)*(34+10*Math.sin(i+j))+3;
        dot(x+r*Math.cos(a),y+r*Math.sin(a),3.5,i<(j%2?1:2)?'#ff9272':'#95cbff');
      }
      if(bind>.85){
        g.save();g.globalAlpha=(bind-.85)/.15;body(j%2?neutron:proton,x,y);g.restore();
      }
    }
  }else if(scene==='proton'){
    const x=155-105*ease(p);
    g.strokeStyle='#fff';g.lineWidth=1.5;
    g.beginPath();g.arc(0,0,12+Math.sin(elapsed*3),0,tau);g.stroke();
    body(proton,0,0);body(neutron,x,15*Math.sin(p*Math.PI));
    body({z:0,n:0,e:1},-160+96*p,-35*Math.cos(p*Math.PI));
  }else if(scene==='atoms'){
    for(let i=-1;i<=1;i++){
      const atom=atomOf(i?'H':'He');
      const capture=ease((p-.12*(i+1))/.6);
      const x=i*113;
      if(capture===1)body(atom,x,0);
      else{
        body({...atom,e:0},x,0);
        for(let k=0;k<atom.z;k++){
          const a=elapsed*1.7+i+k*Math.PI,r=61-44*capture;
          dot(x+r*Math.cos(a),r*Math.sin(a),3,'#71bbff');
        }
      }
    }
  }else if(scene==='stars'){
    const burst=ease((p-.45)/.5);
    const radius=12+(1-burst)*122*(1-ease(p*2.4))+burst*200;
    for(let i=0;i<115;i++){
      const a=i*2.4+elapsed*.17,r=radius*(.3+(i%17)/24);
      dot(Math.cos(a)*r,Math.sin(a)*r*.34,1+i%3,
        burst?['#ff8069','#8eb7fc','#fff0bb'][i%3]:'#c7daee');
    }
    glow(0,0,42+32*Math.sin(Math.PI*p),Math.min(1,4*p)*(1-.72*burst));
    if(burst)cosmicFields.pulse(g,0,0,8,64,elapsed,.54);
  }else{
    const settle=scene==='disk'?ease(p):1;
    glow(0,0,43,.95);dot(0,0,11,'#ffe098');
    if(scene==='disk'){
      for(let i=0;i<184;i++){
        const r=24+i*83%185,a=i*2.4+elapsed*(58/r)**1.5;
        dot(r*Math.cos(a),r*Math.sin(a)*.26+15*(1-settle)*Math.cos(i),
          .9+i%3*.55,i%4?'#d9ab88':'#cce6ff');
      }
    }else{
      const colours=['#b7a598','#edbb78','#6aaefa','#d87850','#dea778','#f0d692','#8edbe1','#7797ef'];
      const sizes=[2,3.5,4,2.7,9,7,5,5];
      colours.forEach((colour,i)=>{
        const r=33+i*25,a=i*2.4+elapsed*.65*(42/r)**1.5;
        const x=r*Math.cos(a),y=.28*r*Math.sin(a);
        g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=.8;
        g.beginPath();g.ellipse(0,0,r,.28*r,0,0,tau);g.stroke();
        dot(x,y,sizes[i],colour);
        if(i===5){g.strokeStyle='#f3d7a5';g.beginPath();g.ellipse(x,y,12,3,-.32,0,tau);g.stroke()}
      });
    }
  }
}
