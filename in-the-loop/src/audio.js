// An original slow-building after-hours loop, generated only on opt-in.
export function soundtrack(button){
 let ac,mix,wind,clock,last=0,step=0,on=false,noise
 function note(type,hz,t,len,v,end=hz){
   let node=type==='noise'?ac.createBufferSource():ac.createOscillator(),g=ac.createGain()
   if(type==='noise')node.buffer=noise
   else {node.type=type;node.frequency.setValueAtTime(hz,t);node.frequency.exponentialRampToValueAtTime(end,t+len*.65)}
   g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(len*.1,.06));g.gain.exponentialRampToValueAtTime(.00001,t+len)
   node.connect(g);g.connect(mix);node.start(t);node.stop(t+len+.03)
 }
 function pulse(){
   if(!on)return
   if(last<ac.currentTime-.2)last=ac.currentTime
   while(last<ac.currentTime+.35){
     let beat=step%16,root=[55,41.203,65.406,48.999][Math.floor(step/16)%4]
     if(beat%4===0){note('sine',113,last,.26,.29,34);note('sine',root,last+.098,.52,.2)}
     if(beat%4===2)note('noise',0,last,.095,.02)
     if([1,6,9,12,14].includes(beat)){
       const hz=[440,659.25,523.25,329.63,293.66,392,261.63][(step*7+Math.floor(step/3))%7]
       note('sine',hz,last,1.4,.046);note('sine',hz,last+.388,1.35,.022)
     }
     if(!beat)for(let r of [2,3,4,5.99]){note('triangle',root*r,last,3.9,.039);note('sine',root*r*1.005,last,4.6,.045)}
     step++;last+=60/116/4
   }
 }
 button.onclick=async()=>{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)()
   mix=ac.createGain();mix.gain.value=0;mix.connect(ac.destination)
   noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const z=noise.getChannelData(0)
   for(let i=0;i<z.length;i++)z[i]=Math.random()*2-1
   const whoosh=ac.createBufferSource();whoosh.buffer=noise;whoosh.loop=true;wind=ac.createGain();wind.gain.value=.002
   let filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=640;whoosh.connect(filter);filter.connect(wind);wind.connect(mix);whoosh.start()
  }
  on=!on;button.setAttribute('aria-pressed',String(on));button.querySelector('span').textContent=on?'Sound on':'Sound off'
  if(on){await ac.resume();last=ac.currentTime+.06;mix.gain.setTargetAtTime(.48,ac.currentTime,.21);pulse();clock=setInterval(pulse,90)}
  else{mix.gain.setTargetAtTime(0,ac.currentTime,.04);clearInterval(clock);setTimeout(()=>{if(!on)ac.suspend()},290)}
 }
 return speed=>{if(on&&wind)wind.gain.setTargetAtTime(Math.min(.48,.01+speed*4),ac.currentTime,.22)}
}
