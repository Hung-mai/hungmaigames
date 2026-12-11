// Chạy trong trình duyệt trên gamestats.appbrain.com: đo màu ảnh bìa (thumbnail 480px) của từng game.
window.__col={done:0,res:{}};
const L=window.__all.filter(g=>g.img);
function rgb2hsv(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;if(h<0)h+=360;}return [h,mx?d/mx:0,mx];}
async function analyze(g){
  return new Promise(res=>{const im=new Image(); im.onload=()=>{ try{
    const W=64,H=36; const c=document.createElement('canvas'); c.width=W;c.height=H; const x=c.getContext('2d'); x.drawImage(im,0,0,W,H);
    const px=x.getImageData(0,0,W,H).data; let sS=0,sV=0,n=0; const hue=new Array(12).fill(0); const q={}; let cf_rg=[],cf_yb=[];
    for(let i=0;i<px.length;i+=4){const r=px[i],gg=px[i+1],b=px[i+2]; const [h,s,v]=rgb2hsv(r,gg,b); sS+=s;sV+=v;n++; if(s>0.25&&v>0.2) hue[Math.floor(h/30)%12]++; const k=(r>>5)+','+(gg>>5)+','+(b>>5); q[k]=(q[k]||0)+1; cf_rg.push(r-gg); cf_yb.push(0.5*(r+gg)-b);}
    const sd=a=>{const m=a.reduce((s,v)=>s+v,0)/a.length; return Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/a.length);}; const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
    const colorful=Math.sqrt(sd(cf_rg)**2+sd(cf_yb)**2)+0.3*Math.sqrt(mean(cf_rg)**2+mean(cf_yb)**2);
    const pal=Object.entries(q).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>{const [r,gg,b]=k.split(',').map(t=>t*32+16); return '#'+[r,gg,b].map(t=>t.toString(16).padStart(2,'0')).join('')+':'+Math.round(v/n*100);});
    res({sat:+(sS/n).toFixed(3), val:+(sV/n).toFixed(3), colorful:Math.round(colorful), hue, pal});
  }catch(e){res({err:String(e)})} }; im.onerror=()=>res({err:'load'}); im.src=g.img; });
}
(async()=>{ let i=0; const conc=8; async function w(){ while(i<L.length){ const g=L[i++]; window.__col.res[g.slug]=await analyze(g); window.__col.done++; } } await Promise.all(Array.from({length:conc},w)); window.__col.finished=true; })();
