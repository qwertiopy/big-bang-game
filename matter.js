// Electron counts belong to individual atoms, including atoms in a compound.
// Representative game isotopes, not averaged atomic weights.
const elementRows=`
H Hydrogen 1 He Helium 4 Li Lithium 7 Be Beryllium 9 B Boron 11 C Carbon 12 N Nitrogen 14 O Oxygen 16 F Fluorine 19 Ne Neon 20
Na Sodium 23 Mg Magnesium 24 Al Aluminium 27 Si Silicon 28 P Phosphorus 31 S Sulfur 32 Cl Chlorine 35 Ar Argon 40
K Potassium 39 Ca Calcium 40 Sc Scandium 45 Ti Titanium 48 V Vanadium 51 Cr Chromium 52 Mn Manganese 55 Fe Iron 56 Co Cobalt 59 Ni Nickel 58 Cu Copper 63 Zn Zinc 64 Ga Gallium 69 Ge Germanium 74 As Arsenic 75 Se Selenium 80 Br Bromine 79 Kr Krypton 84
Rb Rubidium 85 Sr Strontium 88 Y Yttrium 89 Zr Zirconium 90 Nb Niobium 93 Mo Molybdenum 98 Tc Technetium 98 Ru Ruthenium 102 Rh Rhodium 103 Pd Palladium 106 Ag Silver 107 Cd Cadmium 114 In Indium 115 Sn Tin 120 Sb Antimony 121 Te Tellurium 130 I Iodine 127 Xe Xenon 132
Cs Caesium 133 Ba Barium 138 La Lanthanum 139 Ce Cerium 140 Pr Praseodymium 141 Nd Neodymium 142 Pm Promethium 145 Sm Samarium 152 Eu Europium 153 Gd Gadolinium 158 Tb Terbium 159 Dy Dysprosium 164 Ho Holmium 165 Er Erbium 166 Tm Thulium 169 Yb Ytterbium 174 Lu Lutetium 175
Hf Hafnium 180 Ta Tantalum 181 W Tungsten 184 Re Rhenium 187 Os Osmium 192 Ir Iridium 193 Pt Platinum 195 Au Gold 197 Hg Mercury 202 Tl Thallium 205 Pb Lead 208 Bi Bismuth 209 Po Polonium 209 At Astatine 210 Rn Radon 222
Fr Francium 223 Ra Radium 226 Ac Actinium 227 Th Thorium 232 Pa Protactinium 231 U Uranium 238 Np Neptunium 237 Pu Plutonium 244 Am Americium 243 Cm Curium 247 Bk Berkelium 247 Cf Californium 251 Es Einsteinium 252 Fm Fermium 257 Md Mendelevium 258 No Nobelium 259 Lr Lawrencium 266
Rf Rutherfordium 267 Db Dubnium 268 Sg Seaborgium 269 Bh Bohrium 270 Hs Hassium 277 Mt Meitnerium 278 Ds Darmstadtium 281 Rg Roentgenium 282 Cn Copernicium 285 Nh Nihonium 286 Fl Flerovium 289 Mc Moscovium 290 Lv Livermorium 293 Ts Tennessine 294 Og Oganesson 294
`.trim().split(/\s+/);
const symbols=['-'],elements=[''],massNumbers=[0];
for(let i=0;i<elementRows.length;i+=3){
  symbols.push(elementRows[i]);elements.push(elementRows[i+1]);massNumbers.push(Number(elementRows[i+2]));
}
// Bulk Earth mass ppm, Langmuir & Broecker, ch. 7, table 7-2.
// https://sseh.uchicago.edu/doc/Langmuir_and_Broecker_ch_7_compressed.pdf#page=17
// Each circle starts as one atom. Divide by the game's representative mass
// number before normalising so heavier atoms do not get overrepresented.
const planetPPM={
  H:260,Li:1.1,Be:.05,B:.2,C:730,N:25,O:297000,F:10,Na:1800,Mg:154000,
  Al:15900,Si:161000,P:1210,S:6350,Cl:76,K:160,Ca:17100,Sc:10.9,Ti:810,
  V:105,Cr:4700,Mn:1700,Fe:319000,Co:880,Ni:18220,Cu:60,Zn:40,Ga:3,
  Ge:7,As:1.7,Se:2.7,Br:.3,Rb:.4,Sr:13,Y:2.9,Zr:7.1,Nb:.44,Mo:1.7,
  Ru:1.3,Rh:.24,Pd:1,Ag:.05,Cd:.08,In:.007,Sn:.25,Sb:.05,Te:.3,I:.05,
  Cs:.035,Ba:4.5,La:.44,Ce:1.13,Pr:.17,Nd:.84,Sm:.27,Eu:.1,Gd:.37,
  Tb:.067,Dy:.46,Ho:.1,Er:.3,Tm:.046,Yb:.3,Lu:.046,Hf:.19,Ta:.025,
  W:.17,Re:.075,Os:.9,Ir:.9,Pt:1.9,Au:.16,Hg:.02,Tl:.012,Pb:.23,
  Bi:.01,Th:.055,U:.015
};
let planetTotal=0;
const planetMix=Object.entries(planetPPM).map(([symbol,ppm])=>{
  planetTotal+=ppm/massNumbers[symbols.indexOf(symbol)];
  return {symbol,limit:planetTotal};
});
function planetAtom(sample=Math.random()){
  const draw=sample*planetTotal;
  return atomOf(planetMix.find(entry=>draw<entry.limit).symbol);
}
function atomOf(symbol, charge=0){
  const z=symbols.indexOf(symbol);
  if(z<1)throw Error('Unknown element '+symbol);
  return {z,n:massNumbers[z]-z,e:z-charge};
}
function chargeOf(b){
  if(b.bulk)return 0;
  if(b.atoms)return b.atoms.reduce((sum,a)=>sum+a.z-a.e,0);
  return b.z-b.e;
}
function shells(atom){
  const result=[];
  let remaining=atom.e;
  for(const capacity of [2,8,18,32,32,18,8]){
    if(!remaining)break;
    result.push(Math.min(remaining,capacity));
    remaining-=result.at(-1);
  }
  return result;
}
function exchangeElectron(atom,delta){
  if(!atom.z || atom.atoms || atom.bulk)return false;
  const extra={1:1,8:2,9:1,16:2,17:1};
  const next=atom.e+delta;
  if(next<0 || next>atom.z+(extra[atom.z]||0))return false;
  atom.e=next;
  return true;
}
function electrostatic(a,b,dt){
  const product=chargeOf(a)*chargeOf(b);
  if(!product)return;
  const dx=b.x-a.x,dy=b.y-a.y;
  const d=Math.hypot(dx,dy);
  if(!d || d>185)return;
  const impulse=Math.max(-135,Math.min(135,product*90000/(d*d+400)))*dt/d;
  a.vx-=dx*impulse;a.vy-=dy*impulse;
  b.vx+=dx*impulse;b.vy+=dy*impulse;
}

