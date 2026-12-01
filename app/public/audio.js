// Original little percussion band and physical comedy sounds. No downloaded audio.
export function createMixer(ctx) {
  const master=ctx.createGain(), musicBus=ctx.createGain(), fxBus=ctx.createGain();
  master.gain.value=.68; musicBus.gain.value=.42; fxBus.gain.value=2.8;
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-10; limiter.knee.value=8; limiter.ratio.value=12;
  limiter.attack.value=.003; limiter.release.value=.12;
  musicBus.connect(master);fxBus.connect(master);master.connect(limiter);limiter.connect(ctx.destination);
  let enabled=true,musicOn=true;
  const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.2),ctx.sampleRate);
  let seed=17;for(let i=0;i<noise.length;i++){seed=(seed*16807)%2147483647;noise.getChannelData(0)[i]=(seed/2147483647*2-1);}
  function voice(freq,end,duration,volume,type='sine',delay=0,bus=fxBus,filter=null){
    if(!enabled)return;
    const at=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type=type;osc.frequency.setValueAtTime(freq,at);osc.frequency.exponentialRampToValueAtTime(Math.max(20,end),at+duration);
    gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume,at+.006);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    osc.connect(gain);
    if(filter){const f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(filter[0],at);f.frequency.exponentialRampToValueAtTime(filter[1],at+duration);gain.connect(f);f.connect(bus);}else gain.connect(bus);
    osc.onended=()=>{osc.disconnect();gain.disconnect();};osc.start(at);osc.stop(at+duration+.01);
  }
  function brush(delay=0,volume=.025){
    if(!enabled)return;const at=ctx.currentTime+delay,src=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();src.buffer=noise;
    f.type='highpass';f.frequency.value=2400;g.gain.setValueAtTime(volume,at);g.gain.exponentialRampToValueAtTime(.0001,at+.065);
    src.connect(f);f.connect(g);g.connect(musicBus);src.start(at);src.stop(at+.07);src.onended=()=>{src.disconnect();f.disconnect();g.disconnect();};
  }
  function trigger(kind,variant=0){
    if(kind==='tap'){voice(540,760,.055,.045,'triangle');}
    if(kind==='turn'){voice(290,180,.035,.018,'sine');}
    if(kind==='step'){voice(95,55,.03,.017,'sine');}
    if(kind==='ready'){voice(420,480,.09,.045,'triangle');}
    if(kind==='go'){voice(520,1040,.15,.065,'triangle');voice(1040,1040,.12,.04,'sine',.1);}
    if(kind==='hire'){
      const f=[520,587,659,784][variant%4];
      voice(160,65,.09,.09);voice(f*.65,f,.1,.075,'sine',.02);voice(f*1.5,f*1.8,.12,.055,'triangle',.1);
    }
    if(kind==='coffee'){
      [0,.075,.16].forEach((t,i)=>voice(370+i*130,110+i*45,.075,.07,'sine',t));
      [659,784,988,1318].forEach((f,i)=>voice(f,f,.16,.045,'triangle',.24+i*.075));
    }
    if(kind==='crash'){
      voice(190,48,.24,.11,'sine');voice(480,110,.3,.065,'triangle',.04);
      [0,.2,.4].forEach((t,i)=>voice(220-i*36,150-i*25,.22,.055,'sawtooth',.2+t,fxBus,[1400,300]));
    }
    if(kind==='record'){
      [523,659,784,1047,1318].forEach((f,i)=>{voice(f,f,.23,.055,'triangle',i*.105);voice(f/2,f/2,.2,.025,'sine',i*.105);});
    }
  }
  function beat(i){
    if(!enabled||!musicOn)return;
    const melody=[0,null,7,9,null,7,4,null,2,null,5,7,null,5,2,null,4,null,9,12,null,9,7,null,5,4,2,null,7,null,0,null];
    i=i%1536; const phrase=Math.floor(i/32),section=Math.floor(phrase/8);const offset=[0,4,8,12,2,6][section];const note=melody[(i+offset+(phrase%4)*2)%32];const n=note===null?null:note+[0,0,5,2,7,0][section];const bar=(Math.floor(i/8)+Math.floor(phrase/3))%4,root=[130.81,174.61,196,146.83][bar];
    if(n!==null){const f=523.25*2**(n/12);voice(f,f*.996,.13,.032,'sine',0,musicBus);voice(f*2,f*2,.045,.01,'sine',0,musicBus);}
    if(i%4===0||i%8===5)voice(root,root*.98,.15,.055,'triangle',0,musicBus);
    if(i%4===2)voice(190,90,.05,.025,'triangle',0,musicBus);
    if(i%2)brush(0,.02);
  }
  function setLevels(on,music){enabled=on;musicOn=music;const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(on?.68:0,t,.01);musicBus.gain.setTargetAtTime(music?.42:0,t,.02);}
  return {trigger,beat,setLevels,output:limiter};
}
export function createAudio(){
  let ctx=null,mixer=null,timer=null,beat=0,enabled=false,musicOn=true,playing=false;
  function pump(){clearTimeout(timer);timer=null;if(!ctx||!enabled||!musicOn||!playing)return;mixer.beat(beat++);timer=setTimeout(pump,beat%2?140:110);}
  return {
    unlock(){if(!enabled)return;try{if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();mixer=createMixer(ctx);mixer.setLevels(enabled,musicOn);}ctx.resume().catch(()=>{});if(playing&&!timer)pump();}catch{}},
    setEnabled(v){enabled=v;mixer?.setLevels(enabled,musicOn);if(!v){clearTimeout(timer);timer=null;}},
    setMusic(v){musicOn=v;mixer?.setLevels(enabled,musicOn);if(playing&&v&&!timer)pump();else if(!v){clearTimeout(timer);timer=null;}},
    setPlaying(v){playing=v;if(v&&!timer)pump();else if(!v){clearTimeout(timer);timer=null;}},
    trigger(type,variant=0){if(enabled)mixer?.trigger(type,variant);},
    get context(){return ctx;},get output(){return mixer?.output;}
  };
}
