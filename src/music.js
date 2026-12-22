// Small look-ahead sequencer. All voices are synthesized locally and use the
// audio clock. UI timers only refill the queue, never trigger individual beats.
function createMusic(ctx, level, output=ctx.destination) {
  const score=Scores[level]
  if(!score)throw Error('Missing score for '+level)
  const step=15/score.bpm, length=score.bars.length*64
  const hz=n=>440*2**((n-69)/12)
  function gain(value,dest){
    const g=ctx.createGain()
    g.gain.value=value
    g.connect(dest)
    return g
  }
  const bus=gain(0,output)
  const dry=gain(1,bus)
  const echo=ctx.createDelay(2)
  echo.delayTime.value=step*(score.echo||3)
  echo.connect(gain(.25,bus))
  const damp=ctx.createBiquadFilter()
  damp.frequency.value=2450
  echo.connect(damp).connect(gain(.31,echo))
  const send=gain(1,dry)
  send.connect(echo)

  function wave(harmonics){
    return ctx.createPeriodicWave(new Float32Array(harmonics.length),Float32Array.from(harmonics))
  }
  const velvet=wave([0,1,.26,.13,.075,.04,.02])
  const rubber=wave([0,1,.52,.21,.12,.09,.025])
  const bell=wave([0,1,.22,0,.09,.045,0,.018])
  const lead=({air:velvet,water:wave([0,1,.08,.16]),glass:wave([0,1,.42,0,.22,0,.13]),
    shadow:rubber,flare:wave([0,1,.5,.3,.21,.15,.08])})[score.lead]||bell
  const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.35),ctx.sampleRate)
  let random=911
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++){
    random=(Math.imul(random,1664525)+1013904223)>>>0
    samples[i]=random/2147483648-1
  }
  function voice(src,t,attack,decay,amp,pan,dest,filter){
    const stereo=ctx.createStereoPanner()
    stereo.pan.value=pan
    stereo.connect(dest)
    const env=gain(0,stereo)
    env.gain.setValueAtTime(0,t)
    env.gain.linearRampToValueAtTime(amp,t+attack)
    env.gain.exponentialRampToValueAtTime(.00001,t+attack+decay)
    if(filter)src.connect(filter).connect(env)
    else src.connect(env)
    src.start(t)
    src.stop(t+attack+decay+.005)
  }
  function note(t,pitch,timbre,amp,attack,decay,pan=0,dest=dry,detune=0){
    const o=ctx.createOscillator()
    o.setPeriodicWave(timbre)
    o.frequency.value=hz(pitch)
    o.detune.value=detune
    voice(o,t,attack,decay,amp,pan,dest)
  }
  function hiss(t,cut,amp,decay,pan){
    const src=ctx.createBufferSource()
    src.buffer=noise
    const hp=ctx.createBiquadFilter()
    hp.type='highpass'
    hp.frequency.value=cut
    voice(src,t,.002,decay,amp,pan,dry,hp)
  }
  function thump(t,high,low,amp,duration){
    const o=ctx.createOscillator()
    o.frequency.setValueAtTime(high,t)
    o.frequency.exponentialRampToValueAtTime(low,t+.056)
    voice(o,t,.003,duration,amp,0,dry)
  }
  function tick(index,t){
    const block=score.bars[Math.floor(index/64)]
    const bar=Math.floor(index/16)%4, beat=index%16
    const chord=score.harmony[block.chords[bar]]
    const energy=block.energy
    if(!beat){
      // A pair of softly detuned, wide synths for each chord tone.
      chord.slice(1).forEach((pitch,j)=>{
        for(const side of [-1,1])
          note(t,pitch,velvet,.034,.28,step*32,side*(.38+.12*j),dry,side*5)
      })
    }
    if(beat===0||energy&&[6,10].includes(beat)||energy===3&&beat===14){
      const octave=beat===10?12:0
      note(t,chord[0]+octave,rubber,beat===0?.23:.135,.022,beat===0?1.65:.86)
    }
    const kick=score.kicks?score.kicks.includes(beat):[0,10].includes(beat)||energy>=2&&beat===6
    if(energy&&kick||energy===3&&bar===3&&beat===15)
      thump(t,156,49,.30,.51)
    if(energy>=2&&(beat===4||beat===12)){
      thump(t,265,158,.095,.21)
      hiss(t,1250,.115,.31,.07)
      hiss(t+.014,2250,.058,.14,-.16)
    }
    if(energy&&(beat%4===2||energy>=2&&beat%4===0||energy===3&&beat%8===7))
      hiss(t+(beat%2?.012:0),6800,beat%4===2?.045:.021,beat===14?.28:.098,beat%4===2?.32:-.32)
    if(energy>=2&&beat%2===0||energy===1&&beat%4===2){
      const position=score.pulse[beat/2]
      note(t,chord[1+position]+12,bell,energy===3?.038:.027,.006,.36,beat%4?.52:-.52,send)
    }
    const phrase=score.phrases[block.melody[bar]]||[]
    for(const [start,pitch,duration] of phrase)if(start===beat){
      note(t,pitch,lead,.108,score.lead==='air'?.085:.018,duration*step+.52,-.09,send)
      note(t,pitch+12,velvet,.021,.009,.29,.25,send,4)
    }
  }
  let timer, index=0, next=0, levelGain=0, playing=false
  function pump(){
    if(ctx.state!=='running')return
    const now=ctx.currentTime
    if(next<now)next=now+.025
    while(next<now+.21){
      tick(index,next)
      next+=step
      index=(index+1)%length
    }
  }
  function mix(){
    bus.gain.setTargetAtTime(playing?levelGain:0,ctx.currentTime,.035)
  }
  return {
    title:score.title, duration:length*step,
    setVolume(value){
      levelGain=value
      mix()
    },
    start(){
      if(playing)return
      playing=true
      mix()
      pump()
      timer=setInterval(pump,55)
    },
    stop(){
      if(!playing)return
      playing=false
      clearInterval(timer)
      mix()
    },
    // Offline export shares the same arrangement and synthesizer as gameplay.
    renderLoop(extraSteps=0){
      bus.gain.value=1
      for(let i=0;i<length+extraSteps;i++)tick(i%length,i*step)
    }
  }
}
