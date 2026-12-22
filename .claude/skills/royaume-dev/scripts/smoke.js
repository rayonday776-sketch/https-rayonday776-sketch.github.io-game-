// Test de fumée : nouvelle partie, fondation, quelques bâtiments, 3 jours simulés, capture.
// Usage : node smoke.js /chemin/absolu/index.html /dossier/de/sortie
const {chromium}=require('playwright');
(async()=>{const [,,html,out]=process.argv;const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').slice(0,300)));
await p.goto('file://'+html);await p.waitForTimeout(1200);
console.log(JSON.stringify(await p.evaluate(()=>{const R=window.__R;R.newGame(31,'tempere','classique','europe');const G=R.G,N=R.N;
  let spot=null;for(let y=40;y<N-40&&!spot;y+=2)for(let x=40;x<N-40&&!spot;x+=2){let ok=true;for(let j=y-3;j<y+8&&ok;j++)for(let i=x-4;i<x+10;i++){const t=j*N+i;if(G.ter[t]===1||G.hgt[t]||G.rock[t])ok=false}if(ok)spot=[x,y]}
  R.found(...spot);const c=G.buildings[0];Object.assign(c.stock,{wood:300,planks:200,stone:100,bread:200});G.gold=500;G.opt=Object.assign(G.opt||{},{events:0});
  const put=(t,r0,r1)=>{for(let r=r0;r<r1;r++)for(let k=0;k<48;k++){const a=k/48*6.28,x=Math.round(c.x+Math.cos(a)*r),y=Math.round(c.y+Math.sin(a)*r);if(R.canPlace(t,x,y,0))return R.place(t,x,y,0,1)}return null};
  for(let i=0;i<4;i++)put('house',4,12);put('woodcutter',6,16);put('gatherer',6,16);
  for(let i=0;i<12;i++)R.spawnVillager(c.x+1.5,c.y+3.5);R.assignJobs();
  for(let k=0;k<4500;k++)R.simStep(.1);
  return{day:G.day,pop:G.villagers.length,bld:G.buildings.length}})));
await p.screenshot({path:out+'/smoke.png'});
console.log('ERRS',JSON.stringify(errs.concat(await p.evaluate(()=>window.__R.ERRS||[]))));await b.close()})();
