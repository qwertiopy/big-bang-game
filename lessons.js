// Contextual lessons use the same simulation clock as the arena.
const lessons={
  wave:-1,done:new Set(),dismissed:new Set(),active:'',enabled:true,
  moved:0,dashed:0,started:0,firstBody:null,feedbackUntil:0,feedback:''
};
function resetLesson(){
  lessons.wave=wave;
  lessons.replaying=false;
  lessons.firstBody=player;
  lessons.dismissed.clear();
  lessons.active='';
  lessons.started=clock;
  lessons.feedbackUntil=0;
  ui.lesson.hidden=true;
}
function resetLessons(){
  lessons.done.clear();
  lessons.moved=lessons.dashed=0;
  lessons.wave=-1;
  ui.lesson.hidden=true;
}
function learn(id,message){
  if(lessons.done.has(id))return;
  lessons.done.add(id);
  if(lessons.active===id && message){
    lessons.feedback=message;
    lessons.feedbackUntil=clock+1.15;
  }
}
function trackControls(moving,dashing){
  if(lessons.wave!==wave)resetLesson();
  if(!moving || wave>2 || wave===0)return;
  lessons.moved+=step;
  if(dashing && wave===2)lessons.dashed+=step;
  if(lessons.moved>=.16)learn('move','You’re steering the outlined particle.');
  if(lessons.dashed>=.12)learn('dash','Dash complete. Release Shift to slow down.');
}
function lessonForState(){
  const n=mainWave(),mode=stage()?.[2],done=lessons.done;
  const age=clock-lessons.started;
  const card=(id,title,text,keys='',tag='New mechanic')=>({id,title,text,keys,tag});
  if(wave===0){
    if(practiceRule){
      const next=remainingPart(practiceRule,player);
      if(player.product===practiceRule.formula)return card('made','Recipe complete','Open Substances to inspect your discovery or pause to choose another recipe.',substanceKey.toUpperCase()+' P','Practice');
      if(!next)return card('undo','Undo a merge','Press X to release the last attachment and return to your recipe.','X','Practice');
      return card('practice','Build '+practiceRule.formula,'Collect the loose atoms in any order. You still need '+elements[symbols.indexOf(next)].toLowerCase()+'. X undoes a merge.','X','Practice');
    }
    if(age<12)return card('planet','Change your element','Hold 1 to lose protons, 2 for neutrons or 3 for electrons. Keep one proton. Use X to separate a molecule first.','1 2 3','Planet controls');
    if(age<24)return card('collections','Complete both collections','Open the periodic table and Substances. Filter by discovered entries to check your progress.','G '+substanceKey.toUpperCase(),'Planet controls');
    return;
  }
  if(wave<=2){
    if(player.e)return card('release','Free your nucleus','Press X to eject the blue electron. A bare nucleus can fuse again.','X','Recovery');
    if(wave===1 && !done.has('move'))return card('move','Move your proton','Hold any direction to steer the white outline. Arrow keys work too.','W A S D','Controls  ·  1 of 4');
    if(wave===1)return card('neutron','Touch the grey neutron','Steer into the dashed ring. Contact binds the neutron to your red proton.','W A S D','Controls  ·  2 of 4');
    if(!done.has('dash'))return card('dash','Try a dash','Hold Shift while moving. Aim for the ring, then release Shift to slow down.','Shift + W','Controls  ·  3 of 4');
    const need=[player.z<2?'red proton':'',player.n<2?'grey neutron':''].filter(Boolean);
    return card('helium','Complete the nucleus','Collect '+(need.join(' and ')||'the marked particle')+'. Helium-4 needs two protons and two neutrons.','','Controls  ·  4 of 4');
  }
  if(lessons.active==='deliver' && player!==lessons.firstBody && !countsForDelivery())
    learn('deliver','Delivered. You now steer the next atom.');
  if(mode==='bond' && countsForDelivery()){
    if(!done.has('deliver') || age<14 || hintVisible())return card('deliver','Enter the pale cloud','Carry '+player.product+' into the pale centre. The cloud absorbs it and you take control of another atom. Dash out if you get stuck.','Shift','Delivery');
    return;
  }
  if(mode==='bond' && player.atoms && !followsRecipe())return card('undo','Break the last bond','Press X to undo your last merge. Repeat until you can use the ingredients for '+recipe.formula+'.','X','Recovery');
  if(mode==='bond' && n>=15 && !player.atoms && !samples && age<9 && (!done.has('choice') || n===16))
    return card('choice',n===15?'Choose either recipe':'Deliver three different recipes','Press R to cycle recipes before bonding, or choose one in Pause. Each formula counts once.','R P','Recipe choice');
  if(pendingSeed){
    if(age>=15 && done.has('transfer') && !hintVisible())return;
    return card('transfer','Switch to '+speciesName(pendingSeed),'Touch it to take control. Hold E during contact to react instead. Your old particle stays in the arena.','E','Control transfer');
  }
  if(lessons.active==='transfer' && !done.has('transfer') && player!==lessons.firstBody){
    learn('transfer','Control transferred. You steer the new particle.');
  }
  if(mode==='scatter'){
    if(!samples)return n===1?
      card('scatter','Make contact','Touch a red proton. Each contact counts, even if the particles react. You can use any species.','','Collision'):
      card('electron','Find the blue electrons','Touch the small blue circles. You can scatter them as any species.','','Collision');
    if(age<14 && !done.has('gallery'))return card('gallery','Inspect a discovery','Open the periodic table with G. Hover a species stack to inspect each configuration. Esc returns to play.','G','Collection');
  }
  if(mode==='capture' && (n===3 || age<9)){
    return card('capture','Capture electrons','Touch blue electrons to bring your charge to zero. Check the particle counts at the bottom right.','','Charge');
  }
  if(mode==='bond' && (n===5 || n===6 || n===14 || age<16)){
    const next=missingPart();
    if(!next)return;
    const name=speciesName(stageBody(next));
    return card('bond','Build '+recipe.formula,'Touch '+name+'. Compatible atoms rearrange on contact. Press X to undo the last bond.','X',n===14?'Each circle is an atom':'Bonding');
  }
  if(mode==='bulk' && ((!samples && [7,12,17,19].includes(n)) || (lessons.replaying && age<12)))
    return card('merge',n===7?'Gather gas':n===12?'Gather enriched gas':'Grow by contact','Steer into a smaller body. Each merge adds its mass and counts once. White ripples show gravitational pull.','','Accretion');
  if(mode==='strip')return card('strip','Eject an electron','Press X once for each bound electron. Watch the electron count fall to zero.','X','Ionisation');
  if(mode==='fusion' && (n===9 || age<12)){
    if(player.e && !player.atoms)return card('release','Strip the electrons','Press X to eject each electron before fusing.','X','Recovery');
    const target=speciesName(stageBody(nextPart()));
    return card('fusion',n===9?'Fuse bare nuclei':'Aim for a direct hit',
      n===9?'Touch another deuteron to form helium-4. Each deuteron contains one proton and one neutron.':'Aim for '+target+'. Dash straight at it if a gentle collision fails.','Shift','Fusion');
  }
  if(mode==='bulk' && samples===1 && age<12)return card('mass','One merge counted','A large clump adds more mass. Your objective counts each contact once.','','Progress');
  if(hintVisible())return card('ring','Follow the dashed ring','It marks a useful target. A white arrow points toward it when it is off screen.','','Hint');
}
function renderLesson(){
  if(lessons.wave!==wave)resetLesson();
  if(!lessons.enabled || movie || waveIntro || scaleChange || !ui.escapeHint.hidden){
    ui.lesson.hidden=true;return;
  }
  if(clock<lessons.feedbackUntil){
    ui.lesson.hidden=false;
    setLabel(ui.lessonTag,'Complete');
    setLabel(ui.lessonTitle,lessons.feedback);
    setLabel(ui.lessonText,'');
    ui.lessonKeys.replaceChildren();lessons.active='';return;
  }
  const item=lessonForState();
  if(!item || lessons.dismissed.has(item.id)){ui.lesson.hidden=true;lessons.active='';return}
  ui.lesson.hidden=false;
  setLabel(ui.lessonTag,item.tag);setLabel(ui.lessonTitle,item.title);setLabel(ui.lessonText,item.text);
  if(item.id!==lessons.active || lessons.keyText!==item.keys){
    lessons.active=item.id;lessons.keyText=item.keys;
    ui.lessonKeys.replaceChildren();
    for(const key of item.keys.split(' ').filter(Boolean)){
      const el=document.createElement(key==='+'?'span':'kbd');
      el.textContent=key;ui.lessonKeys.append(el);
    }
  }
  for(const el of ui.lessonKeys.children){
    const key=el.textContent.toLowerCase(),arrow={w:'arrowup',s:'arrowdown',a:'arrowleft',d:'arrowright'}[key];
    el.className=keys.has(key)||keys.has(arrow)?'pressed':'';
  }
}
function setupLessons(){
  try{lessons.enabled=localStorage.getItem('bigBang.lessons')!=='off'}catch{}
  ui.showLessons.checked=lessons.enabled;
  ui.showLessons.onchange=()=>{
    lessons.enabled=ui.showLessons.checked;
    try{localStorage.setItem('bigBang.lessons',lessons.enabled?'on':'off')}catch{}
    resetLesson();
  };
  ui.dismissLesson.onclick=()=>{
    if(lessons.active)lessons.dismissed.add(lessons.active);
    lessons.feedbackUntil=0;ui.lesson.hidden=true;
  };
  ui.replayLesson.onclick=()=>{
    if(wave>2){
      for(const id of ['gallery','choice','transfer','deliver'])lessons.done.delete(id);
    }
    ui.showLessons.checked=true;ui.showLessons.onchange();
    lessons.replaying=true;
    if(wave===1){lessons.moved=0;lessons.done.delete('move')}
    if(wave===2){lessons.dashed=0;lessons.done.delete('dash')}
    resumeGame();
  };
}
