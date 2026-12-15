// Procedural scenery uses a separate clock and never changes collision bodies.
const cosmicSky = (() => {
  const colors = ['#392326','#302537','#202a38','#0c1321','#121d32','#1c2037','#2c2233','#362132','#302a34','#20283a'];
  const ages = ['First minutes','Before neutral atoms','About 380,000 years','Before the first stars','First few hundred million years','Early galaxy formation','Successive stellar generations','Enrichment of interstellar gas','About 4.6 billion years ago','Birth of the Solar System'];
  const points = Array.from({length:160}, (_,i)=>({
    x:(i*.61803398875)%1,y:(i*.41421356237+i*i*.0137)%1,
    angle:i*2.39996,r:Math.sqrt((i+.5)/160)
  }));
  function dot(g,x,y,r,color){
    g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  }
  function disk(g,x,y,size,t){
    for(const p of points){
      const a=p.angle+t*.08+p.r*4;
      dot(g,x+Math.cos(a)*size*p.r,y+Math.sin(a)*size*p.r*.32,1.3,'#ad8b76');
    }
  }
  function system(g,x,y,size,t){
    dot(g,x,y,size*.045,'#ffd594');
    for(let i=1;i<=8;i++){
      const orbit=size*(.08+i*.108), a=i*2.4+t*.25/Math.sqrt(i);
      g.strokeStyle='#5d606c';g.beginPath();g.ellipse(x,y,orbit,orbit*.43,0,0,Math.PI*2);g.stroke();
      dot(g,x+orbit*Math.cos(a),y+orbit*.43*Math.sin(a),Math.max(2,size*(i===5?.022:.012)),i===3?'#80b9d5':'#c8afa0');
    }
  }
  function layer(g,w,h,i,t,scenery){
    g.fillStyle=colors[i];g.fillRect(0,0,w,h);
    const size=Math.min(w,h);
    if(i<=2 || i===7){
      const glow=g.createRadialGradient(w*.63,h*.44,0,w*.63,h*.44,size*.68);
      glow.addColorStop(0,i===7?'#734452':'#604045');glow.addColorStop(1,colors[i]);
      g.fillStyle=glow;g.fillRect(0,0,w,h);
    }
    if(i>=4){
      for(const p of points.slice(0,i===4?24:100))dot(g,p.x*w,p.y*h,.6+p.r,'#8994a9');
      if(!scenery)return;
      if(i===5 || i===6 || i===8)disk(g,w*.65,h*.47,size*.34,t);
      if(i===6)dot(g,w*.65,h*.47,size*.022,'#c19177');
      if(i===9)system(g,w*.62,h*.42,size*.33,t);
    }
  }
  function background(g,w,h,phase,t,scenery=true){
    const i=Math.floor(phase),mix=phase-i;
    layer(g,w,h,i,t,scenery);
    if(mix>0){g.save();g.globalAlpha=mix;layer(g,w,h,i+1,t,scenery);g.restore()}
  }
  return {ages,background,disk,system};
})();
// Generate the cloud once. Both the arena rim and the fixed wells use the same
// wisps, with a separate pale layer for the gas players can touch.
const cosmicFields=(()=>{
  const tau=2*Math.PI;
  const textures=new Map();
  function mist(pale=false){
    if(textures.has(pale))return textures.get(pale);
    const tile=document.createElement('canvas');
    const side=pale?128:320;
    tile.width=tile.height=side;
    const g=tile.getContext('2d');
    const pixels=g.createImageData(side,side);
    const data=pixels.data;
    let seed=7919;
    const values=Float32Array.from({length:65536},()=>{
      seed=(1664525*seed+1013904223)>>>0;
      return seed/4294967296;
    });
    const smooth=t=>t*t*(3-2*t);
    function noise(x,y){
      const i=Math.floor(x),j=Math.floor(y);
      const u=smooth(x-i),v=smooth(y-j),k=i+j*256;
      const a=values[k&65535]*(1-u)+values[(k+1)&65535]*u;
      const b=values[(k+256)&65535]*(1-u)+values[(k+257)&65535]*u;
      return a+(b-a)*v;
    }
    for(let j=0;j<side;j++)for(let i=0;i<side;i++){
      const x=2*i/side-1,y=2*j/side-1,r=Math.hypot(x,y);
      if(r>=1)continue;
      const u=3*x+noise(x*3,y*3)+y*(1-r)*2;
      const v=3*y+noise(y*3,x*3+7)-x*(1-r)*2;
      let n=0;
      for(let f=1;f<=32;f*=2)n+=noise(f*u,f*v)*.48/f;
      const fade=smooth(Math.min(1,(1-r)*2.2));
      const light=Math.max(0,Math.min(1,(n-.25)*1.8));
      const p=4*(i+side*j);
      data[p]=pale?150+105*light:16+113*light;
      data[p+1]=pale?155+96*light:5+54*light;
      data[p+2]=pale?212+43*light:39+160*light;
      data[p+3]=255*fade*(pale ? .54+.46*light : .18+.7*light);
    }
    g.putImageData(pixels,0,0);textures.set(pale,tile);
    return tile;
  }
  function layer(g,image,x,y,w,h,angle,opacity){
    g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha*=opacity;
    g.drawImage(image,-w,-h,2*w,2*h);g.restore();
  }
  function gas(g,r,t){
    const image=mist(true);
    const breath=1+.045*Math.sin(t*2);
    layer(g,image,0,0,r*1.7*breath,r*1.32,t*.07,.68);
    for(let i=0;i<9;i++){
      const a=i*tau/9+t*.085;
      const lobe=r*(.57+.17*Math.sin(4*i+t*.48));
      layer(g,image,lobe*Math.cos(a),lobe*Math.sin(a),r*.76,r*.65,2.4*i-t*.12,.72);
    }
  }
  function pulse(g,x,y,inner,reach,t,strength){
    g.save();g.strokeStyle='#fff';
    const opacity=g.globalAlpha;
    for(let i=0;i<2;i++){
      const phase=(t*.32+i*.5)%1;
      g.globalAlpha=opacity*strength*Math.sin(Math.PI*phase)**2;
      g.lineWidth=1.4-.6*phase;
      g.beginPath();g.arc(x,y,inner+phase*reach,0,tau);g.stroke();
    }
    g.restore();
  }
  function well(g,cloud,t){
    const {x,y}=cloud;
    const image=mist();
    layer(g,image,x,y,208,160,-.47+t*.014,.95);
    layer(g,image,x,y,164,145,1.5-t*.032,.87);
    layer(g,image,x,y,133,69,t*.055,.78);
    pulse(g,x,y,radius(cloud),164,t,.64);
  }
  function rim(g,extent,t){
    const image=mist();
    const count=Math.ceil(2*extent/175);
    const spacing=2*extent/count;
    g.save();
    for(let edge=0;edge<4;edge++){
      for(let i=0;i<count;i++){
        const x=-extent+(i+.5)*spacing;
        const phase=i*2.4+edge*1.3+t*.65;
        layer(g,image,x,-extent-5,spacing*1.15,45+10*Math.sin(phase),
          .09*Math.cos(phase),.66);
      }
      g.rotate(Math.PI/2);
    }
    g.strokeStyle='rgba(190,149,255,'+(.55+.14*Math.sin(t*1.5))+')';
    g.lineWidth=1.5;g.strokeRect(-extent,-extent,extent*2,extent*2);
    g.restore();
  }
  function gravity(g,field,t){
    for(const b of field){
      if(b.bulk==='Cloud')well(g,b,t);
      else if(movingWell(b)){
        const r=radius(b);
        pulse(g,b.x,b.y,r,3*r,t,.3);
      }else if(b.bulk){
        const r=radius(b);
        pulse(g,b.x,b.y,r,r*1.7,t,b.units>1 ? .45 : .23);
      }
    }
  }
  return {gas,rim,gravity,pulse};
})();
