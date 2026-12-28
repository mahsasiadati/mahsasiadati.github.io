{
const $=i=>document.getElementById(i);
// Retina demo: noisy, shifted copies of one vessel map, optionally re-aligned by cross-correlation
let s=11;const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const gauss=()=>Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(6.2832*rnd());
const W=240,M=10,B=W+2*M,K=24,R=8;
const oc=document.createElement('canvas');oc.width=oc.height=B;
const g=oc.getContext('2d',{willReadFrequently:true});
g.fillStyle='#000';g.fillRect(0,0,B,B);g.strokeStyle='#fff';g.lineCap='round';
const c0=B/2,FAZ=26;
const branch=(x,y,a,w,len)=>{
  for(let i=0;i<len;i++){
    const dx=c0-x,dy=c0-y,d=Math.hypot(dx,dy);
    if(d<FAZ||x<-20||y<-20||x>B+20||y>B+20)return;
    a+=(rnd()-.5)*.5;
    const nx=x+Math.cos(a)*4,ny=y+Math.sin(a)*4;
    g.lineWidth=w;g.globalAlpha=Math.min(1,.45+w*.14);
    g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();x=nx;y=ny;
    if(w>.9&&rnd()<.2)branch(x,y,a+(rnd()<.5?-1:1)*(.5+rnd()*.7),w*.62,len*.7);
  }
};
for(let i=0;i<11;i++){const a=i/11*6.283+rnd()*.3;branch(c0+Math.cos(a)*165,c0+Math.sin(a)*165,a+Math.PI+(rnd()-.5)*.6,2.4+rnd()*2.2,46)}
for(let i=0;i<150;i++){const a=rnd()*6.283,r=FAZ+6+rnd()*120;branch(c0+Math.cos(a)*r,c0+Math.sin(a)*r,rnd()*6.283,1,9)}
const px=g.getImageData(0,0,B,B).data,base=new Float32Array(B*B);
for(let i=0;i<B*B;i++)base[i]=px[i*4]/255;
const fr=[],tr=[],est=[];
for(let k=0;k<K;k++){
  const dx=k?Math.round((rnd()*2-1)*R):0,dy=k?Math.round((rnd()*2-1)*R):0,f=new Float32Array(W*W);
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const v=base[(y+M+dy)*B+x+M+dx];f[y*W+x]=.12+v*.75*(1+.35*gauss())+.33*gauss()}
  fr.push(f);tr.push([dx,dy]);
}
const blur=f=>{const o=new Float32Array(W*W);for(let y=1;y<W-1;y++)for(let x=1;x<W-1;x++){let t=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)t+=f[(y+j)*W+x+i];o[y*W+x]=t/9-.25}return o};
const ref=blur(fr[0]);
for(let k=0;k<K;k++){
  if(!k){est.push([0,0]);continue}
  const f=blur(fr[k]);let best=-1e9,bx=0,by=0;
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){let t=0;
    for(let y=12;y<W-12;y+=3)for(let x=12;x<W-12;x+=3)t+=ref[y*W+x]*f[(y+j)*W+x+i];
    if(t>best){best=t;bx=i;by=j}}
  est.push([bx,by]);
}
const cv=$('scan').getContext('2d'),im=cv.createImageData(W,W);
const stops=[[27,6,16],[122,28,48],[238,92,62],[255,240,222]];
const drawScan=()=>{
  const n=+$('frames').value,al=$('align').checked,a=new Float32Array(W*W);
  for(let k=0;k<n;k++){const f=fr[k],[ex,ey]=al?est[k]:[0,0];
    for(let y=0;y<W;y++){const yy=Math.max(0,Math.min(W-1,y+ey));for(let x=0;x<W;x++)a[y*W+x]+=f[yy*W+Math.max(0,Math.min(W-1,x+ex))]}}
  let vs=0,vn=0,bs=0,b2=0,bn=0;
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){
    const i=y*W+x,v=a[i]/n,b=base[(y+M)*B+x+M];
    if(b>.5){vs+=v;vn++}else if(b<.05){bs+=v;b2+=v*v;bn++}
    const t=Math.max(0,Math.min(.999,(v-.08)/.72))*3,q=t|0,u=t-q;
    for(let c=0;c<3;c++)im.data[i*4+c]=stops[q][c]+(stops[q+1][c]-stops[q][c])*u;
    im.data[i*4+3]=255;
  }
  cv.putImageData(im,0,0);
  const bm=bs/bn;$('cnr').textContent=((vs/vn-bm)/Math.sqrt(b2/bn-bm*bm)).toFixed(1);$('fout').textContent=n;
};
$('frames').addEventListener('input',drawScan);$('align').addEventListener('change',drawScan);drawScan();
// Market model
const pct=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(1)+'%';
const usd=m=>'$'+(m>=1000?(m/1000).toFixed(2)+'B':m.toFixed(0)+'M');
const model=()=>{
  const [p,sh,asp,gv,gp]=[1,2,3,4,5].map(i=>+$('m'+i).value);
  $('o1').textContent=(p*1000).toLocaleString('en-CA');$('o2').textContent=sh+'%';$('o3').textContent='$'+asp.toLocaleString('en-CA');$('o4').textContent=pct(gv);$('o5').textContent=pct(gp);
  const r=(1+gv/100)*(1+gp/100),v=[0,1,2,3,4,5].map(i=>p*1000*sh/100*asp/1e6*r**i),mx=Math.max(...v);
  $('mtext').textContent=`${usd(v[0])} today, ${usd(v[5])} in five years (${pct((r-1)*100)} a year)`;
  $('bars').innerHTML=v.map((x,i)=>`<div><span>${i?'Yr '+i:'Now'}</span><i style="width:${x/mx*100}%"></i><b>${usd(x)}</b></div>`).join('');
};
for(let i=1;i<6;i++)$('m'+i).addEventListener('input',model);model();
}
