// Run with node reactions.test.cjs from the game directory.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const game = {
  practiceRule:null, assert, console, half:600, keys:new Set(), ui:{objective:{}}, wave:1, clock:0, samples:0,
  bodies:[], player:null, mainWave:()=>game.wave-2, discover(){}, announce(){},
  particle:(z,n,x,y,vx=0,vy=0)=>({z,n,x,y,vx,vy,e:0}), mass:b=>b.z+b.n||.1, radius:()=>10
};
vm.runInNewContext(fs.readFileSync('matter.js','utf8'),game);
vm.runInNewContext(fs.readFileSync('hud.js','utf8'),game);
vm.runInNewContext(`
function body(symbol,charge=0){
  return {...atomOf(symbol,charge),x:1,y:2};
}
function start(number,first){
  wave=number+2;
  samples=0;completed=new Set();pendingSeed=handoff=null;
  player=first;bodies=[player];recipe=recipes[0];
}
function hit(b){
  bodies.push(b);
  stageContact(player,b,20);
  bodies=bodies.filter(item=>!item.removed);
  finishHandoff();
}
// Exercise the full catalogue with no selected recipe and again during scattering.
for(const number of [-2,-1,1,13]){
  for(const r of recipes){
    start(number,body(r.parts[0]));
    for(const symbol of r.parts.slice(1))hit(body(symbol,r.type==='Primordial ion'?1:0));
    assert.equal(player.product,r.formula);
    assert.deepEqual(configuration(galleryCompound(r)),configuration(player),r.formula);
    assert.equal(chargeOf(player),r.type==='Primordial ion'?1:0);
    while(player.atoms)releaseBond();
    assert.equal(player.z,symbols.indexOf(r.parts[0]));
    assert.equal(player.e,player.z);
    assert.equal(bodies.length,r.parts.length);
  }
}
// Take the same ingredients in reverse order, including all H before C.
practiceRule=undefined;
for(const r of recipes){
  start(-2,body(r.parts[0]));
  practiceRule=r;
  for(const symbol of r.parts.slice(1).reverse()){
    hit(body(symbol,r.type==='Primordial ion'?1:0));
    assert.equal(bodies.length,1,r.formula);
  }
  const expected=galleryCompound(r);
  assert.equal(player.product,r.formula);
  assert.deepEqual(player.bonds,expected.bonds);
  assert.deepEqual(configuration(player),configuration(expected));
}
practiceRule=null;
start(-2,body('H'));
hit(body('H'));
const oxygenPair={...body('O'),...galleryCompound(recipes.find(r=>r.formula===formulaText('O2')))};
hit(oxygenPair);
assert.equal(player.product,formulaText('H2O2'));
assert.deepEqual(player.bonds,[[0,1],[0,2],[1,3]]);
releaseBond();
assert.equal(player.product,formulaText('H2'));
assert.equal(bodies[1].product,formulaText('O2'));
start(-2,body('C'));
hit(body('H'));hit(body('H'));hit(body('H'));hit(body('H'));
assert.equal(player.product,formulaText('CH4'));
hit({...body('C'),n:7});
assert.equal(player.product,formulaText('C2H4'));
assert.equal(player.atoms[1].n,7);
hit(body('H'));hit(body('H'));
assert.equal(player.product,formulaText('C2H6'));
assert.equal(player.atoms[1].n,7);
console.log('Reverse pickup, fragment merging, undo and isotope preservation passed');
start(14,body('C'));
selectRecipe(stage()[4]);
hit(body('O'));
assert.ok(countsForDelivery());
hit(body('O'));
assert.ok(!countsForDelivery());
releaseBond();
assert.ok(countsForDelivery());
hit(body('O'));
const replacement=body('C');
bodies.push(replacement);
hit(stageBody('Cloud'));
assert.equal(player,replacement);
assert.equal(samples,0);
assert.equal(completed.size,0);

start(3,body('H'));
hit(body('O'));
assert.equal(player.atoms[0].z,8);
releaseBond();
assert.equal(player.z,1);
const carbon=body('C'),oxygen=body('O');
stageContact(oxygen,carbon,0);
assert.equal(carbon.product,'CO');
assert.ok(oxygen.removed);

start(14,body('C'));
selectRecipe('CO');
stageContact(player,body('He'),200);
assert.ok(pendingSeed);
hit(stageBody('e'));
assert.equal(pendingSeed,null);
assert.equal(player.e,6);
const alpha=()=>body('He',2);
start(6,alpha());
assert.equal(stageContact(player,alpha(),20),false);
for(let i=0;i<3;i++)assert.ok(stageContact(player,alpha(),330));
assert.equal(player.z,8);
assert.equal(samples,0);
start(4,body('He'));
pendingSeed=body('H',1);
keys.add('e');
hit(body('H',1));
assert.equal(player.product,recipes[0].formula);
assert.equal(symbols.length,119);
assert.equal(new Set(recipes.map(r=>r.formula)).size,recipes.length);
start(14,body('C'));
selectRecipe('CO');
const cloud=arrive(stageBody('Cloud'));
// The dark matter well is fixed. Player steering always overcomes its pull.
for(const distance of [-180,-96,0,96/Math.sqrt(2),96,180]){
  player.x=cloud.x-distance;player.y=cloud.y;player.vx=player.vy=0;
  for(let i=0;i<240;i++){
    player.vx*=.95;
    cloudGravity(player,cloud,1/120);
  }
  assert.equal(Math.sign(player.vx),Math.sign(distance));
  assert.ok(Math.abs(player.vx)<movementSpeed(player,true)*.901);
  if(Math.abs(distance)<100 && distance)assert.ok(Math.abs(player.vx)>movementSpeed(player,false));
  if(distance===96/Math.sqrt(2))assert.ok(Math.abs(player.vx)>movementSpeed(player,true)*.899);
  assert.equal(player.vy,0);
}
cloudGravity(cloud,cloud,1/120);
assert.equal(cloud.vx,0);
assert.equal(cloud.vy,0);
const anchor=[cloud.x,cloud.y];
half=900;
assert.equal(arrive(stageBody('Cloud')),cloud);
assert.equal(bodies.filter(b=>b.bulk==='Cloud').length,1);
hit(body('O'));
bodies.push(body('O'));
stageContact(player,cloud,0);
bodies=bodies.filter(b=>!b.removed);
finishHandoff();
assert.ok(bodies.includes(cloud));
assert.deepEqual([cloud.x,cloud.y],anchor);

function totals(){
  const parts=bodies.flatMap(b=>b.atoms||[b]);
  return ['z','n','e'].map(key=>parts.reduce((sum,b)=>sum+b[key],0));
}
start(-2,body('Og',118));
scheduleDecay(player);tickDecay(player);
assert.equal(player.decayAt,undefined);
assert.ok(!canFuse(player,body('H',1)));
for(let i=0;i<40;i++)hit({z:0,n:1,e:0});
assert.ok(player.z+player.n>320);
assert.equal(player.decayAt,undefined);
start(-2,body('C'));
hit(body('H',1));
assert.deepEqual([player.z,player.n,player.e],[7,6,6]);
start(-1,body('Og',118));
tickDecay(player);
assert.ok(player.decayAt>clock && player.decayAt<clock+2);
const initial=totals();
for(let z=118;z>=84;z-=2){
  clock=player.decayAt;
  tickDecay(player);
  assert.equal(player.z,z-2);
  assert.deepEqual(totals(),initial);
}
// The daughter is still neutron-rich after the last alpha emission.
assert.ok(imbalance(player)>0);
for(let i=0;i<30 && player.decayAt!=null;i++){
  clock=player.decayAt;
  tickDecay(player);
  assert.deepEqual(totals(),initial);
}
assert.equal(player.decayAt,undefined);
assert.equal(imbalance(player),0);
{
const alpha=body('He',2),carbon=body('C',6);
assert.equal(fusionChance(alpha,alpha,20,126),0);
assert.equal(fusionChance(alpha,alpha,100,126),1);
assert.equal(fusionChance(alpha,alpha,20,134),1);
assert.equal(fusionChance(alpha,carbon,20,140),1);
assert.equal(fusionChance(carbon,carbon,20,140),0);
const heavy=fusionChance(carbon,carbon,350,140);
assert.ok(heavy>0 && heavy<.15);
start(-1,{...carbon,n:9});
tickDecay(player);
clock=player.decayAt;
tickDecay(player);
assert.equal(player.n,8);
assert.deepEqual(totals(),[6,9,0]);
}
start(-1,body('U'));
tickDecay(player);
const deadline=player.decayAt;
hit(body('O'));hit(body('O'));
assert.equal(player.atoms[0].decayAt,deadline);
const compound=totals();
clock=deadline;
tickDecay(player);
assert.equal(player.z,90);
assert.ok(!player.atoms);
assert.equal(bodies.length,4);
assert.deepEqual(totals(),compound);
for(const [number,delay] of [[1,60],[5,90],[10,90],[15,120],[16,150],[20,90]]){
  start(number,body('He'));
  scaleChange=null;
  pendingSeed=body('H');
  targetBody=body('H');
  updateGuidance();
  clock+=delay-.01;
  assert.equal(hintVisible(),false);
  targetBody=body('H');
  updateGuidance();
  clock+=.02;
  assert.equal(hintVisible(),true);
  samples++;
  updateGuidance();
  assert.equal(hintVisible(),false);
}
// High closing speed takes priority over capture, independent of input order.
for(const projectile of [body('H',1),{z:0,n:1,e:0}]){
  for(const charge of [0,26]){
    const core={...body('Fe',charge),vx:0,vy:0};
    const hit={...projectile,x:15,y:2,vx:-350,vy:0};
    start(-2,charge?core:hit);
    bodies.push(charge?hit:core);
    const before=totals();
    assert.equal(stageContact(core,hit,350,350),false);
    assert.equal(core.z+core.n,53);
    assert.deepEqual(totals(),before);
    assert.ok(!hit.removed && !core.removed);
    assert.ok(bodies.slice(2).every(b=>b.grace>0));
  }
}
for(const [speed,closing] of [[75,75],[300,60]]){
  start(-2,body('Fe',26));
  const neutron={z:0,n:1,e:0};
  assert.ok(stageContact(player,neutron,speed,closing));
  assert.equal(player.n,31);
}
start(-2,body('He',2));
assert.ok(stageContact(player,body('H',1),300));
assert.equal(player.z,3);

// A full arena of unavailable material still gets the objective and free supplies.
ui.population={value:12};
start(10,body('He',2));
for(let i=0;i<12;i++)bodies.push(body('Fe',26));
targetBody=null;
refreshTarget();
assert.ok(targetBody && validTarget(targetBody));
clock+=1;
replenish();
assert.ok(bodies.some(b=>b.hotUntil>clock && freeNucleon(b)));
const count=bodies.length;
replenish();
assert.equal(bodies.length,count);
for(let i=0;i<30;i++){clock++;replenish()}
assert.ok(bodies.length<=18);
start(10,body('Fe',26));
pendingSeed=objectiveSeed();targetBody=null;refreshTarget();
assert.ok(sameSpecies(targetBody,pendingSeed));
assert.ok(nextArrival-clock<.2);
// Isolate gravity from electrical forces. Compare each pass at equal distances.
for(const [z,n,e,mass] of [[0,1,0,1],[1,0,0,1],[0,0,1,.1]]){
  for(const offset of [-95,95]){
    const heavy={...body('Fe',26),x:0,y:0,vx:0,vy:75};
    const light={z,n,e,x:-500,y:offset,vx:140,vy:75};
    assert.ok(flybyParticle(light) && movingWell(heavy));
    const initial=Math.hypot(140,75);
    let closest=Infinity;
    for(let i=0;i<1200;i++){
      flyby(light,heavy,1/120);
      for(const b of [light,heavy]){b.x+=b.vx/120;b.y+=b.vy/120}
      const separation=Math.hypot(light.x-heavy.x,light.y-heavy.y);
      closest=Math.min(closest,separation);
      if(i>450 && separation>=Math.hypot(500,offset))break;
    }
    assert.ok(closest>55 && closest<85);
    assert.ok(light.coastUntil>clock);
    const speed=Math.hypot(light.vx,light.vy);
    assert.ok(offset<0?speed>initial+25:speed<initial-25);
    assert.ok(Math.abs((light.vx-140)*mass+heavy.vx*56)<1e-8);
    assert.ok(Math.abs((light.vy-75)*mass+(heavy.vy-75)*56)<1e-8);
  }
}
// Scattering checks the incoming species, including when contact changes
// the player's composition. No controlled isotope is required.
keys.clear();
for(const n of [1,2]){
  for(const first of [body('C'),body('H',1),body('Fe',26),galleryCompound(recipes[1]),{z:0,n:0,e:1}]){
    start(n,first);
    startStage(n);
    assert.equal(pendingSeed,null);
    for(let j=1;j<=stage()[5];j++){
      hit(stageBody(stage()[4]));
      assert.equal(samples,j);
      assert.equal(pendingSeed,null);
      assert.equal(bodies[0],player);
    }
  }
}
start(11,body('O',8));
syncObjective();
assert.equal(samples,0);
start(11,body('He',2));
startStage(11);
assert.equal(pendingSeed,null);
assert.equal(nextPart(),'C');
hit(body('C',6));
assert.equal(samples,1);
start(11,body('C',6));
hit(body('He',2));
assert.equal(samples,1);

// Exercise both delivery orders, including an unselected product.
for(const ammoniaFirst of [true,false]){
  const [water,ammonia]=stages[14][4].split(' ');
  const first=ammoniaFirst?ammonia:water,second=ammoniaFirst?water:ammonia;
  start(15,body(ammoniaFirst?'N':'O'));
  selectRecipe(water);
  hit(body('H'));hit(body('H'));
  if(ammoniaFirst)hit(body('H'));
  assert.equal(player.product,first);
  assert.ok(countsForDelivery());
  const successor=body(ammoniaFirst?'O':'N');
  bodies.push(successor);
  hit(stageBody('Cloud'));
  assert.equal(samples,1);
  assert.equal(recipe.formula,second);
  assert.equal(player,successor);
  hit(body('H'));hit(body('H'));
  if(!ammoniaFirst)hit(body('H'));
  bodies.push(body('C'));
  hit(stageBody('Cloud'));
  assert.equal(samples,2);
  assert.equal(completed.size,2);
}
start(15,body('O'));
selectRecipe(stage()[4].split(' ')[0]);
changeRecipe();
assert.equal(recipe.parts[0],'N');
assert.equal(pendingSeed.z,7);
start(15,body('H'));
selectRecipe(stage()[4].split(' ')[0]);
hit(body('H'));hit(body('O'));
assert.ok(countsForDelivery());
releaseBond();
assert.equal(player.product,recipes[1].formula);
start(14,body('O'));
selectRecipe('CO');
assert.equal(pendingSeed,null);
assert.equal(nextPart(),'C');
hit(body('C'));
assert.ok(countsForDelivery());
start(16,body('H'));
selectRecipe(firstFormula('choice'));
for(const [index,score] of [[1,1],[1,1],[3,2],[2,3]]){
  Object.assign(player,galleryCompound(recipes[index]));
  prepareDelivery();
  hit(stageBody('Cloud'));
  assert.equal(samples,score);
}
// Gas can form small clumps, but only the collecting core can grow past four.
for(const number of [7,12]){
  const gas=units=>({bulk:'Gas',units,z:0,n:0,e:0,x:0,y:0,vx:0,vy:0});
  start(number,{...gas(1),bulk:stages[number-1][3]});
  assert.equal(stage()[5],10);
  const clump=gas(2),loose=gas(1);
  assert.ok(stageContact(clump,gas(2),20));
  assert.equal(clump.units,4);
  assert.equal(stageContact(clump,loose,20),false);
  assert.equal(clump.units,4);
  assert.ok(!loose.removed);
  assert.equal(samples,0);
  hit(clump);
  assert.equal(samples,1);
  assert.equal(player.units,5);
}
start(17,{bulk:'Dust grain',units:1});
const dust={bulk:'Dust',units:4};
assert.ok(stageContact(dust,{bulk:'Dust',units:3},20));
assert.equal(dust.units,7);
for(const number of [7,12,17,18,19,20]){
  start(number,{bulk:stages[number-1][3],units:1});
  assert.equal(stage()[5],10);
  for(let n=1;n<=10;n++){
    hit({bulk:stage()[4],units:4});
    syncObjective();
    assert.equal(samples,n);
    assert.equal(player.units,1+4*n);
  }
  assert.equal(stageContact(player,{bulk:stage()[4],units:1},20),false);
  assert.equal(samples,10);
}
console.log('Passed',recipes.length,'recipes in four environments and interaction checks');
`,game);