const recipes=[
  ['HeH⁺','Helium hydride','He H','Primordial ion'],
  ['H₂','Hydrogen','H H'],['O₂','Oxygen','O O'],['N₂','Nitrogen','N N'],
  ['F₂','Fluorine','F F'],['Cl₂','Chlorine','Cl Cl'],
  ['H₂O','Water','O H H'],['HCl','Hydrogen chloride','Cl H'],['HF','Hydrogen fluoride','F H'],
  ['CO','Carbon monoxide','C O'],['CO₂','Carbon dioxide','C O O'],
  ['CH₄','Methane','C H H H H'],['NH₃','Ammonia','N H H H'],['H₂S','Hydrogen sulfide','S H H'],
  ['SO₂','Sulfur dioxide','S O O'],['C₂H₆','Ethane','C C H H H H H H'],['CH₃OH','Methanol','C O H H H H'],
  ['NaCl','Sodium chloride','Na Cl','Ionic'],['KCl','Potassium chloride','K Cl','Ionic'],
  ['MgO','Magnesium oxide','Mg O','Ionic'],['CaO','Calcium oxide','Ca O','Ionic'],
  ['MgCl₂','Magnesium chloride','Mg Cl Cl','Ionic'],['CaCl₂','Calcium chloride','Ca Cl Cl','Ionic'],
  ['SiO₂','Silica','Si O O','Network'],['Fe','Iron','Fe Fe','Metallic']
].map(([formula,name,sequence,type='Covalent'])=>({formula,name,parts:sequence.split(' '),type}));

