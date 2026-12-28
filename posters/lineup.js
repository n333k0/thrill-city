// The lineup studio: ten designs, one or two days, post or Story. design() lists what goes where, paint() draws it on a canvas.
export const names=['Lift Hill','Contact Sheet','Heat Wave','Joyride','Midway','Free Fall','Blue Loop','Ghost Horse','Red Valley','Night Flowers'],themes=['#ff6338','#ff3833','#fe8ac6','#ffd521','#ff5720','#efff5a','#7ff0ff','#ffffff','#ffb27a','#f0ff5a']
export const initial={city:'Los Angeles',date:'May 1, 2027',venue:'Venue TBA',stages:['High Dive','Sky Ride','Wild Cat'],sets:[
[['Night Service','Rae Vale','Lucid Motel','Jet Capri','Ari Lane'],['Sola Raye','Zero Hours','Salt Choir','June Fox','Fleur 86'],['Luna Vista','Soft Crash','Lou Wax','Noon Drive','Ivy Ray']],
[['Open Circuit','Leo Serra','Free Swim','Dual Love','Sol Cruz'],['Mira Motion','Lila Deep','Jack North','Zen Club','Onda Bay'],['High Fever','Pacific FM','Two Eight','Mae Rui','Lev Orion']]]}
function feed(id,days,story,data=initial){
const w=1080,h=story?1920:1350,extra=h-1350,items=[],dark='#101012',milk='#fff5d9',cobalt='#11279a',sun='#ffdc24',primary=id===0||id===2||id>4?milk:themes[id] /* words over a picture are always white */
function pic(k,x,y,w,h){items.push(['i',k,x,y,w,h])}
function rect(x,y,w,h,col,r=0,alpha=1){items.push(['b',x,y,w,h,col,r,alpha])}
function tx(s,x,y,w,h,font,col,align='center',sp=-.03,style='caps',label=''){items.push(['t',style==='caps'?s.toUpperCase():s,x,y,w,h,font,col,align,sp,label||s])}
const mono=(s,x,y,w,h,col,a='center')=>tx(s,x,y,w,h,'M',col,a,.015)
function badge(x,y,w,h,col,s,ink){rect(x,y,w,h,col,h/2);mono(s,x+10,y+h*.26,w-20,h*.48,ink)}
function logo(x,y,s){pic('mark',x-s/2,y,s,s)}
function num(i){return '0'+(i+1)}
function warn(y,col){mono('SAMPLE LINEUP   /   INTERNAL PREVIEW',118,y,844,12.5,col)}
let {city,date,venue,stages,sets}=data
const row=(s,d)=>sets[d][s],support=(s,d)=>row(s,d).slice(1).filter(k=>k).join('   ·   '),hd=(s,d)=>row(s,d)[0]
function billing(s,d,x,y,W,H,col,body=col,st='A',left='center'){
tx(hd(s,d),x,y,W,H,st,col,left,-.025,'caps','Headliner '+num(s)+' / '+num(d))
let v=row(s,d).slice(1);if(days===2){tx(v.slice(0,2).filter(Boolean).join('  ·  '),x,y+H+14,W,21,'B',body,left,-.04);tx(v.slice(2).filter(Boolean).join('  ·  '),x,y+H+44,W,21,'B',body,left,-.04)}else tx(support(s,d),x,y+H+17,W,24,'B',body,left,-.04)}
if(id===0){
pic('arc',0,0,w,h)
items.push(['g',0,0,w,h,'#070911',.09,.49])
let t=story?98:0
mono('Full lineup',45,52+t,326,21,milk,'left');mono(date,692,52+t,343,21,milk,'right')
logo(540,t+16,story?394:315)
const y=t+(story?442:353)
if(days===2){badge(109,y,174,37,primary,'Day 01',dark);badge(797,y,174,37,primary,'Day 02',dark);rect(539,y+64,2,story?863:643,milk,0,.6)}
else tx('After dark',120,y+2,840,38,'A',milk,'center',.01,'caps')
for(let s=0;s<3;s++){
let oy=y+65+s*(story?300:220),dx=[-97,98,-90][s],maxH=story?142:102
if(days===1){
let x=540+dx;badge(x-138,oy,276,34,primary,num(s)+' / '+stages[s],dark)
let L=hd(s,0);tx(L,x-405,oy+47,810,maxH,'A',milk,'center',-.026)
tx(support(s,0),x-393,oy+maxH+66,786,24,'B',milk,'center',-.044)
}else{
badge(397,oy,286,34,primary,num(s)+' / '+stages[s],dark)
for(let d=0;d<2;d++)billing(s,d,55+d*506,oy+51,464,story?114:78,milk,milk,'A')
}}
let foot=h-(story?249:170);rect(45,foot,990,2,milk);tx(city,44,foot+18,660,52,'U',milk,'left',-.055);mono(venue,710,foot+34,324,21,milk,'right');warn(foot+100,milk)
}
if(id===1){
rect(0,0,w,h,'#121010');pic('blackpaper',0,0,w,h)
let t=story?110:0,red='#ff3727',ink='#140e0c'
logo(540,4+t,story?304:262)
tx(city,38,t+65,293,49,'A',red,'left');mono(date,39,t+135,290,18,milk,'left')
tx('Lineup',770,t+65,270,49,'A',red,'right');mono(venue,752,t+135,286,18,milk,'right')
let top=t+(story?349:287),dh=story?371:297
for(let s=0;s<3;s++){
let y=top+s*dh,step=days===1?[74,211,128][s]:[43,104,39][s],bh=story?118:94,ah=story?65:58
let stop=step+302
rect(step,y,288,35,milk);mono(num(s)+'  /  '+stages[s],step+8,y+9,272,16,ink)
rect(stop,y+16,1003-stop,2,red)
if(days===1){
let n=hd(s,0)
pic(['blue','cups','red'][s],step,y+35,bh,bh)
let bw=Math.min(1001-step-bh,Math.max(400,47*n.length));rect(step+bh,y+35,bw,bh,red)
tx(n,step+bh+12,y+44,bw-30,bh-21,'A',ink,'left',-.035,'raw')
let y1=y+35+bh
for(let i=0;i<2;i++){let x=step+[176,54][i],wid=Math.min(1012-x,Math.max(470,row(s,0).slice(1+2*i,3+2*i).filter(Boolean).join(' / ').length*25));pic(['artist','arcade','sea','show','booth','lights'][s*2+i],x,y1,ah,ah);rect(x+ah,y1,wid-ah,ah,red)
tx(row(s,0).slice(1+2*i,3+2*i).filter(Boolean).join('   /   '),x+ah+10,y1+9,wid-ah-25,ah-19,'C',ink,'left',-.027,'raw');y1+=ah}
}else{for(let d=0;d<2;d++){let x=step+48*d,y0=y+35+(story?144:118)*d,wh=story?136:114;pic(['artist','arcade','sea','show','booth','lights'][s*2+d],x,y0,wh,wh);rect(x+wh,y0,811,wh,red)
let u=x+wh+13;mono('DAY '+num(d),u,y0+10,130,14,ink,'left');tx(hd(s,d),u,y0+33,411,wh-45,'A',ink,'left',-.02,'raw')
for(let a=0;a<2;a++)tx(row(s,d).slice(a*2+1,2*a+3).filter(Boolean).join(' / '),u+436,y0+wh*.27+a*wh*.29,348,22,'B',ink,'left',-.043,'raw')
}}}
let y=h-(story?242:163);tx('After dark',34,y,1012,87,'U',red,'center',-.06);warn(y+116,milk)}
if(id===2){
pic('heat'+Number(story),0,0,w,h);rect(0,0,w,h,'#0b0912',0,.42);let ink=milk,p='#0b0912',mint='#b5fa8a',t=story?100:0
tx(city,44,t+62,301,42,'H',ink,'left',-.06,'raw');tx(date,733,t+62,303,42,'H',ink,'right',-.06)
logo(540,t+14,290)
let start=story?518:365
for(let s=0;s<3;s++){let y=start+s*(story?315:230)
badge(397,y,286,38,ink,'0'+(s+1)+' / '+stages[s],p)
if(days===1){tx(hd(s,0),65,y+56,950,story?119:86,'H',ink,'center',-.061)
tx(support(s,0),73,y+(story?200:161),934,27,'B',ink,'center',-.04)}
else for(let d=0;d<2;d++){let x=68+d*492;mono('day '+num(d),x,y+14,444,17,ink,d?'right':'left');billing(s,d,x,y+56,448,story?84:60,ink,ink,'H')}}
let y=h-(story?324:271);rect(55,y,970,3,ink);tx('After dark',50,y+20,980,story?155:118,'U',ink,'center',-.065,'raw');mono(venue,50,y+(story?207:165),980,18,ink);warn(y+(story?243:201),ink)}
if(id===3){
rect(0,0,w,h,sun);const lim=story?1135:754
pic('riders',0,226,w,lim-226);rect(0,0,w,226,'#152987')
let t=story?83:0,ink='#152987'
logo(540,6,214)
let b=lim-49;rect(37,b-13,1006,56,ink);mono(city,54,b+2,365,22,sun,'left');mono('LINEUP',430,b+2,220,22,sun);mono(date,693,b+2,328,22,sun,'right')
let y=lim+15;for(let s=0;s<3;s++){
let Y=y+s*(story?190:151);rect(38,Y-1,1004,2,ink)
tx(num(s),46,Y+15,90,61,'A',ink,'left')
tx(stages[s],46,Y+88,157,20,'B',ink,'left',-.034)
if(days===1){tx(hd(s,0),217,Y+12,813,story?96:77,'A',ink,'left',-.023);tx(support(s,0),218,Y+(story?126:103),811,21,'B',ink,'left',-.035)}
else for(let d=0;d<2;d++){let xx=204+425*d;mono('D'+num(d),xx,Y+13,100,12,ink,'left');tx(hd(s,d),xx,Y+33,388,story?72:52,'A',ink,'left');let v=row(s,d).slice(1);for(let j=0;j<2;j++)tx(v.slice(j*2,j*2+2).filter(Boolean).join('  /  '),xx,Y+(story?118:97)+j*22,388,16,'B',ink,'left',-.025)}
}let f=y+3*(story?190:151);rect(38,f,1004,2,ink);mono(venue,38,f+23,1004,20,ink);warn(f+61,ink)}
if(id===5){
pic('arc',0,0,w,h);items.push(['g',0,0,w,h,'#0D0B1C',.14,.6])
let lime=milk,t=story?132:0,y0=story?552:344
logo(540,t+10,story?401:315);tx('Los Angeles'===city?'LOS ANGELES':city,39,t+47,312,57,'A',milk,'left')
tx(date,742,t+47,299,53,'A',milk,'right')
mono('California',41,t+122,302,17,lime,'left');mono(venue,717,t+122,324,17,lime,'right')
for(let s=0;s<3;s++){
let y=y0+s*(story?312:246)
rect(40,y,1000,2,lime);let col1=s===1?milk:lime
if(days===1){let left=s===1?318:39,meta=s===1?41:805;tx(hd(s,0),left,y+14,716,141,'A',col1,s===1?'right':'left',-.042)
tx(num(s),meta,y+16,235,100,'U',col1,s===1?'left':'right',-.07)
mono(stages[s],meta,y+134,236,21,col1,s===1?'left':'right')
tx(support(s,0),42,y+185,995,30,'H',milk,s===1?'right':'left',-.03)}
else{rect(40,y,183,44,lime);mono('day 01',43,y+12,170,18,dark);mono('0'+(s+1)+'   /   '+stages[s],247,y+17,586,22,lime);rect(857,y,183,44,lime);mono('day 02',858,y+12,180,18,dark);for(let d=0;d<2;d++)billing(s,d,40+d*523,y+58,476,100,col1,milk,'A',d?'right':'left')}
}
let y=y0+3*(story?312:246);rect(40,y,1000,2,lime);tx('All the way around',40,y+32,1000,story?107:78,'A',milk,'center',-.01,'caps');warn(y+(story?198:159),milk)}
if(id===4){
pic('paper'+Number(story),0,0,w,h);let ink='#0d1836',t=story?110:0,top=t+(story?360:317),cream='#fff6df'
rect(0,0,w,h,'#0b0912',0,.3);logo(540,t+14,290)
mono('Lineup',40,t+46,350,23,cream,'left');rect(772,t+20,270,96,cream);mono(date,778,t+37,251,23,ink,'center');mono(venue,779,t+77,251,17,ink,'center')
for(let s=0;s<3;s++){
let x=40+s*332,y=top+[0,story?92:52,story?185:103][s];let offset=[0,20,6,15,2],n=days===1?78:(story?39:30)
function label(text,w,h,font,size=0){rect(x,y,w,h,cream);tx(text,x+9,y+.12*h,w-18,.74*h,font,ink,'left',-.038,'raw');y+=h-1}
label('.0'+(s+1),205,story?139:108,'H');label(stages[s].toUpperCase(),289,52,'H')
for(let d=0;d<days;d++){if(days===2)label('DAY 0'+(d+1),130,28,'M');let lines=row(s,d)
for(let j=0;j<5;j++){let k=lines[j],w=j===0?315:Math.min(313,99+k.length*17),ht=(j===0?n+34:n)+(story?13:0)
label(k,w,ht,j>0?'C':'A')}if(d===0&&days>1)y+=10}}
let y=h-(story?368:265);tx(city,21,y,1038,story?191:143,'H',cream,'center',-.064,'raw');warn(y+(story?230:184),cream)}
if(id>5){ // a scene across the top, the names on the dark below it
pic(['blue','ghost','valley','flowers'][id-6]+'Scene',0,0,w,h);logo(540,28,206)
let top=716,step=165
for(let s=0;s<3;s++){let y=top+s*step
if(days===1){tx(hd(s,0),60,y,960,96,'A',milk,'center',-.02);tx(support(s,0),60,y+113,960,23,'B',primary,'center',-.03)}
else for(let d=0;d<2;d++){let x=60+d*490;tx(hd(s,d),x,y+(s?0:0),470,64,'A',milk,'center',-.02);let v=row(s,d).slice(1);tx(v.slice(0,2).filter(Boolean).join('  ·  '),x,y+80,470,20,'B',primary,'center',-.03);tx(v.slice(2).filter(Boolean).join('  ·  '),x,y+108,470,20,'B',primary,'center',-.03)}}
if(days===2){rect(539,top,2,step*3-40,primary,0,.5);mono('day 01',60,top-38,470,19,primary);mono('day 02',550,top-38,470,19,primary)}
let y=1226;tx(city,60,y,330,40,'A',milk,'left',-.01);tx(date,390,y,300,40,'A',milk,'center',-.01);tx(venue,690,y,330,40,'A',milk,'right',-.01);warn(1298,milk)}
return {id,story,days,w,h,items,name:names[id]+' • '+days+'D • '+(story?'Story':'Feed')}}
export function paint(c,b,imgs,amount=1){
let tx=[];c.save();c.scale(amount,amount)
for(let [k,...p] of b.items){c.save()
if(k==='i'){let [n,x,y,w,h]=p,img=imgs[n];if(!img)throw Error(n);let f=(n==='mark'?Math.min:Math.max)(w/img.width,h/img.height);c.beginPath();c.rect(x,y,w,h);c.clip();c.drawImage(img,x+(w-img.width*f)/2,y+(h-img.height*f)/2,img.width*f,img.height*f)}
if(k==='b'){let [x,y,w,h,col,r,o]=p;c.globalAlpha=o;c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
if(k==='g'){let [x,y,w,h,col,a,v]=p,g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,col+'1a');g.addColorStop(.34,col+'2a');g.addColorStop(.57,col+'95');g.addColorStop(.89,col+'47');g.addColorStop(1,col+'a4');c.fillStyle=g;c.fillRect(x,y,w,h)}
if(k==='t'){let [s,x,y,w,h,font,col,al,sp,label]=p;if(!s){c.restore();continue}let value=String(s)
c.font='100px TC'+font;c.letterSpacing=(sp*100)+'px';let mt=c.measureText(value),mh=c.measureText('H').actualBoundingBoxAscent,sz=Math.min(w/(mt.width||1),h/(mh||71))*100
c.font=sz+'px TC'+font;c.letterSpacing=sp*sz+'px';let m=c.measureText(value);let left=x+(al==='center'?.5:al==='right'?1:0)*(w-m.width),base=y+h*.5+sz*mh*.005
c.fillStyle=col;c.fillText(value,left,base,w);tx.push({value,left,base,sz,w,font,sp,col,label,x,y,h,al})}
c.restore()}c.restore();return tx}

// Stories keep the first 270 px and the last 350 px free for Instagram's own buttons: the post layout sits between them and the picture fills the rest
export function design(id, days, story, data = initial) {
  const b = feed(id, days, false, data); if (!story) return b;
  const k = .96, X = (x) => 540 + (x - 540) * k, Y = (y) => 270 + y * k;
  const items = b.items.map((it) => { const o = it[0] === 'i' || it[0] === 't' ? 2 : 1, x = it[o], y = it[o + 1], w = it[o + 2], h = it[o + 3], full = x === 0 && w === 1080, n = [...it]; if (o === 2 && /Scene$/.test(n[1])) n[1] += 'S';
    const top = full && y === 0 ? 0 : Y(y), bot = full && y + h === 1350 ? 1920 : Y(y + h); n[o] = full ? 0 : X(x); n[o + 1] = top; n[o + 2] = full ? 1080 : w * k; n[o + 3] = bot - top; return n; });
  return { ...b, story: true, h: 1920, items };
}
