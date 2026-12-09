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
  function layer(g,w,h,i,t){
    g.fillStyle=colors[i];g.fillRect(0,0,w,h);
    const size=Math.min(w,h);
    if(i<=2 || i===7){
      const glow=g.createRadialGradient(w*.63,h*.44,0,w*.63,h*.44,size*.68);
      glow.addColorStop(0,i===7?'#734452':'#604045');glow.addColorStop(1,colors[i]);
      g.fillStyle=glow;g.fillRect(0,0,w,h);
    }
    if(i>=4){
      for(const p of points.slice(0,i===4?24:100))dot(g,p.x*w,p.y*h,.6+p.r,'#8994a9');
      if(i===5 || i===6 || i===8)disk(g,w*.65,h*.47,size*.34,t);
      if(i===6)dot(g,w*.65,h*.47,size*.022,'#c19177');
      if(i===9)system(g,w*.62,h*.42,size*.33,t);
    }
  }
  function background(g,w,h,phase,t){
    const i=Math.floor(phase),mix=phase-i;
    layer(g,w,h,i,t);
    if(mix>0){g.save();g.globalAlpha=mix;layer(g,w,h,i+1,t);g.restore()}
  }
  function quarks(g,w,h,t){
    const separation=Math.min(1,Math.max(0,(t-5)/18));
    const extent=Math.min(w,h)*(.12+.34*Math.min(t/16,1));
    for(let i=0;i<105;i++){
      const p=points[Math.floor(i/3)],k=i%3;
      const wobble=(1-separation)*extent*.15+3;
      dot(g,w/2+Math.cos(p.angle)*extent*p.r+Math.cos(t+k*2.1)*wobble,
        h/2+Math.sin(p.angle)*extent*p.r+Math.sin(t+k*2.1)*wobble,3,['#f69b85','#c8bedf','#88b6ca'][k]);
    }
  }
  return {ages,background,quarks,disk,system};
})();