// Generate simplified formula units from a bounded set of game valences.
function formulaText(text){
  return text.replace(/[0-9]/g,d=>String.fromCharCode(0x2080+Number(d)));
}
function addRecipe(formula,name,parts,type='Covalent',parents){
  formula=formulaText(formula);
  if(!recipes.some(r=>r.formula===formula))recipes.push({formula,name,parts,type,parents});
}
const ions=[
  [1,'Li Na K Rb Cs Ag Cu Tl'],
  [2,'Be Mg Ca Sr Ba Mn Fe Co Ni Cu Zn Cd Sn Pb Hg Pd Pt'],
  [3,'Al Sc Y Cr Fe Ga In Bi La Ce Pr Nd Sm Eu Gd Tb Dy Ho Er Tm Yb Lu'],
  [4,'Ti Zr Hf Sn Ce Th']
];
const repeatPart=(symbol,n)=>Array(n).fill(symbol);
const counted=(symbol,n)=>symbol+(n===1?'':n);
for(const [charge,list] of ions){
  for(const metal of list.split(' ')){
    for(const [anion,suffix,valence] of [
      ['F','fluoride',1],['Cl','chloride',1],['Br','bromide',1],['I','iodide',1],
      ['O','oxide',2],['S','sulfide',2],['Se','selenide',2]
    ]){
      const common=charge%valence===0?valence:1;
      const m=valence/common,n=charge/common;
      addRecipe(counted(metal,m)+counted(anion,n),
        elements[symbols.indexOf(metal)]+' ('+charge+') '+suffix,
        [...repeatPart(metal,m),...repeatPart(anion,n)],'Ionic');
    }
    if(charge<=2){
      for(const [group,suffix,parts,valence] of [
        ['OH','hydroxide',['O','H'],1],['NO3','nitrate',['N','O','O','O'],1],
        ['CO3','carbonate',['C','O','O','O'],2],['SO4','sulfate',['S','O','O','O','O'],2]
      ]){
        const m=charge<valence?2:1,n=charge>valence?2:1;
        addRecipe(counted(metal,m)+(n===1?group:'('+group+')2'),
          elements[symbols.indexOf(metal)]+' ('+charge+') '+suffix,
          [...repeatPart(metal,m),...Array(n).fill(parts).flat()],'Formula unit');
      }
    }
  }
}
for(const row of [
  'Br2|Bromine|Br Br','I2|Iodine|I I','O3|Ozone|O O O','H2O2|Hydrogen peroxide|O O H H',
  'HBr|Hydrogen bromide|Br H','HI|Hydrogen iodide|I H','NO|Nitric oxide|N O','NO2|Nitrogen dioxide|N O O',
  'N2O|Nitrous oxide|N N O','N2H4|Hydrazine|N N H H H H','SO3|Sulfur trioxide|S O O O',
  'H2SO4|Sulfuric acid|S O O O O H H','HNO3|Nitric acid|N O O O H','H2CO3|Carbonic acid|C O O O H H',
  'H3PO4|Phosphoric acid|P O O O O H H H','HCN|Hydrogen cyanide|C N H','CS2|Carbon disulfide|C S S',
  'CH2O|Formaldehyde|C O H H','PH3|Phosphine|P H H H','SiH4|Silane|Si H H H H','BF3|Boron trifluoride|B F F F',
  'PCl3|Phosphorus trichloride|P Cl Cl Cl','PCl5|Phosphorus pentachloride|P Cl Cl Cl Cl Cl',
  'SF6|Sulfur hexafluoride|S F F F F F F','CCl4|Carbon tetrachloride|C Cl Cl Cl Cl','CF4|Carbon tetrafluoride|C F F F F',
  'UF6|Uranium hexafluoride|U F F F F F F','UO2|Uranium dioxide|U O O','XeF2|Xenon difluoride|Xe F F'
]){
  const [formula,name,parts]=row.split('|');
  addRecipe(formula,name,parts.split(' '));
}
const chainStems=['eth','prop','but','pent','hex','hept','oct','non','dec'];
const longChains=new Map();
for(let n=2;n<=100;n++){
  const stem=chainStems[n-2]||n+'-carbon alk';
  for(const [ending,h] of [['ane',2*n+2],['ene',2*n],['yne',2*n-2]]){
    const parents=Array.from({length:n},(_,j)=>Math.max(0,j-1));
    for(let j=0;j<n;j++){
      const count=2+Number(j===0||j===n-1)-(j<2?(2*n+2-h)/2:0);
      parents.push(...repeatPart(j,count));
    }
    addRecipe('C'+n+'H'+h,stem+ending,[...repeatPart('C',n),...repeatPart('H',h)],'Covalent',parents);
    if(n>10){
      if(!longChains.has(n))longChains.set(n,[]);
      longChains.get(n).unshift(recipes.at(-1));
    }
  }
}
// Index each valid prefix once so collision cost does not scale with the gallery.
const bondIndex=new Map(),compositionIndex=new Map();
for(const r of recipes){
  // Long chains use carbon and hydrogen counts instead of storing all prefixes.
  if(r.parents && r.parts.indexOf('H')>10)continue;
  for(let i=1;i<r.parts.length;i++){
    const key=r.parts.slice(0,i+1).join(' ');
    const old=bondIndex.get(key);
    if(!old || r.parts.length<old.parts.length)bondIndex.set(key,r);
    const composition=r.parts.slice(0,i+1).sort().join(' ');
    const other=compositionIndex.get(composition);
    if(!other || r.parts.length<other.parts.length)compositionIndex.set(composition,r);
  }
}
const mergesPerWave=10;
const stages=[
  ['Primordial plasma','Deflect incoming protons','scatter',null,'H',3],
  ['Cooling plasma','Scatter free electrons','scatter',null,'e',4],
  ['Helium recombination','Neutralise helium-4','capture','He','e',2],
  ['Hydrogen recombination','Neutralise hydrogen','capture','H','e',1],
  ['First molecular ions','Deliver helium hydride','bond','He','HeH⁺',1],
  ['Primordial gas','Deliver molecular hydrogen','bond','H','H₂',1],
  ['Collapsing gas cloud','Gather cold gas parcels','bulk','Gas cloud','Gas',mergesPerWave],
  ['Protostar','Strip both electrons from helium-4','strip','He','H',2],
  ['Hydrogen burning','Fuse a helium-4 nucleus','fusion','H','H',1],
  ['Helium burning','Fuse a carbon-12 nucleus','fusion','He','He',2],
  ['Massive star','Fuse an oxygen-16 nucleus','fusion','C','He',1],
  ['Stellar ejecta','Gather enriched gas parcels','bulk','Ejecta','Gas',mergesPerWave],
  ['Cooling ejecta','Neutralise oxygen-16','capture','O','e',2],
  ['Interstellar gas','Deliver carbon monoxide','bond','C','CO',1],
  ['Molecular cloud','Deliver water and ammonia','bond','O','H₂O NH₃',2],
  ['Dust and ice','Deliver three different substances','bond','C','choice',3],
  ['Solar nebula','Collect icy dust grains','bulk','Dust grain','Dust',mergesPerWave],
  ['Protoplanetary disk','Gather grains into a pebble','bulk','Pebble','Grain',mergesPerWave],
  ['Planetesimals','Accrete rocky fragments','bulk','Planetesimal','Rock',mergesPerWave],
  ['Young Solar System','Grow a rocky protoplanet','bulk','Protoplanet','Planetesimal',mergesPerWave]
];
// Relative areal density, thermal speed and inward acceleration. Negative pull
// represents expanding ejecta. The camera and the unit of representation stay fixed.
const environments=[
  [80,112,0],[50,96,0],[35,72,0],[35,62,0],[15,54,0],[15,48,0],
  [28,65,5],[95,106,18],[100,126,14],[100,134,14],[100,140,14],
  [12,94,-28],[10,68,0],[10,54,0],[75,38,24],[95,31,30],
  [80,55,18],[65,46,11],[35,42,5],[15,38,2]
];
const stage=()=>stages[wave-3];
const unlocked=new Set();
try{
  const saved=JSON.parse(localStorage.getItem('bigBang.substances.v1')||'[]');
  if(Array.isArray(saved))for(const formula of saved)if(recipes.some(r=>r.formula===formula))unlocked.add(formula);
}catch{}
let recipe,completed,targetBody,stageStarted=0;
const marker={x:0,y:0,elapsed:1};
let pendingSeed=null, handoff=null, scaleChange=null, nextArrival=0,nextBurst=0;
const scaleSteps={
  7:'Molecules → gas parcels',
  8:'Gas parcels → particles',
  12:'Nuclei → stellar ejecta',
  13:'Gas parcels → particles',
  14:'Particles → atoms',
  17:'Molecules → dust',
  18:'Dust → pebbles',
  19:'Pebbles → planetesimals',
  20:'Planetesimals → protoplanet'
};
function sameSpecies(body,spec){
  return !body.removed && !body.atoms && body.bulk===spec.bulk &&
    body.z===spec.z && body.n===spec.n && body.e===spec.e;
}
function firstFormula(goal){
  return goal==='choice'?'CH₄':goal.split(' ')[0];
}
function deliveryOptions(){
  if(stage()?.[2]!=='bond')return [];
  const goal=stage()[4];
  return goal==='choice'?recipes:goal.split(' ').map(formula=>recipes.find(r=>r.formula===formula));
}
function countsForDelivery(){
  return !!player.product && !completed.has(player.product) &&
    deliveryOptions().some(r=>r.formula===player.product);
}
function nextDeliveryRecipe(){
  if(!countsForDelivery())return stage()?.[2]==='bond'?recipe:null;
  if(samples+1<stage()[5]){
    const remaining=r=>r.formula!==player.product && !completed.has(r.formula);
    return remaining(recipe)?recipe:deliveryOptions().find(remaining);
  }
  const next=stages[mainWave()];
  if(next[2]==='bond')return recipes.find(r=>r.formula===firstFormula(next[4]));
}
function deliveryRecipient(){
  const next=nextDeliveryRecipe();
  const seed=next ? atomOf(next.parts[0]) : stage()[2]!=='bond' ? pendingSeed||objectiveSeed() : null;
  let nearest=null,distance=Infinity;
  for(const b of bodies){
    if(b===player || b.removed || b.bulk || b.atoms || !b.z)continue;
    if(seed && !sameSpecies(b,seed))continue;
    const d=Math.hypot(b.x-player.x,b.y-player.y);
    if(d<distance){nearest=b;distance=d}
  }
  return nearest;
}
// Supply a missing successor at the edge while the molecule is in transit.
function prepareDelivery(){
  if(!deliveryRecipient())arrive(stage()[2]==='bond'?atomOf(nextDeliveryRecipe()?.parts[0] || 'H'):pendingSeed||objectiveSeed());
}
function selectRecipe(formula){
  recipe=recipes.find(r=>r.formula===formula);
  pendingSeed=atomOf(recipe.parts[0]);
  if(followsRecipe() || countsForDelivery())activateSeed();
}
function activateSeed(){
  pendingSeed=null;
  if(player.z)discover(player);
}
function objectiveSeed(){
  const [,,mode,seed,,count]=stage();
  if(mode==='scatter')return null;
  if(mode==='bond')return atomOf(recipe.parts[0]);
  const spec=stageBody(seed);
  if(mode==='capture')spec.e=spec.z-count;
  if(mode==='strip')spec.e=spec.z;
  return spec;
}
// The recipe provides guidance. A player may already hold the other reactant.
function missingPart(){
  if(player.atoms){
    const held=player.atoms.map(a=>symbols[a.z]);
    const needed=recipe.parts.slice(0,held.length+1);
    for(const symbol of held){
      const i=needed.indexOf(symbol);
      if(i<0)return null;
      needed.splice(i,1);
    }
    return needed.length===1?needed[0]:null;
  }
  const [first,second]=recipe.parts;
  if(sameSpecies(player,atomOf(first)))return second;
  if(sameSpecies(player,atomOf(second,recipe.type==='Primordial ion'?1:0)))return first;
  return null;
}
function followsRecipe(){
  return !!missingPart();
}
function nextPart(){
  if(mainWave()===11 && sameSpecies(player,atomOf('He',2)))return 'C';
  if(stage()[2]==='bond'){
    if(countsForDelivery())return 'Cloud';
    return missingPart()||recipe.parts[1];
  }
  return stage()[4];
}
function stageBody(symbol){
  const mode=stage()[2];
  if(mode==='bulk'||symbol==='Cloud')return {bulk:symbol,units:1,z:0,n:0,e:0};
  if(symbol==='e')return {z:0,n:0,e:1};
  if(mainWave()===9)return {z:1,n:1,e:0};
  const bare=['scatter','fusion','strip'].includes(mode)||(mode==='bond' && recipe.type==='Primordial ion' && symbol==='H');
  return atomOf(symbol,bare?symbols.indexOf(symbol):0);
}
// Supply the current ingredients and reserve material for the next reaction.
function supply(){
  const proton=atomOf('H',1), electron=stageBody('e'), alpha=atomOf('He',2);
  const deuteron={z:1,n:1,e:0};
  switch(mainWave()){
    case 1:case 2:return [proton,electron,proton,electron,alpha];
    case 3:case 4:return [electron,electron,proton,atomOf('He'),electron];
    case 5:return [atomOf('He'),proton,atomOf('H')];
    case 6:return [atomOf('H'),atomOf('H'),atomOf('He')];
    case 8:return [proton,deuteron,atomOf('He'),proton];
    case 9:return [deuteron,deuteron,alpha];
    case 10:case 11:return [alpha,alpha,atomOf('C',6)];
    case 13:return [electron,atomOf('O',2),electron,atomOf('C'),electron];
    case 14:case 15:case 16:
      return [...recipe.parts.map(stageBody),...['H','H','O','C','N'].map(symbol=>atomOf(symbol))];
    default:return [stageBody(stage()[4])];
  }
}
function arrive(spec){
  if(spec.bulk==='Cloud'){
    const existing=bodies.find(b=>b.bulk==='Cloud');
    if(existing)return existing;
    // Place the fixed cloud inside the smallest future arena before contraction.
    const anchor=Math.min(half,320);
    const cloud=Object.assign(particle(0,0,anchor*.32,-anchor*.18),spec);
    bodies.push(cloud);
    return cloud;
  }
  const side=Math.floor(Math.random()*4);
  const edge=half-radius(spec)-2;
  const across=(Math.random()*2-1)*edge;
  const along=side<2?edge:-edge;
  const x=side%2?across:along,y=side%2?along:across;
  // Gas crosses the arena on independent paths instead of homing on the player.
  const angle=spec.bulk==='Gas'
    ?Math.atan2(-y,-x)+(Math.random()-.5)*1.65
    :Math.atan2(player.y-y,player.x-x)+(Math.random()-.5)*.7;
  const speed=45+Math.random()*35;
  const body=Object.assign(particle(0,0,x,y,speed*Math.cos(angle),speed*Math.sin(angle)),spec);
  bodies.push(body);
  return body;
}
function replenish(){
  if(clock<nextArrival && targetBody)return;
  const population=Number(ui.population.value);
  const scarce=bodies.length<population*.55;
  nextArrival=clock+(scarce ? .12 : .32);
  const mix=supply();
  const required=pendingSeed||stageBody(nextPart());
  const desired=required.bulk==='Cloud'?1:Math.min(4,Math.ceil(population/10));
  const available=bodies.filter(b=>b!==player && sameSpecies(b,required)).length;
  // The last missing ingredient always takes priority over the population budget.
  if(!targetBody || !available){
    arrive(required);
    return;
  }
  if(stage()[2]==='bulk'){
    if(bodies.length<=population)arrive(mix[0]);
    return;
  }
  // Bound matter and irrelevant nuclei don't replenish the free ingredient pool.
  const usable=bodies.filter(b=>b!==player && mix.some(spec=>sameSpecies(b,spec))).length;
  const depleted=scarce || usable<Math.ceil(population/3);
  const limit=population+Math.min(12,Math.ceil(population/2));
  if(depleted && clock>=nextBurst && bodies.length<limit &&
      waveView()==='particles' && bodies.some(b=>!b.bulk && !b.atoms && b.z+b.n>=12)){
    // A brief influx of energetic free particles keeps dense plasma active.
    const incoming=arrive(Math.random()<.5?atomOf('H',1):{z:0,n:1,e:0});
    const scale=255/Math.hypot(incoming.vx,incoming.vy);
    incoming.vx*=scale;incoming.vy*=scale;
    incoming.hotUntil=clock+Math.min(6,half/110);
    nextBurst=clock+(scarce?1.25:2.5);
  }else if(available<desired && bodies.length<Math.min(limit,population+6)){
    arrive(required);
  }else if(bodies.length<=population || (depleted && bodies.length<limit)){
    arrive(mix[Math.floor(Math.random()*mix.length)]);
  }
}
function changeScale(){
  const previous=structuredClone(player);
  const view=waveView();
  const oldField=bodies.slice(1).map(body=>structuredClone(body));
  scaleChange={previous,view,oldField,elapsed:0};
}
function reframe(body,spec){
  // Retain the trajectory when this circle begins representing a different scale.
  const {x,y,vx,vy}=body;
  for(const key of Object.keys(body))delete body[key];
  Object.assign(body,particle(0,0,x,y,vx,vy),spec);
}
function startStage(number){
  if(scaleSteps[number]){deliveryPan=null;changeScale()}
  stageStarted=clock;wave=number+2;samples=0;completed=new Set();
  pendingSeed=null;handoff=null;nextArrival=nextBurst=clock;
  const [, ,mode,seed,goal]=stage();
  if(mode==='bulk'){
    for(const b of bodies)reframe(b,stageBody(b===player?seed:goal));
  }else if(number===8 || number===13){
    const mix=supply();
    bodies.forEach((b,i)=>reframe(b,i===0?atomOf(seed,number===13?2:0):mix[i%mix.length]));
  }
  if(mode==='bond'){
    arrive(stageBody('Cloud'));
    const compatible=goal!=='choice' && deliveryOptions().find(r=>sameSpecies(player,atomOf(r.parts[0])));
    selectRecipe(compatible?compatible.formula:firstFormula(goal));
  }else if(mode==='fusion')syncObjective();
  else if(mode!=='bulk' && mode!=='scatter'){
    const spec=objectiveSeed();
    if(!sameSpecies(player,spec))pendingSeed=spec;
    else activateSeed();
  }
  refreshTarget();
}
let deliveryPan=null;
function finishHandoff(){
  if(!handoff)return;
  const index=bodies.indexOf(handoff);
  // Absorption already removed the old player from the collision list.
  if(player.removed){
    const next=nextDeliveryRecipe();
    if(countsForDelivery()){completed.add(player.product);samples++}
    deliveryPan={x:player.x,y:player.y,start:clock};
    bodies[index]=bodies[0];
    player=handoff;bodies[0]=player;
    if(samples<stage()[5]){
      if(next)selectRecipe(next.formula);
      else {activateSeed();syncObjective()}
    }
  }else if(index>0 && sameSpecies(handoff,pendingSeed)){
    deliveryPan={x:player.x,y:player.y,start:clock};
    bodies[index]=player;
    player=handoff;bodies[0]=player;
    activateSeed();
    syncObjective();
  }
  handoff=null;
}
function ejectPlanetParticle(key){
  if(wave!==0 || player.bulk)return;
  if(player.atoms){announce('Press X to separate the molecule first');return}
  const part={'1':'z','2':'n','3':'e'}[key];
  if(!part || !player[part] || (part==='z' && player.z===1))return;
  if(part==='e')ejectElectron(player);
  else{
    player[part]--;
    if(player.e>player.z)ejectElectron(player);
    const angle=clock*4,dx=Math.cos(angle),dy=Math.sin(angle);
    const gap=radius(player)+12;
    const chip=particle(Number(part==='z'),Number(part==='n'),
      player.x+gap*dx,player.y+gap*dy,dx*180,dy*180);
    chip.grace=1.2;bodies.push(chip);
    discover(player);
  }
  player.grace=.25;
}
function releaseBond(body=player){
  if(!body.bonds?.length){
    if(body===player && body.e && body.z && !body.bulk){
      ejectElectron(body);
      announce('Electron released');
      syncObjective();
    }
    return;
  }
  const previous=body.previous;
  const atom=body.attached;
  for(const k of ['atoms','bonds','bondType','product','rule','previous','attached'])delete body[k];
  Object.assign(body,previous);
  const gap=radius(body)+radius(atom)+6;
  bodies.push(Object.assign(particle(0,0,body.x+gap,body.y,80,0),atom,{grace:.6}));
  if(body===player){
    announce('Bond broken');
    syncObjective();
  }
}
function bondParent(r,index){
  if(r.parents)return r.parents[index];
  if(r.formula==='C₂H₆' && index>=5)return 1;
  if(r.formula==='CH₃OH' && index===5)return 1;
  return 0;
}
function atomState({z,n,e,decayAt}){return {z,n,e,decayAt}}
// Artistic half-life compression. The timer follows the nucleus through bonds.
// A gameplay stability band around the representative isotope, not isotope data.
function imbalance(atom){
  if(wave===0)return 0;
  if(atom.z<3 || atom.z>=84)return 0;
  const delta=atom.z+atom.n-massNumbers[atom.z];
  return Math.sign(delta)*Math.max(0,Math.abs(delta)-Math.max(2,Math.ceil(atom.z*.07)));
}
function scheduleDecay(atom){
  if(wave===0){delete atom.decayAt;return}
  if(atom.z<84){
    const excess=Math.abs(imbalance(atom));
    if(excess)atom.decayAt=clock+4/excess;
    else delete atom.decayAt;
    return;
  }
  const seconds=18*Math.pow(.92,atom.z-84);
  atom.decayAt=clock+seconds*(.85+.3*Math.random());
}
function tickDecay(body){
  if(wave===0 || body.bulk)return;
  const parts=body.atoms||[body];
  for(const nucleus of parts){
    const excess=imbalance(nucleus);
    if(nucleus.z<84 && !excess)continue;
    if(nucleus.decayAt==null)scheduleDecay(nucleus);
    if(clock<nucleus.decayAt)continue;
    const before=symbols[nucleus.z];
    // An unstable compound dissociates. Return any transferred electrons first.
    if(body.atoms){
      if(body.bondType==='Ionic')for(const a of parts)a.e=a.z;
      for(const key of ['atoms','bonds','bondType','product','rule','previous','attached'])delete body[key];
      Object.assign(body,parts[0]);
    }
    const daughter=nucleus===parts[0]?body:nucleus;
    // Neutron-rich nuclei shed neutrons, proton-rich nuclei shed protons.
    const chip=excess?{z:Number(excess<0),n:Number(excess>0)}:{z:2,n:2};
    daughter.z-=chip.z;daughter.n-=chip.n;
    const electrons=Math.max(0,daughter.e-daughter.z);
    daughter.e-=electrons;
    scheduleDecay(daughter);
    const fragments=[...parts.slice(1),{...chip,e:electrons}];
    fragments.forEach((fragment,i)=>{
      const angle=i*2.4+clock,dx=Math.cos(angle),dy=Math.sin(angle);
      const distance=radius(body)+radius(fragment)+6;
      bodies.push(Object.assign(particle(0,0,body.x+dx*distance,body.y+dy*distance,
        body.vx+dx*145,body.vy+dy*145),fragment,{grace:1.2}));
    });
    body.grace=.35;
    if(body===player){
      discover(daughter);
      announce(excess?'Unstable nucleus shed a '+(chip.z?'proton':'neutron'):before+' decayed into '+symbols[daughter.z]+' + He');
      syncObjective();
    }
    return;
  }
}

