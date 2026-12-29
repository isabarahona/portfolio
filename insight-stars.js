(() => {
  'use strict';
  const base=[[47,0],[58,34],[82,13],[72,43],[100,51],[70,59],[86,87],[56,72],[46,100],[38,69],[9,85],[27,57],[0,46],[31,37],[19,10],[42,31]].map(([x,y])=>[x-50,y-50]);
  const theta=-9*Math.PI/180;
  const outline=base.map(([x,y])=>[x*Math.cos(theta)-y*Math.sin(theta),x*Math.sin(theta)+y*Math.cos(theta)]);
  const n=outline.length;
  const ring=(radius,scale,z,inner=false)=>outline.map(([x,y])=>{if(inner){const m=Math.hypot(x,y);return [x/m*radius,y/m*radius,z]}return[x*scale,y*scale,z]});
  const outerMidF=ring(0,1,3.8),outerMidB=ring(0,1,-3.8),outerF=ring(0,.955,6.1),outerB=ring(0,.955,-6.1);
  const holeMidF=ring(11.5,0,3.8,true),holeMidB=ring(11.5,0,-3.8,true),holeF=ring(13.1,0,6.1,true),holeB=ring(13.1,0,-6.1,true);
  const surfaces=[];
  function strip(a,b,mat,flip=false){for(let i=0;i<n;i++){let j=(i+1)%n;let v=[a[i],a[j],b[j],b[i]];if(flip)v.reverse();surfaces.push({v,mat})}}
  strip(outerF,holeF,0);strip(outerB,holeB,0,true);
  strip(outerMidF,outerF,1);strip(outerMidB,outerB,1,true);
  strip(outerMidB,outerMidF,2);strip(holeF,holeMidF,1);strip(holeB,holeMidB,1,true);strip(holeMidF,holeMidB,2);
  const norm=(a,b,c)=>{const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);const w=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const q=Math.hypot(...w)||1;return w.map(x=>x/q)};
  const canvases=[...document.querySelectorAll('.insight-orbit canvas')].map((c,i)=>({c,ctx:c.getContext('2d'),i,turn:[10.5,13.7,17][i],phase:[.6,2.1,4.0][i],width:0}));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function render(star,t){
    const {c,ctx,i,turn,phase}=star;if(!ctx||!c.getBoundingClientRect().width)return;
    const rect=c.getBoundingClientRect(),size=Math.round(rect.width*Math.min(devicePixelRatio||1,2.5));if(!size)return;
    if(c.width!==size||c.height!==size){c.width=size;c.height=size}
    const time=reduce.matches?0:t/1000;
    const ay=phase+time*Math.PI*2/turn,ax=.28+.38*Math.sin(time*.49+phase),az=.12*Math.sin(time*.35+phase);
    const cy=Math.cos(ay),sy=Math.sin(ay),cx=Math.cos(ax),sx=Math.sin(ax),cz=Math.cos(az),sz=Math.sin(az);
    const rot=([x,y,z])=>{let a=x*cy+z*sy,b=y,d=-x*sy+z*cy;let f=b*cx-d*sx,g=b*sx+d*cx;return[a*cz-f*sz,a*sz+f*cz,g]};
    const scale=size/124,center=size/2;const project=([x,y,z])=>{const p=220/(220-z);return[center+x*scale*p,center+y*scale*p]};
    ctx.clearRect(0,0,size,size);
    const faces=surfaces.map(({v,mat})=>{const v2=v.map(rot),z=v2.reduce((s,p)=>s+p[2],0)/4;return{v:v2,z,mat,n:norm(...v2)}}).sort((a,b)=>a.z-b.z);
    const light=[-.38,-.55,.74];
    for(const f of faces){
      // Polished graphite, with a bright bevel and real visible thickness.
      const dot=Math.abs(f.n[0]*light[0]+f.n[1]*light[1]+f.n[2]*light[2]);
      const glint=Math.pow(dot,5),base=f.mat===1?52:f.mat===2?21:23;
      const brightness=Math.round(Math.min(218,base+dot*(f.mat===1?110:52)+glint*(f.mat===1?45:62)));
      ctx.beginPath();f.v.map(project).forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
      const color='rgb('+brightness+','+brightness+','+Math.min(255,brightness+3)+')';
      ctx.fillStyle=color;ctx.strokeStyle=color;ctx.lineWidth=.55;ctx.fill();ctx.stroke();
    }
  }
  let raf=0;
  function loop(t){canvases.forEach(s=>render(s,t));raf=reduce.matches||document.hidden?0:requestAnimationFrame(loop)}
  function restart(){if(raf)cancelAnimationFrame(raf);raf=0;loop(performance.now())}
  reduce.addEventListener?.('change',restart);document.addEventListener('visibilitychange',restart);
  window.addEventListener('resize',()=>{if(reduce.matches)restart()},{passive:true});
  restart();
})();