function matchBond(host,other){
  if(other.atoms || !host.z || !other.z || host.bulk || other.bulk)return;
  const atoms=host.atoms||[host];
  // Shared prefixes stay open, e.g. CO may accept O or H.
  if(!host.atoms && host.e!==host.z)return;
  if(atoms.length>=10 && (other.z===6 || other.z===1) && other.e===other.z &&
     atoms.every(a=>(a.z===6 || a.z===1) && a.e===a.z)){
    const carbons=atoms.reduce((n,a)=>n+Number(a.z===6),Number(other.z===6));
    if(carbons>10)return longChains.get(carbons)?.find(r=>r.parts.length>=atoms.length+1);
  }
  const key=atoms.map(a=>symbols[a.z]).join(' ')+' '+symbols[other.z];
  const rule=bondIndex.get(key);
  if(rule && other.e===(rule.type==='Primordial ion'?0:other.z))return rule;
  // An existing fragment may provide the same atoms in a different order.
  if(host.atoms && other.e===other.z && atoms.every(atom=>atom.e===atom.z)){
    return compositionIndex.get(key.split(' ').sort().join(' '));
  }
}
function chemicalState(body){
  const state=atomState(body);
  if(body.atoms){
    for(const key of ['atoms','bonds','bondType','product','rule','previous','attached'])state[key]=body[key];
  }
  return state;
}
function balanceSalt(atoms){
  const metals=atoms.filter(a=>a.z===atoms[0].z);
  const transfer=['O','S','Se'].includes(symbols[atoms.at(-1).z])?2:1;
  const loss=transfer*(atoms.length-metals.length)/metals.length;
  for(const a of atoms)a.e+=a.z===atoms[0].z?-loss:transfer;
}
function bondWith(a,b){
  let rule=matchBond(a,b),root=a,leaf=b;
  if(!rule){rule=matchBond(b,a);root=b;leaf=a}
  if(!rule)return false;
  // Keep the controlled object's trajectory even when it is the incoming atom.
  const host=a===player?a:root,other=host===a?b:a;
  const previous=chemicalState(host);
  const ingredients=[...(root.atoms||[root]),leaf];
  const ordered=ingredients.every((a,i)=>symbols[a.z]===rule.parts[i]);
  const atoms=ordered?ingredients.map(atomState):rule.parts.slice(0,ingredients.length).map(symbol=>{
    const index=ingredients.findIndex(atom=>symbols[atom.z]===symbol);
    return atomState(ingredients.splice(index,1)[0]);
  });
  const product=atoms.length===rule.parts.length?rule.formula:undefined;
  // Rebalance a completed salt when a longer formula shares its prefix.
  if(root.bondType==='Ionic')for(const a of atoms)a.e=a.z;
  if(product && rule.type==='Ionic')balanceSalt(atoms);
  const bonds=atoms.slice(1).map((_,i)=>[bondParent(rule,i+1),i+1]);
  const attached=chemicalState(other);
  Object.assign(host,atoms[0],{atoms,bonds,rule,bondType:rule.type,product,previous,attached});
  other.removed=true;
  if(host===player){
    if(other.atoms)other.atoms.forEach(discover);else discover(other);
    if(product){
      unlocked.add(product);
      try{localStorage.setItem('bigBang.substances.v1',JSON.stringify([...unlocked]))}catch{}
      announce('Formed '+rule.name+' / '+product);
    }
  }
  return true;
}
// Plummer softening keeps the force finite inside a drawn body. Outside
// the core the acceleration falls off as 1/r^2. Units are tuned for play.
function gravityGain(dx,dy,softening,mu,dt){
  const r2=dx*dx+dy*dy+softening*softening;
  return dt*mu/(r2*Math.sqrt(r2));
}
function flybyParticle(body){
  return !body.bulk && !body.atoms && (freeNucleon(body) || (!body.z && !body.n && body.e===1));
}
const steeringRate=6,walkSpeed=105,dashSpeed=335;
function movementSpeed(body,dashing){
  return (dashing?dashSpeed:walkSpeed)/Math.pow(mass(body),.12);
}
function cloudPullFraction(distance){
  // The softened field peaks at softening / sqrt(2). Fade the extra pull
  // outside the visible well so distant steering stays responsive.
  const r=distance/96;
  const field=1.5*Math.sqrt(3)*r/Math.pow(1+r*r,1.5);
  const fade=Math.max(0,Math.min(1,(210-distance)/70));
  return .9*field*fade*fade*(3-2*fade);
}
function cloudGravity(body,cloud,dt){
  if(body.bulk)return;
  const dx=cloud.x-body.x,dy=cloud.y-body.y;
  let gain=gravityGain(dx,dy,96,1550000,dt);
  if(body===player){
    const distance=Math.hypot(dx,dy);
    if(!distance)return;
    // Steering damps velocity every tick. Match that rate so the inward
    // terminal speed never exceeds 90% of this body's outward dash.
    gain=movementSpeed(body,true)*cloudPullFraction(distance)*steeringRate*dt/distance;
  }
  body.vx+=dx*gain;body.vy+=dy*gain;
  if(flybyParticle(body) && dx*dx+dy*dy<240**2)body.coastUntil=clock+2;
}
function movingWell(body){
  return !body.bulk && !body.atoms && body.z+body.n>=12;
}
function flyby(light,heavy,dt){
  const dx=heavy.x-light.x,dy=heavy.y-light.y;
  const size=heavy.z+heavy.n;
  const softening=18+4*Math.sqrt(size);
  const gain=gravityGain(dx,dy,softening,19000,dt);
  const m=light.z+light.n || .1;
  // Equal and opposite impulses let the moving nucleus lose energy to the
  // passer or gain it back, depending on which side the particle passes.
  const vx=dx*gain,vy=dy*gain;
  light.vx+=vx*size;light.vy+=vy*size;
  heavy.vx-=vx*m;heavy.vy-=vy*m;
  if(dx*dx+dy*dy<(softening*4)**2)light.coastUntil=clock+2;
}
function pairForce(a,b){
  if(a.grace>0 || b.grace>0)return;
  if(a.bulk==='Cloud'||b.bulk==='Cloud')return;
  if(!a.bulk || !b.bulk){
    electrostatic(a,b,step);
    if(movingWell(a)&&flybyParticle(b))flyby(b,a,step);
    else if(movingWell(b)&&flybyParticle(a))flyby(a,b,step);
    return;
  }
  const dx=b.x-a.x,dy=b.y-a.y;
  // Diffuse gas has weaker local gravity than compact rocky bodies.
  const gas=a.bulk==='Gas'||b.bulk==='Gas';
  const pull=gas
    ? gravityGain(dx,dy,90,24000,step)*4/Math.max(4,a.units,b.units)
    : gravityGain(dx,dy,40,1100000,step);
  a.vx+=dx*pull*b.units;a.vy+=dy*pull*b.units;
  b.vx-=dx*pull*a.units;b.vy-=dy*pull*a.units;
}
function ejectElectron(body){
  if(!exchangeElectron(body,-1))return;
  const gap=wave===0?radius(body)+8:0;
  const electron=particle(0,0,body.x+gap*12/13,body.y+gap*5/13,120,50);
  electron.grace=.6;bodies.push(electron);
}
function canFuse(a,b){
  // Free play permits any neutron count, including proton-only nuclei.
  // Never mistake an electron or a molecule for a free nucleon.
  if(wave===0 && !a.atoms && !b.atoms && !a.bulk && !b.bulk &&
     a.z+a.n && b.z+b.n && (freeNucleon(a)||freeNucleon(b))){
    // Keep helium hydride and other compatible ion bonds available.
    if((a.e || b.e) && (matchBond(a,b)||matchBond(b,a)))return false;
    return a.z+b.z>0 && a.z+b.z<symbols.length;
  }
  if(a.atoms || b.atoms || a.bulk || b.bulk || a.e || b.e)return false;
  const z=a.z+b.z,n=a.n+b.n;
  if(wave===0)return z>0 && z<symbols.length;
  if(z>=1 && z<=2 && n>=1 && n<=2 && z<=n+1)return true;
  // Heavier bare nuclei can grow by capture within a broad game isotope band.
  return z>=3 && z<symbols.length && n>=z-1 && n<=Math.ceil(1.65*z) && z+n<=320;
}
// Keep target selection deterministic. Only roll the chance on actual contact.
// Thermal speed is an environment proxy, not a physical temperature.
function fusionChance(a,b,closing,thermal){
  if(!canFuse(a,b))return 0;
  if(wave===0 && (freeNucleon(a)||freeNucleon(b)))return 1;
  const z=a.z+b.z;
  if(z<=2)return 1;
  const product={z,n:a.n+b.n};
  const excess=Math.abs(imbalance(product));
  if(excess>3)return 0;
  // Neutrons have no electric charge barrier.
  if(!a.z || !b.z)return 1/(1+excess);
  const smaller=Math.min(a.z,b.z);
  const energy=closing+Math.max(0,130+(thermal-126)*14);
  const barrier=z<=4?220:z<=6?240:z<=8?305:340+12*(z-8)+3*smaller**2;
  if(energy<barrier)return 0;
  if(z<=8 && smaller<=2 && !excess)return 1;
  const penalty=1+Math.max(0,z-8)*.26+Math.max(0,smaller-2)**2*.45+excess;
  return Math.min(1,.35+(energy-barrier)/260)/penalty;
}
function tryFusion(a,b,closing){
  const thermal=environments[mainWave()-1]?.[1]??(wave===0?134:0);
  const chance=fusionChance(a,b,closing,thermal);
  return chance===1 || (chance>0 && Math.random()<chance);
}
function syncObjective(fused=false){
  if(!stage())return;
  const [,,mode,,,count]=stage();
  if(mode==='bulk')return;
  if(mode==='scatter'){pendingSeed=null;return}
  const seed=objectiveSeed();
  const nucleus=!player.atoms && player.z===seed.z && player.n===seed.n;
  if(mode==='bond'){
    if(countsForDelivery() || followsRecipe())pendingSeed=null;
    else if(!player.atoms)pendingSeed=seed;
  }else if(mode==='capture' || mode==='strip'){
    pendingSeed=nucleus?null:seed;
    samples=nucleus?Math.max(0,mode==='capture'?player.e-seed.e:seed.e-player.e):0;
  }else if(mode==='fusion'){
    const z={9:2,10:6,11:8}[mainWave()];
    const progress=!player.atoms && !player.e && player.z===player.n;
    samples=progress && player.z===z && (fused || samples===count)?count:progress && z===6 && player.z===4?1:0;
    const alternate=z===8 && sameSpecies(player,atomOf('He',2));
    pendingSeed=samples || alternate || sameSpecies(player,seed)?null:seed;

  }

}
function freeNucleon(b){
  return !b.bulk && !b.atoms && !b.e && b.z+b.n===1;
}
// Use closing speed along the contact normal, so glancing hits can still merge.
function knockOut(a,b,closing){
  const incoming=freeNucleon(a)?a:freeNucleon(b)?b:null;
  if(!incoming)return false;
  const core=incoming===a?b:a;
  const size=core.z+core.n;
  if(core.bulk || core.atoms || size<=4 || closing<(imbalance(core)?120:175))return false;
  const count=Math.min(size-4,1+Math.floor(Math.max(0,closing-175)/80)+Number(!!imbalance(core)),1+Math.floor(size/12),4);
  const axis=Math.atan2(incoming.y-core.y,incoming.x-core.x);
  for(let i=0;i<count;i++){
    // Prefer excess neutrons, then alternate so the fragment stays near balance.
    const z=core.n>core.z || core.z<=1?0:1;
    if(z && core.e>=core.z)ejectElectron(core);
    core.z-=z;core.n-=1-z;
    const angle=axis+(i%2?-1:1)*(1.2+.95*Math.floor(i/2));
    const dx=Math.cos(angle),dy=Math.sin(angle);
    const gap=radius(core)+12;
    const speed=Math.min(165,closing*.55);
    const chip=particle(z,1-z,core.x+dx*gap,core.y+dy*gap,core.vx+dx*speed,core.vy+dy*speed);
    chip.grace=.65;bodies.push(chip);
    core.vx-=dx*speed/(core.z+core.n);
    core.vy-=dy*speed/(core.z+core.n);
  }
  if(core.z<84)scheduleDecay(core);
  core.grace=.35;incoming.grace=.35;
  if(core===player)discover(core);
  if(a===player||b===player)announce('Impact released '+count+(count===1?' nucleon':' nucleons'));
  return true;
}
function stageContact(a,b,speed,closing=speed){
  if(b===player)return stageContact(b,a,speed,closing);
  if(a.grace>0 || b.grace>0 || a===handoff || b===handoff)return false;
  const controlled=a===player,mode=stage()?.[2];
  if(controlled && mode!=='scatter' && pendingSeed && !keys.has('e') && sameSpecies(b,pendingSeed)){
    handoff=b;
    return false;
  }
  if(controlled && mode==='scatter' && sameSpecies(b,stageBody(nextPart()))){
    samples=Math.min(samples+1,stage()[5]);b.grace=.35;
  }
  let merged=false,fused=false;
  if(a.bulk || b.bulk){
    const cloud=a.bulk==='Cloud'?a:b.bulk==='Cloud'?b:null;
    if(cloud){
      const carried=cloud===a?b:a;
      if(!carried.product)return false;
      if(controlled){
        handoff=deliveryRecipient();
        if(!handoff)return false;
      }
      carried.removed=true;
      return true;
    }
    if(!a.bulk || !b.bulk)return false;
    // Pressure keeps loose clumps small. The collecting core can keep growing.
    if(a.bulk==='Gas' && b.bulk==='Gas' && a.units+b.units>4)return false;
    // A clump adds its full mass but counts as a single encounter.
    if(controlled && mode==='bulk'){
      if(samples>=stage()[5])return false;
      samples++;
    }
    a.units+=b.units;b.removed=true;merged=true;
  }else if(knockOut(a,b,closing)){
    // Both bodies survive. Let the ordinary collision response separate them.
    if(controlled)syncObjective();
    return false;
  }else if(tryFusion(a,b,closing)){
    a.z+=b.z;a.n+=b.n;a.e+=b.e;scheduleDecay(a);b.removed=true;merged=fused=true;
    if(controlled)discover(a);
  }else if((!a.z && !a.n) || (!b.z && !b.n)){
    const ion=a.z?a:b,electron=ion===a?b:a;
    if(chargeOf(ion)>0 && exchangeElectron(ion,1)){
      if(electron===player){
        Object.assign(player,atomState(ion));ion.removed=true;discover(player);
      }else electron.removed=true;
      merged=true;
    }
  }else if(bondWith(a,b)){
    merged=true;
  }else if(speed>150 && a.z && b.z){
    for(const body of [a,b]){
      if(body.atoms){
        if(speed>235)releaseBond(body);
      }else if(body.e)ejectElectron(body);
    }
  }
  if(controlled)syncObjective(fused);
  return merged;
}
function validTarget(b){
  if(!b || b.removed || b===player)return false;
  if(pendingSeed)return sameSpecies(b,pendingSeed);
  if(b.grace>0 && b!==targetBody)return false;
  const mode=stage()[2];
  if(mode==='bulk')return Boolean(b.bulk);
  if(mode==='fusion')return sameSpecies(b,stageBody(nextPart())) && canFuse(player,b);
  if(countsForDelivery())return b.bulk==='Cloud';
  if(b.atoms || b.bulk)return false;
  const desired=stageBody(nextPart());
  return b.z===desired.z && b.n===desired.n && b.e===desired.e;
}
function refreshTarget(){
  if(player.product && (countsForDelivery() || bodies.some(b=>b.bulk==='Cloud')))prepareDelivery();
  if(validTarget(targetBody))return;
  let nearest=null, distance=Infinity;
  for(const body of bodies){
    if(!validTarget(body))continue;
    const d=Math.hypot(body.x-player.x,body.y-player.y);
    if(d<distance){nearest=body;distance=d}
  }
  targetBody=nearest;
  if(!targetBody){
    replenish();
    targetBody=bodies.find(validTarget);
  }
  marker.fromX=marker.x;marker.fromY=marker.y;
  marker.elapsed=0;
}
function trackTarget(){
  marker.elapsed=Math.min(1,marker.elapsed+step/.28);
  const t=marker.elapsed;
  const blend=t*t*(3-2*t);
  marker.x=marker.fromX+(targetBody.x-marker.fromX)*blend;
  marker.y=marker.fromY+(targetBody.y-marker.fromY)*blend;
}
function remainingRecipes(){
  return deliveryOptions().filter(r=>!completed.has(r.formula));
}
function changeRecipe(chosen){
  const options=remainingRecipes();
  if(options.length<2)return;
  if(player.atoms){announce('Use X to release the attached atoms first');return}
  const next=chosen||options[(options.indexOf(recipe)+1)%options.length];
  if(!options.includes(next))return;
  selectRecipe(next.formula);
  targetBody=null;refreshTarget();
}
function bodyLabel(b){
  if(b.bulk)return b.bulk;
  if(b.product)return b.product;
  if(b.atoms)return b.atoms.map(a=>symbols[a.z]).join('–');
  if(!b.z && b.n)return 'Neutron';
  if(!b.z)return 'e⁻';
  const q=chargeOf(b);
  return symbols[b.z]+'-'+(b.z+b.n)+(q?' ('+(q>0?'+':'')+q+')':'');
}
// Pick the unit of representation once per environment. Bonding only changes layout.
function waveView(){
  if(stage()?.[2]==='bulk' || wave===23)return 'bulk';
  if((wave===0 && typeof practiceRule!=='undefined' && practiceRule) || (mainWave()>=14 && mainWave()<=16))return 'atoms';
  return 'particles';
}
const nucleonSize=6;
const atomSize=10;
const electronSize=3;
function nuclearRadius(body){
  const count=body.z+body.n;
  if(count===1)return nucleonSize;
  if(count<=4)return nucleonSize*(1+1/Math.sin(Math.PI/count));
  return nucleonSize*(1+Math.sqrt(count-1));
}
function shellRadius(body,index){
  return nuclearRadius(body)+7+index*7;
}
function unitRadius(atom,view){
  if(!atom.z && !atom.n)return electronSize;
  if(view==='atoms')return atomSize;
  return atom.e?shellRadius(atom,shells(atom).length-1)+electronSize:nuclearRadius(atom);
}
// Fold long backbones into rows so the molecule remains inside the arena.
// A bond list is immutable. Adding or undoing a bond swaps the whole list.
const chainLayouts=new WeakMap();
function chainLayout(body,view,carbons){
  const cached=chainLayouts.get(body.bonds);
  if(cached?.view===view)return cached;
  const locations=[];
  const size=Math.max(...body.atoms.map(a=>unitRadius(a,view)));
  const pitch=2*size+5;
  const width=12;
  const slots=new Map();
  for(let i=0;i<body.atoms.length;i++){
    if(i<carbons){
      const row=Math.floor(i/width),col=i%width;
      locations.push([(row%2?width-1-col:col)*pitch,row*4*pitch]);
    }else{
      const parent=body.bonds[i-1][0],slot=slots.get(parent)||0;
      slots.set(parent,slot+1);
      const [x,y]=locations[parent];
      locations.push([x+(slot===2?(parent===0||Math.floor(parent/width)%2?-pitch:pitch):0),y+(slot===0?-pitch:slot===1?pitch:0)]);
    }
  }
  const xs=locations.map(p=>p[0]),ys=locations.map(p=>p[1]);
  const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
  let extent=0;
  for(const point of locations){
    point[0]-=cx;point[1]-=cy;
    extent=Math.max(extent,Math.hypot(...point)+size);
  }
  const scale=Math.min(1,180/extent);
  const result={view,locations,scale,extent:extent*scale};
  chainLayouts.set(body.bonds,result);
  return result;
}
function structureLayout(body,view){
  const carbons=body.rule?.parents?body.rule.parts.indexOf('H'):0;
  if(carbons>10)return chainLayout(body,view,carbons);
  const locations=[[0,0]];
  let extent=unitRadius(body.atoms[0],view);
  for(const [parent,index] of body.bonds){
    const siblings=body.bonds.filter(edge=>edge[0]===parent);
    const order=siblings.findIndex(edge=>edge[1]===index);
    let angle=order*2*Math.PI/siblings.length;
    if(body.rule?.parents){
      const carbons=body.rule.parts.indexOf('H');
      if(index<carbons)angle=0;
      else{
        const hydrogens=siblings.filter(edge=>edge[1]>=carbons);
        const slot=hydrogens.findIndex(edge=>edge[1]===index);
        angle=slot===2?(parent===0?Math.PI:0):slot===0?-Math.PI/2:Math.PI/2;
      }
    }else if(parent===1)angle=(order-.5)*1.45;
    if(body.product==='H₂O' || body.product==='H₂S')angle=.65+order*1.83;
    const [x,y]=locations[parent];
    const size=unitRadius(body.atoms[index],view);
    const distance=unitRadius(body.atoms[parent],view)+size+5;
    const point=[x+distance*Math.cos(angle),y+distance*Math.sin(angle)];
    locations.push(point);
    extent=Math.max(extent,Math.hypot(...point)+size);
  }
  return {locations,extent};
}
function paintMatter(g,b,t,view=waveView()){
  function circle(x,y,r,color){
    g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
  }
  if(b.bulk){
    if(b.bulk==='Cloud'){
      cosmicFields.gas(g,radius(b),t);
      return;
    }
    circle(0,0,radius(b),'#c39e7f');
    for(let i=0;i<b.units;i++)circle(Math.cos(i*2.4)*radius(b)*.6,Math.sin(i*2.4)*radius(b)*.6,2,'#705a52');
    return;
  }
  if(b.atoms){
    const {locations,scale}=structureLayout(b,view);
    g.save();
    if(scale)g.scale(scale,scale);
    for(const [parent,index] of b.bonds){
      const [x,y]=locations[parent],point=locations[index];
      g.strokeStyle='#ddd';g.beginPath();g.moveTo(x,y);g.lineTo(...point);g.stroke();
      if(view==='atoms' && b.bondType==='Covalent')circle((x+point[0])/2,(y+point[1])/2,2,'#71bbff');
    }
    b.atoms.forEach((atom,i)=>{
      g.save();g.translate(...locations[i]);paintMatter(g,atom,t,view);g.restore();
    });
    g.restore();
    return;
  }
  if(!b.z && !b.n){circle(0,0,electronSize,'#71bbff');return}
  if(view==='atoms'){
    circle(0,0,atomSize,'#536176');
    g.fillStyle='white';g.font='10px system-ui';g.textAlign='center';g.fillText(symbols[b.z],0,3);
    return;
  }
  const total=b.z+b.n;
  for(let i=0;i<total;i++){
    const angle=total<=4?i*2*Math.PI/total:i*2.4;
    const offset=total<=4?nuclearRadius(b)-nucleonSize:nucleonSize*Math.sqrt(i);
    circle(offset*Math.cos(angle),offset*Math.sin(angle),nucleonSize,i<b.z?'#fa7668':'#b6c4d4');
  }
  shells(b).forEach((count,i)=>{
    const r=shellRadius(b,i);
    g.strokeStyle='#ffffff40';g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.stroke();
    for(let j=0;j<count;j++){
      const angle=t*(1+i*.2)+j*2*Math.PI/count;
      circle(r*Math.cos(angle),r*Math.sin(angle),electronSize,'#71bbff');
    }
  });
}
