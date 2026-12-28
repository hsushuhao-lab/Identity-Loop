import {HospitalScore} from './HospitalScore.js';
import {foley, orientListener, startFoley, movingCue} from './SpatialFoley.js';
const AUDIO_PREFS_KEY = 'IdentityLoop_Audio_v1';

// SoundManager.js - Procedural Web Audio synthesizer for hospital ambience and interactions
export class SoundManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambientGain = null;
    this.ambientPlaying = false;
    this.isMuted = false;
    this.masterVolume = 0.85;
    this.footstepNoiseBuffer = null;
    this.userUnlocked = false;
    this.phoneRingTimer = null;
    this.phoneOscillators = new Set();
    this.phoneRingActive = false;
    this.movingCues=new Set();
    this.debugCounters = {phoneBurst:0};
    this.pendingRouteTheme=null;
    this.routeTheme=null;
    this.loadAudioPreferences();
  }

  get destinationNode() {
    return this.masterGain || this.ctx?.destination || null;
  }

  isAudioReady() {
    return Boolean(this.ctx && !this.isMuted && (!this.ctx.state || this.ctx.state === 'running'));
  }

  loadAudioPreferences() {
    try {
      const raw = globalThis.localStorage?.getItem(AUDIO_PREFS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (typeof parsed?.volume === 'number' && Number.isFinite(parsed.volume)) {
        this.masterVolume = Math.max(0, Math.min(1, parsed.volume));
      }
      if (typeof parsed?.muted === 'boolean') {
        this.isMuted = parsed.muted;
      }
    } catch {}
  }

  saveAudioPreferences() {
    try {
      globalThis.localStorage?.setItem(
        AUDIO_PREFS_KEY,
        JSON.stringify({ volume: this.masterVolume, muted: this.isMuted })
      );
    } catch {}
  }

  ensureMasterGain() {
    if (!this.ctx || this.masterGain || typeof this.ctx.createGain !== 'function') return this.masterGain;
    this.masterGain = this.ctx.createGain();
    this.masterGain.connect?.(this.ctx.destination);
    this.applyMasterGain();
    return this.masterGain;
  }

  applyMasterGain() {
    if (!this.masterGain || !this.ctx) return;
    const target = this.isMuted ? 0 : this.masterVolume;
    const now = this.ctx.currentTime || 0;
    if (typeof this.masterGain.gain?.setTargetAtTime === 'function') {
      this.masterGain.gain.setTargetAtTime(target, now, 0.02);
    } else if (this.masterGain.gain) {
      this.masterGain.gain.value = target;
    }
  }

  setMasterVolume(level) {
    const next = Math.max(0, Math.min(1, Number(level)));
    if (!Number.isFinite(next)) return this.masterVolume;
    this.masterVolume = next;
    this.applyMasterGain();
    this.saveAudioPreferences();
    return this.masterVolume;
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    this.applyMasterGain();
    if (this.isMuted) {
      this.stopSpatialCue();
      this.routeTheme?.stop();
      this.routeTheme = null;
    } else {
      this.applyPendingRouteTheme();
    }
    this.saveAudioPreferences();
    return this.isMuted;
  }

  init() { return this.ensureRunning(); }

  updateSpatialListener(camera) {
    this.spatialCamera=camera;
    if(!this.spatialVoice&&!this.movingCues.size)return;
    if(this.isMuted || this.ctx.state!=='running' || globalThis.document?.hidden) {
      this.stopSpatialCue();
      return;
    }
    let orient=!!this.spatialVoice;
    for(const cue of this.movingCues){
      if(this.ctx.currentTime>=cue.end){cue.close();this.movingCues.delete(cue);}
      else{cue.update();orient ||= cue.hrtf;}
    }
    if(orient)orientListener(this.ctx,camera);
  }

  prepareSpatialCue(kind) {
    if(this.ctx?.createBuffer)foley(this.ctx,kind);
  }

  playSpatialCue(kind,position) {
    if(!this.spatialCamera || !this.userUnlocked || this.ctx?.state!=='running' ||
       this.isMuted || globalThis.document?.hidden || this.spatialVoice)return false;
    this.spatialVoice=startFoley(this.ctx,kind,position,this.spatialCamera,()=>{this.spatialVoice=null;},this.destinationNode);
    return true;
  }

  stopSpatialCue() {
    this.spatialVoice?.stop();
    for(const cue of this.movingCues)cue.close();
    this.movingCues.clear();
  }

  incidentBus(point,duration,height=0){
    if(point&&this.spatialCamera){
      try{
        const cue=movingCue(this.ctx,this.spatialCamera,point,this.destinationNode,duration,height);
        if(cue){this.movingCues.add(cue);return cue.input;}
      }catch{/* Unavailable panning must not silence the warning. */}
    }
    return this.destinationNode;
  }

  nightPulse(level){
    if(!level||!this.userUnlocked||!this.isAudioReady()||globalThis.document?.hidden)return;
    const ctx=this.ctx,t=ctx.currentTime;
    if(t<(this.nextPulse||0))return;
    this.nextPulse=t+(level>.02?1.03:1.42);
    for(const offset of [0,.17]){
      const start=t+offset,osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.frequency.setValueAtTime(offset?63:76,start);
      osc.frequency.exponentialRampToValueAtTime(39,start+.14);
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.linearRampToValueAtTime(level*(offset ? .63 : 1),start+.023);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.18);
      osc.connect(gain);gain.connect(this.destinationNode);
      osc.onended=()=>{osc.disconnect();gain.disconnect();};
      osc.start(start);osc.stop(start+.19);
    }
  }


  async ensureRunning() {
    if(this.resumePromise)return this.resumePromise;
    this.resumePromise=(async()=>{
      try {
        if(!this.ctx||this.ctx.state==='closed'){
          this.stopSpatialCue();
          this.routeTheme?.stop();this.routeTheme=null;
          const AudioCtx=window.AudioContext||window.webkitAudioContext;
          this.ctx=new AudioCtx();this.masterGain=null;this.ambientPlaying=false;this.ambientGain=null;this.footstepNoiseBuffer=null;
          this.ensureMasterGain();
        }
        const recovering=!this.userUnlocked||this.ctx.state!=='running';
        if(this.ctx.state!=='running')await this.ctx.resume();
        if(this.ctx.state!=='running')return false;
        this.ensureMasterGain();
        this.applyMasterGain();
        this.userUnlocked=true;this.startAmbient();this.applyPendingRouteTheme();
        if(recovering&&this.phoneRingActive)this.playPhoneRingPattern();
        return true;
      }catch(error){console.warn('[audio] unlock failed',error);return false;}
    })();
    try{return await this.resumePromise;}finally{this.resumePromise=null;}
  }

  installUnlockHandlers() {
    if(this.unlockHandler)return;
    this.unlockHandler=event=>{if(event.isTrusted)void this.ensureRunning();};
    for(const type of ['pointerdown','keydown','touchstart'])document.addEventListener(type,this.unlockHandler,true);
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)this.stopSpatialCue();
      if(document.visibilityState==='visible'&&this.userUnlocked)void this.ensureRunning();
    });
  }

  startPhoneRing(owner='desk') {
    if(this.phoneRingActive){
      if(owner==='guard'||this.phoneRingOwner!=='guard')return;
      this.stopPhoneRing('guard');
    }
    this.phoneRingOwner=owner;
    this.phoneRingActive=true;
    this.playPhoneRingPattern();
    this.phoneRingTimer=setInterval(()=>this.playPhoneRingPattern(),4200);
  }

  stopPhoneRing(owner) {
    if(owner&&this.phoneRingOwner!==owner)return;
    this.phoneRingOwner=null;
    this.phoneRingActive=false;
    clearInterval(this.phoneRingTimer);this.phoneRingTimer=null;
    for(const oscillator of this.phoneOscillators){try{oscillator.stop();}catch{}}
    this.phoneOscillators.clear();
  }

  startAmbient() {
    if (this.ambientPlaying || !this.ctx) return;
    try {
      // Low air conditioning / ventilation hum
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      // Filter to simulate distant air duct drone (50Hz - 220Hz)
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 95;
      filter.Q.value = 1.8;

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.035;

      whiteNoise.connect(filter);
      filter.connect(this.ambientGain);
      this.ambientGain.connect(this.destinationNode);

      whiteNoise.start();
      this.ambientPlaying = true;
    } catch (e) {
      console.warn('Ambient sound failed:', e);
    }
  }

  setRouteTheme(identity,step){
    this.pendingRouteTheme={identity,step};
    if(this.ctx?.state==='running')this.applyPendingRouteTheme();
  }

  applyPendingRouteTheme(){
    if(!this.ctx||this.ctx.state!=='running'||!this.pendingRouteTheme)return;
    const {identity,step}=this.pendingRouteTheme;
    if(this.routeTheme?.identity===identity&&this.routeTheme?.step===step&&!this.isMuted)return;
    this.routeTheme?.stop();this.routeTheme=null;
    if(!identity||step==='M9'||step==='ENDING'||this.isMuted)return;
    const score=new HospitalScore(this.ctx,identity,step,this.destinationNode);
    score.start(()=>({
      zone:typeof window!=='undefined'?window.worldRouter?.activeZoneId:'',
      position:typeof window!=='undefined'?window.worldRouter?.controller?.position:{},
      muted:this.isMuted,
      duck:this.phoneRingActive||this.ctx.currentTime<(this.knockDuckUntil||0)||
        (typeof document!=='undefined'&&!!document.querySelector?.('.modal-overlay.active,.cutscene-overlay.active,#subtitle-box.visible,#act-presentation.active,.elevator-glimpse-canvas'))
    }));
    this.routeTheme=score;
  }

  playFootstep(zoneId = '', sprinting = false) {
    if (!this.isAudioReady()) return;
    try {
      const now = this.ctx.currentTime;
      const dest = this.destinationNode;
      const profile = zoneId === 'skybridge'
        ? { f0: 175, f1: 72, noiseFreq: 1900, filterType: 'bandpass', q: 2.4, gain: 0.075 }
        : ['b2_archive', 'b1_dispatch_hub', 'phantom_6f'].includes(zoneId)
          ? { f0: 76, f1: 28, noiseFreq: 680, filterType: 'lowpass', q: 0.9, gain: 0.105 }
          : ['hillside_route', 'ecology_pond'].includes(zoneId)
            ? { f0: 66, f1: 32, noiseFreq: 1350, filterType: 'bandpass', q: 1.1, gain: 0.085 }
            : { f0: 102, f1: 36, noiseFreq: 2100, filterType: 'bandpass', q: 2.0, gain: 0.085 };
      const scale = sprinting ? 1.22 : 1.0;
      const jitter = 0.94 + Math.random() * 0.12;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(profile.f0 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(profile.f1, now + 0.075);

      gain.gain.setValueAtTime(profile.gain * scale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(dest);
      osc.onended = () => { osc.disconnect?.(); gain.disconnect?.(); };
      osc.start(now);
      osc.stop(now + 0.085);

      if (typeof this.ctx.createBuffer === 'function' && typeof this.ctx.createBufferSource === 'function' && typeof this.ctx.createBiquadFilter === 'function') {
        if (!this.footstepNoiseBuffer) {
          const sr = this.ctx.sampleRate || 24000;
          const len = Math.max(1, Math.floor(sr * 0.06));
          const buf = this.ctx.createBuffer(1, len, sr);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < len; i++) {
            ch[i] = (Math.random() * 2 - 1) * Math.exp(-6 * (i / len));
          }
          this.footstepNoiseBuffer = buf;
        }
        const noise = this.ctx.createBufferSource();
        const filter = this.ctx.createBiquadFilter();
        const nGain = this.ctx.createGain();
        noise.buffer = this.footstepNoiseBuffer;
        filter.type = profile.filterType;
        filter.frequency.value = profile.noiseFreq * jitter;
        filter.Q.value = profile.q;
        nGain.gain.setValueAtTime(0.028 * scale, now);
        nGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.055);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(dest);
        noise.onended = () => { noise.disconnect?.(); filter.disconnect?.(); nGain.disconnect?.(); };
        noise.start(now);
        noise.stop(now + 0.06);
      }
    } catch (e) {}
  }

  playTorchToggle(on = true) {
    if (!this.isAudioReady()) return;
    try {
      const now = this.ctx.currentTime;
      const dest = this.destinationNode;
      const tones = on
        ? [[0, 1720, 0.055, 0.018, 'square'], [0.016, 2480, 0.04, 0.024, 'sine']]
        : [[0, 1320, 0.05, 0.018, 'square'], [0.016, 960, 0.035, 0.024, 'sine']];
      for (const [offset, freq, level, dur, type] of tones) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + offset);
        gain.gain.setValueAtTime(level, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + offset + dur);
        osc.connect(gain);
        gain.connect(dest);
        osc.onended = () => { osc.disconnect?.(); gain.disconnect?.(); };
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.005);
      }
    } catch (e) {}
  }

  playKeyPickup() {
    if (!this.isAudioReady()) return;
    try {
      const now = this.ctx.currentTime;
      // Multiple metal resonance rings
      const freqs = [1800, 2400, 3200];
      freqs.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq + Math.random() * 80, now + idx * 0.04);

        gain.gain.setValueAtTime(0.12, now + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.3);

        osc.connect(gain);
        gain.connect(this.destinationNode);
        osc.start(now + idx * 0.04);
        osc.stop(now + idx * 0.04 + 0.35);
      });
    } catch (e) {}
  }

  playPaperSign() {
    if (!this.isAudioReady()) return;
    try {
      const now = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.3;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI * 4);
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 2800;
      filter.Q.value = 3.0;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.destinationNode);

      noise.start(now);
      noise.stop(now + 0.3);
    } catch (e) {}
  }

  playElevatorChime() {
    if (!this.isAudioReady()) return;
    try {
      const now = this.ctx.currentTime;
      // First chime: 660 Hz (E5)
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(659.25, now);
      gain1.gain.setValueAtTime(0.2, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      osc1.connect(gain1);
      gain1.connect(this.destinationNode);
      osc1.start(now);
      osc1.stop(now + 0.8);

      // Second chime: 523.25 Hz (C5)
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(523.25, now + 0.4);
      gain2.gain.setValueAtTime(0.25, now + 0.4);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
      osc2.connect(gain2);
      gain2.connect(this.destinationNode);
      osc2.start(now + 0.4);
      osc2.stop(now + 1.4);
    } catch (e) {}
  }

  playElevatorMotor() {
    if (!this.isAudioReady()) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(55, now);
      osc.frequency.linearRampToValueAtTime(65, now + 1.5);
      osc.frequency.linearRampToValueAtTime(45, now + 3.0);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.1, now + 0.5);
      gain.gain.linearRampToValueAtTime(0.1, now + 2.5);
      gain.gain.linearRampToValueAtTime(0.001, now + 3.2);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 180;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.destinationNode);

      osc.start(now);
      osc.stop(now + 3.2);
    } catch (e) {}
  }

  playCallSignal(...tones) {
    const ctx=this.ctx;
    if(this.isMuted||ctx?.state!=='running')return;
    let start=ctx.currentTime;
    for(const tone of tones){
      const end=start+(tone==='long'?.58:.17);
      const osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.frequency.setValueAtTime(703,start);
      osc.frequency.linearRampToValueAtTime(733,start+.064);
      osc.frequency.linearRampToValueAtTime(698,end);
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(.055,start+.036);
      gain.gain.linearRampToValueAtTime(.04,end-.05);
      gain.gain.linearRampToValueAtTime(0,end);
      osc.connect(gain);gain.connect(this.destinationNode);
      osc.start(start);osc.stop(end);
      start=end+.17;
    }
  }

  /** One key of a piano: 1 to 8 are the white keys of an octave, halves the black ones. */
  playPianoNote(step,{point=null,level=1}={}) {
    if(!this.isAudioReady())return false;
    try{
      const semis=[0,2,4,5,7,9,11,12],low=Math.floor(step),midi=60+semis[Math.max(0,Math.min(7,low-1))]+(step%1?1:0),f=440*2**((midi-69)/12);
      const ctx=this.ctx,t=ctx.currentTime,out=this.incidentBus(point,3.2,.9),far=!!point;
      for(const [k,amp,decay] of [[1,.20,2.6],[2,.085,1.7],[3,.042,1.1],[4,.020,.8],[5,.010,.5]]){
        const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=f*k*(1+.00035*k*k);
        gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(amp*level*(far&&k>2?.4:1),t+.006);gain.gain.exponentialRampToValueAtTime(.0002,t+decay);
        osc.connect(gain);gain.connect(out);osc.start(t);osc.stop(t+decay+.05);
      }
      return true;
    }catch{return false;}
  }

  playComputerBeep() {
    if (!this.isAudioReady()) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1174.66, now + 0.08);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(this.destinationNode);

      osc.start(now);
      osc.stop(now + 0.2);
    } catch (e) {}
  }

  playPhoneRingPattern({singlePair=false}={}) {
    if (!this.ctx || this.ctx.state!=='running' || this.isMuted) return;
    try {
      const ringAt=(t)=>{
        for(const [freq,offset] of [[930,0],[1380,.055],[1040,.11]]){
          const osc=this.ctx.createOscillator();const gain=this.ctx.createGain();
          this.phoneOscillators.add(osc);osc.onended=()=>this.phoneOscillators.delete(osc);
          osc.type='square';osc.frequency.setValueAtTime(freq,t+offset);
          gain.gain.setValueAtTime(.001,t+offset);
          gain.gain.linearRampToValueAtTime(.13,t+offset+.012);
          gain.gain.exponentialRampToValueAtTime(.001,t+offset+.30);
          osc.connect(gain);gain.connect(this.destinationNode);
          osc.start(t+offset);osc.stop(t+offset+.32);
        }
      };
      const now=this.ctx.currentTime;
      ringAt(now);ringAt(now+.48);
      if(!singlePair){ringAt(now+2.35);ringAt(now+2.83);}
      this.debugCounters.phoneBurst++;
    } catch (e) {}
  }

  playRelayCode(){
    const ctx=this.ctx;
    if(this.isMuted||ctx?.state!=='running')return;
    // Four, a pause, nine: what was knocked from inside the door and answered outside it.
    const beats=[...Array(4)].map((_,i)=>i*.15).concat([...Array(9)].map((_,i)=>1+i*.15)),length=.07;
    for(const delay of beats){
      const t=ctx.currentTime+delay,tone=ctx.createOscillator(),gain=ctx.createGain();
      tone.frequency.value=480;
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(.053,t+.008);
      gain.gain.exponentialRampToValueAtTime(.001,t+length);
      tone.connect(gain).connect(this.destinationNode);tone.start(t);tone.stop(t+length);
    }
  }

  playGlassTaps(pan = 0, beats = [[.36,1],[.87,1]]) {
    const ctx=this.ctx;
    if(this.isMuted||ctx?.state!=='running')return;
    const side=ctx.createStereoPanner?.();
    if(side){
      side.pan.value=Number.isFinite(pan)?Math.max(-1,Math.min(1,pan*2.8)):0;
      side.connect(this.destinationNode);
    }
    for(const [delay,ring] of beats){
      const t=ctx.currentTime+delay;
      for(const [hz,level,decay] of [[192,.062,.09],[877,.029,.24],[1398,.013,.16]]){
        const tone=ctx.createOscillator(),gain=ctx.createGain();
        tone.frequency.value=hz;
        gain.gain.setValueAtTime(level,t);
        gain.gain.exponentialRampToValueAtTime(.0001,t+decay*ring);
        tone.connect(gain).connect(side||this.destinationNode);
        tone.start(t);tone.stop(t+decay*ring);
      }
    }
  }

  playBed33KnockPattern(volume=.13) {
    if(!this.isAudioReady())return;
    try{
      const now=this.ctx.currentTime;
      const knockAt=(t)=>{
        const osc=this.ctx.createOscillator(),gain=this.ctx.createGain(),filter=this.ctx.createBiquadFilter();
        osc.type='triangle';osc.frequency.setValueAtTime(92,t);osc.frequency.exponentialRampToValueAtTime(42,t+.08);
        filter.type='lowpass';filter.frequency.value=280;
        gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.001,t+.11);
        osc.connect(filter);filter.connect(gain);gain.connect(this.destinationNode);osc.start(t);osc.stop(t+.13);
      };
      let t=now;
      for(let i=0;i<4;i++){knockAt(t);t+=.31;}
      t+=1.18;
      for(let i=0;i<9;i++){knockAt(t);t+=.28;}
    }catch(e){}
  }

  playFuriousWallKnockPattern(volume=.16) {
    if(!this.isAudioReady())return;
    const now=this.ctx.currentTime;
    if(now<(this.knockBusyUntil||0))return;
    const offsets=[0,.42,.50,.67,.76,1.03,1.11,1.29,1.36,1.63,1.76,1.84,2.04,2.15,2.48,3.12];
    this.knockBusyUntil=now+3.6;this.knockDuckUntil=now+4.2;
    const bus=this.ctx.createGain(),limiter=this.ctx.createDynamicsCompressor();
    bus.gain.value=.72;limiter.threshold.value=-12;limiter.ratio.value=5;bus.connect(limiter);limiter.connect(this.destinationNode);
    const noise=this.ctx.createBuffer(1,Math.floor(this.ctx.sampleRate*.18),this.ctx.sampleRate);
    const samples=noise.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    offsets.forEach((offset,index)=>{
      const t=now+offset,level=volume*[.36,1,.62,1.15,.82][index%5];
      const osc=this.ctx.createOscillator(),amp=this.ctx.createGain();
      osc.frequency.setValueAtTime(94+(index%4)*13,t);osc.frequency.exponentialRampToValueAtTime(32,t+.14);
      amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(level,t+.005);amp.gain.exponentialRampToValueAtTime(.0001,t+.28);
      osc.connect(amp);amp.connect(bus);osc.start(t);osc.stop(t+.30);
      osc.onended=()=>{osc.disconnect();amp.disconnect();};
      const scrape=this.ctx.createBufferSource(),filter=this.ctx.createBiquadFilter(),gain=this.ctx.createGain();
      scrape.buffer=noise;filter.type='bandpass';filter.frequency.value=580+index%3*210;filter.Q.value=.6;
      gain.gain.setValueAtTime(level*.46,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.17);
      scrape.connect(filter);filter.connect(gain);gain.connect(bus);scrape.start(t);scrape.stop(t+.18);
      scrape.onended=()=>{scrape.disconnect();filter.disconnect();gain.disconnect();};
    });
    const release=setTimeout(()=>{bus.disconnect();limiter.disconnect();},4300);release.unref?.();
  }

  playCprCompression(){
    if(!this.isAudioReady())return;
    const now=this.ctx.currentTime,osc=this.ctx.createOscillator(),gain=this.ctx.createGain(),filter=this.ctx.createBiquadFilter();
    osc.type='sine';osc.frequency.setValueAtTime(74,now);osc.frequency.exponentialRampToValueAtTime(38,now+.16);
    filter.type='lowpass';filter.frequency.value=150;
    gain.gain.setValueAtTime(.11,now);gain.gain.exponentialRampToValueAtTime(.001,now+.19);
    osc.connect(filter);filter.connect(gain);gain.connect(this.destinationNode);osc.start(now);osc.stop(now+.20);
  }

  playDoorLockClack() {
    if(!this.isAudioReady())return;
    try{
      const now=this.ctx.currentTime;
      const osc=this.ctx.createOscillator(),gain=this.ctx.createGain(),filter=this.ctx.createBiquadFilter();
      osc.type='triangle';osc.frequency.setValueAtTime(150,now);osc.frequency.exponentialRampToValueAtTime(58,now+.12);
      filter.type='lowpass';filter.frequency.value=620;
      gain.gain.setValueAtTime(.16,now);gain.gain.exponentialRampToValueAtTime(.001,now+.16);
      osc.connect(filter);filter.connect(gain);gain.connect(this.destinationNode);osc.start(now);osc.stop(now+.18);
    }catch(e){}
  }

  /** A room's door. kind: 'wood' | 'iron' | 'glass', what: 'open' | 'shut' | 'locked' | 'forced'. */
  playRoomDoor(kind='wood',what='open',volume=1) {
    if(!this.isAudioReady())return;
    try{
      const ctx=this.ctx,now=ctx.currentTime,out=this.destinationNode;
      const thud=(t,from,to,level,long=.16,top=620,type='triangle')=>{
        const osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
        osc.type=type;osc.frequency.setValueAtTime(from,t);osc.frequency.exponentialRampToValueAtTime(to,t+long*.8);filter.type='lowpass';filter.frequency.value=top;
        gain.gain.setValueAtTime(level*volume,t);gain.gain.exponentialRampToValueAtTime(.0008,t+long);osc.connect(filter);filter.connect(gain);gain.connect(out);osc.start(t);osc.stop(t+long+.02);
      };
      // Hinges give way in small jerks; a leaf that slides only hums on its rail.
      const creak=(t,long,pitch,level,q)=>{
        const osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
        osc.type='sawtooth';filter.type='bandpass';filter.frequency.value=pitch*4.2;filter.Q.value=q;gain.gain.setValueAtTime(.0001,t);
        const n=9;for(let i=0;i<=n;i++){const u=t+long*i/n;osc.frequency.linearRampToValueAtTime(pitch*(1+.22*Math.sin(i*2.1)+.12*(i%2)),u);gain.gain.linearRampToValueAtTime(level*volume*(i%2?.35:1)*Math.sin(Math.PI*Math.min(1,(i+.6)/(n+.6))),u);}
        gain.gain.linearRampToValueAtTime(.0001,t+long+.05);osc.connect(filter);filter.connect(gain);gain.connect(out);osc.start(t);osc.stop(t+long+.07);
      };
      if(what==='locked'){for(const d of [0,.13])thud(now+d,kind==='iron'?260:190,90,.13,.10,1400,'square');return;}
      if(what==='forced'){thud(now,120,34,.34,.34,900);thud(now+.05,420,120,.12,.14,2600,'square');creak(now+.08,.5,92,.05,5);return;}
      thud(now,kind==='iron'?310:220,120,.07,.07,2200,'square');
      if(kind==='glass')creak(now+.10,.55,46,.050,1.2);else creak(now+.12,what==='open'?.62:.45,kind==='iron'?70:104,kind==='iron'?.045:.036,kind==='iron'?7:4.5);
      if(what==='shut')thud(now+.56,kind==='iron'?118:kind==='glass'?190:140,kind==='iron'?38:58,kind==='iron'?.24:.17,kind==='iron'?.34:.18,kind==='iron'?1100:680);
      else thud(now+.62,120,70,.035,.09);
    }catch(e){}
  }

  playWheelchairRattle(volume=.13, clicks=3) {
    if(!this.isAudioReady())return;
    try{
      const now=this.ctx.currentTime;
      for(let i=0;i<clicks;i++){
        const t=now+i*.24;
        const osc=this.ctx.createOscillator(),gain=this.ctx.createGain(),filter=this.ctx.createBiquadFilter();
        osc.type='sawtooth';osc.frequency.setValueAtTime(320+i*18,t);osc.frequency.exponentialRampToValueAtTime(92,t+.16);
        filter.type='bandpass';filter.frequency.value=540;filter.Q.value=1.4;
        gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(volume,t+.01);gain.gain.exponentialRampToValueAtTime(.001,t+.19);
        osc.connect(filter);filter.connect(gain);gain.connect(this.destinationNode);osc.start(t);osc.stop(t+.21);
      }
    }catch(e){}
  }

  playWheelchairApproach() {
    if(!this.isAudioReady())return;
    this.playWheelchairRattle(.10);
    setTimeout(()=>this.playWheelchairRattle(.15),620);
    setTimeout(()=>this.playWheelchairRattle(.20),1180);
  }

  duckAmbient(level=.2,durationMs=4200) {
    if(!this.ctx||!this.ambientGain)return;
    try{
      const now=this.ctx.currentTime,base=.035,target=Math.max(.001,base*level);
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setValueAtTime(this.ambientGain.gain.value,now);
      this.ambientGain.gain.linearRampToValueAtTime(target,now+.08);
      this.ambientGain.gain.linearRampToValueAtTime(base,now+durationMs/1000);
    }catch(e){}
  }

  playIntercomBurst() {
    if(!this.isAudioReady())return;
    try{
      const now=this.ctx.currentTime;
      const click=this.ctx.createOscillator(),clickGain=this.ctx.createGain();
      click.type='square';click.frequency.setValueAtTime(1450,now);
      clickGain.gain.setValueAtTime(.07,now);clickGain.gain.exponentialRampToValueAtTime(.001,now+.045);
      click.connect(clickGain);clickGain.connect(this.destinationNode);click.start(now);click.stop(now+.05);

      const length=Math.floor(this.ctx.sampleRate*.42);
      const buffer=this.ctx.createBuffer(1,length,this.ctx.sampleRate);
      const data=buffer.getChannelData(0);
      for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(.42*(1-i/length));
      const noise=this.ctx.createBufferSource();noise.buffer=buffer;
      const filter=this.ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=1650;filter.Q.value=.75;
      const gain=this.ctx.createGain();gain.gain.setValueAtTime(.001,now+.035);gain.gain.linearRampToValueAtTime(.065,now+.06);gain.gain.exponentialRampToValueAtTime(.001,now+.42);
      noise.connect(filter);filter.connect(gain);gain.connect(this.destinationNode);noise.start(now+.035);noise.stop(now+.45);
    }catch(e){}
  }

  playTrolleyWheelPass() {
    if(!this.isAudioReady())return;
    try{
      const now=this.ctx.currentTime;
      const wheel=(t,freq,gainValue)=>{
        const osc=this.ctx.createOscillator(),gain=this.ctx.createGain(),filter=this.ctx.createBiquadFilter();
        osc.type='sawtooth';osc.frequency.setValueAtTime(freq,t);osc.frequency.linearRampToValueAtTime(freq*.72,t+.55);
        filter.type='lowpass';filter.frequency.value=520;
        gain.gain.setValueAtTime(.001,t);
        gain.gain.linearRampToValueAtTime(gainValue,t+.05);
        gain.gain.exponentialRampToValueAtTime(.001,t+.62);
        osc.connect(filter);filter.connect(gain);gain.connect(this.destinationNode);
        osc.start(t);osc.stop(t+.65);
      };
      wheel(now,58,.055);
      wheel(now+.34,52,.05);
      wheel(now+.72,61,.045);
      const clack=(t)=>{
        const osc=this.ctx.createOscillator(),gain=this.ctx.createGain();
        osc.type='triangle';osc.frequency.setValueAtTime(170,t);osc.frequency.exponentialRampToValueAtTime(60,t+.08);
        gain.gain.setValueAtTime(.09,t);gain.gain.exponentialRampToValueAtTime(.001,t+.11);
        osc.connect(gain);gain.connect(this.destinationNode);osc.start(t);osc.stop(t+.12);
      };
      clack(now+.18);clack(now+.52);clack(now+.86);
    }catch(e){}
  }

  playElevatorCableScrape() {
    if(!this.isAudioReady())return;
    try{
      const now=this.ctx.currentTime;
      const osc=this.ctx.createOscillator(),gain=this.ctx.createGain(),filter=this.ctx.createBiquadFilter();
      osc.type='sawtooth';osc.frequency.setValueAtTime(118,now);osc.frequency.linearRampToValueAtTime(72,now+.7);
      filter.type='bandpass';filter.frequency.value=720;filter.Q.value=.55;
      gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(.12,now+.09);gain.gain.exponentialRampToValueAtTime(.001,now+.9);
      osc.connect(filter);filter.connect(gain);gain.connect(this.destinationNode);osc.start(now);osc.stop(now+.92);
    }catch(e){}
  }

  playAmbuBagBurst() {
    if(!this.isAudioReady())return;
    try{
      const now=this.ctx.currentTime;
      const puff=(t)=>{
        const length=Math.floor(this.ctx.sampleRate*.24);
        const buffer=this.ctx.createBuffer(1,length,this.ctx.sampleRate);
        const data=buffer.getChannelData(0);
        for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/length);
        const source=this.ctx.createBufferSource();source.buffer=buffer;
        const filter=this.ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=580;
        const gain=this.ctx.createGain();gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.065,t+.04);gain.gain.exponentialRampToValueAtTime(.001,t+.23);
        source.connect(filter);filter.connect(gain);gain.connect(this.destinationNode);source.start(t);source.stop(t+.25);
      };
      puff(now);puff(now+.42);
    }catch(e){}
  }

  playVentilationCollapse() {
    if(!this.isAudioReady())return;
    try{
      const now=this.ctx.currentTime;
      const length=Math.floor(this.ctx.sampleRate*1.2);
      const buffer=this.ctx.createBuffer(1,length,this.ctx.sampleRate);
      const data=buffer.getChannelData(0);
      for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length);
      const source=this.ctx.createBufferSource();source.buffer=buffer;
      const filter=this.ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.setValueAtTime(900,now);filter.frequency.exponentialRampToValueAtTime(120,now+1.0);
      const gain=this.ctx.createGain();gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(.22,now+.08);gain.gain.exponentialRampToValueAtTime(.001,now+1.15);
      source.connect(filter);filter.connect(gain);gain.connect(this.destinationNode);source.start(now);source.stop(now+1.2);
    }catch(e){}
  }

  playCartWheelRattle() {
    if(!this.isAudioReady())return;
    try{
      const now=this.ctx.currentTime;
      const pulse=(t,freq,gainValue)=>{
        const osc=this.ctx.createOscillator(),gain=this.ctx.createGain(),filter=this.ctx.createBiquadFilter();
        osc.type='triangle';
        osc.frequency.setValueAtTime(freq,t);
        osc.frequency.exponentialRampToValueAtTime(Math.max(45,freq*.42),t+.16);
        filter.type='bandpass';filter.frequency.value=520;filter.Q.value=.55;
        gain.gain.setValueAtTime(.001,t);
        gain.gain.linearRampToValueAtTime(gainValue,t+.025);
        gain.gain.exponentialRampToValueAtTime(.001,t+.22);
        osc.connect(filter);filter.connect(gain);gain.connect(this.destinationNode);
        osc.start(t);osc.stop(t+.24);
      };
      pulse(now,155,.055);
      pulse(now+.19,128,.045);
      pulse(now+.43,172,.05);
      pulse(now+.66,112,.042);
    }catch(e){}
  }

  playTerminalKey() {
    if(!this.isAudioReady())return;
    try{
      const now=this.ctx.currentTime;
      const osc=this.ctx.createOscillator(),gain=this.ctx.createGain(),filter=this.ctx.createBiquadFilter();
      osc.type='square';osc.frequency.setValueAtTime(1750+Math.random()*220,now);osc.frequency.exponentialRampToValueAtTime(620,now+.035);
      filter.type='bandpass';filter.frequency.value=1550;filter.Q.value=.9;
      gain.gain.setValueAtTime(.055,now);gain.gain.exponentialRampToValueAtTime(.001,now+.055);
      osc.connect(filter);filter.connect(gain);gain.connect(this.destinationNode);osc.start(now);osc.stop(now+.06);
    }catch(e){}
  }

  playTerminalFanHold(duration=1.2) {
    if(!this.isAudioReady())return;
    try{
      const now=this.ctx.currentTime,d=Math.max(.25,Number(duration)||1.2);
      const osc=this.ctx.createOscillator(),gain=this.ctx.createGain(),filter=this.ctx.createBiquadFilter();
      osc.type='sawtooth';osc.frequency.setValueAtTime(71,now);
      filter.type='lowpass';filter.frequency.value=210;
      gain.gain.setValueAtTime(.001,now);
      gain.gain.linearRampToValueAtTime(.035,now+.08);
      gain.gain.setValueAtTime(.035,now+Math.max(.1,d-.12));
      gain.gain.exponentialRampToValueAtTime(.001,now+d);
      osc.connect(filter);filter.connect(gain);gain.connect(this.destinationNode);
      osc.start(now);osc.stop(now+d+.03);
    }catch(e){}
  }

  playCameraShutter() {
    if(!this.isAudioReady())return;
    try{
      const now=this.ctx.currentTime;
      const snap=(at,freq,gainValue,duration,type='square')=>{
        const osc=this.ctx.createOscillator(),gain=this.ctx.createGain(),filter=this.ctx.createBiquadFilter();
        osc.type=type;osc.frequency.setValueAtTime(freq,at);osc.frequency.exponentialRampToValueAtTime(Math.max(90,freq*.38),at+duration);
        filter.type='bandpass';filter.frequency.value=Math.max(380,freq*.9);filter.Q.value=1.2;
        gain.gain.setValueAtTime(gainValue,at);gain.gain.exponentialRampToValueAtTime(.001,at+duration);
        osc.connect(filter);filter.connect(gain);gain.connect(this.destinationNode);osc.start(at);osc.stop(at+duration+.01);
      };
      snap(now,1850,.085,.028,'square');
      snap(now+.045,760,.065,.052,'triangle');
      snap(now+.11,1320,.04,.032,'square');
    }catch(e){}
  }

  playClick() {
    if (!this.isAudioReady()) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.connect(gain);
      gain.connect(this.destinationNode);
      osc.start(now);
      osc.stop(now + 0.03);
    } catch (e) {}
  }

  // BufferSources are single-use. Their noise samples can be shared across
  // the shift without sharing envelopes, filters or spatial positions.
  scareNoise(duration,decay=0) {
    const ctx=this.ctx;
    if(this.scareContext!==ctx){
      this.scareContext=ctx;
      this.scareSamples=new Map();
    }
    const key=duration+'/'+decay;
    if(this.scareSamples.has(key))return this.scareSamples.get(key);
    const breath=decay==='breath';
    const rate=breath?24000:(ctx.sampleRate||24000);
    const length=Math.max(1,Math.floor(rate*duration));
    const buffer=ctx.createBuffer(1,length,rate);
    const data=buffer.getChannelData(0);
    for(let i=0;i<length;i++){
      const t=i/length;
      const shape=breath?Math.sin(Math.PI*t)*(.58+.35*Math.sin(i*.00084)):
        decay?Math.exp(-decay*t):1-t;
      data[i]=(Math.random()*2-1)*shape;
    }
    this.scareSamples.set(key,buffer);
    return buffer;
  }

  prepareScareSounds(){
    if(!this.isAudioReady()||!this.ctx.createBuffer)return;
    for(const duration of [.42,.36,.45])this.scareNoise(duration,3.8);
    for(const duration of [.09,.65,.52])this.scareNoise(duration);
    this.scareNoise(.36,3.2);
    this.scareNoise(.96,'breath');
  }

  playBehindFootstepHalt(point=null) {
    if (!this.isAudioReady()) return;
    try {
      const now = this.ctx.currentTime;
      const dest = this.incidentBus(point,.8,.13);
      for (const [offset, f0, f1, level] of [
        [0, 82, 31, 0.11],
        [0.36, 74, 28, 0.13]
      ]) {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f0, now + offset);
        osc.frequency.exponentialRampToValueAtTime(f1, now + offset + 0.11);
        filter.type = 'lowpass';
        filter.frequency.value = 340;
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(level, now + offset + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.16);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        osc.onended = () => { osc.disconnect?.(); filter.disconnect?.(); gain.disconnect?.(); };
        osc.start(now + offset);
        osc.stop(now + offset + 0.17);
      }

      if (typeof this.ctx.createBuffer === 'function' && typeof this.ctx.createBufferSource === 'function') {
        const buf=this.scareNoise(.09);
        const brush = this.ctx.createBufferSource();
        const bFilter = this.ctx.createBiquadFilter();
        const bGain = this.ctx.createGain();
        brush.buffer = buf;
        bFilter.type = 'bandpass';
        bFilter.frequency.value = 950;
        bFilter.Q.value = 1.2;
        bGain.gain.setValueAtTime(0.032, now + 0.42);
        bGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.50);
        brush.connect(bFilter);
        bFilter.connect(bGain);
        bGain.connect(dest);
        brush.onended = () => { brush.disconnect?.(); bFilter.disconnect?.(); bGain.disconnect?.(); };
        brush.start(now + 0.42);
        brush.stop(now + 0.51);
      }

      // Subtle radio squelch click right behind the player's shoulder
      const clickOsc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      clickOsc.type = 'square';
      clickOsc.frequency.setValueAtTime(2150, now + 0.58);
      clickOsc.frequency.exponentialRampToValueAtTime(780, now + 0.61);
      clickGain.gain.setValueAtTime(0.024, now + 0.58);
      clickGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.615);
      clickOsc.connect(clickGain);
      clickGain.connect(dest);
      clickOsc.onended = () => { clickOsc.disconnect?.(); clickGain.disconnect?.(); };
      clickOsc.start(now + 0.58);
      clickOsc.stop(now + 0.62);
    } catch (e) {}
  }

  playJumpScareSting(kind = 'guard', point=null) {
    if (!this.isAudioReady()) return;
    try {
      const now = this.ctx.currentTime;
      const dest = this.incidentBus(point,1.2,1.3);
      let sink = dest;
      let limiter = null;
      if (typeof this.ctx.createDynamicsCompressor === 'function') {
        limiter = this.ctx.createDynamicsCompressor();
        limiter.threshold.value = -10;
        limiter.knee.value = 6;
        limiter.ratio.value = 10;
        limiter.attack.value = 0.002;
        limiter.release.value = 0.16;
        limiter.connect(dest);
        sink = limiter;
      }

      this.duckAmbient(0.16, 1800);

      const dur = kind === 'slam' ? 0.45 : kind === 'flash' ? 0.36 : 0.42;
      // Sub-bass body punch
      const sub = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(kind === 'slam' ? 120 : 98, now);
      sub.frequency.exponentialRampToValueAtTime(kind === 'slam' ? 34 : 30, now + dur * 0.72);
      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(kind === 'slam' ? 0.34 : 0.30, now + 0.008);
      subGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      sub.connect(subGain);
      subGain.connect(sink);
      sub.onended = () => { sub.disconnect?.(); subGain.disconnect?.(); };
      sub.start(now);
      sub.stop(now + dur + 0.02);

      // Dissonant harmonic sting or metallic door rattle
      const tones = kind === 'flash'
        ? [[940, 'sawtooth', 0.085, 0.32], [1318, 'triangle', 0.07, 0.34]]
        : kind === 'slam'
          ? [[210, 'triangle', 0.11, 0.18], [470, 'square', 0.045, 0.14]]
          : [[587, 'sawtooth', 0.095, 0.38], [831, 'triangle', 0.09, 0.40]];

      for (const [freq, type, level, toneDur] of tones) {
        const osc = this.ctx.createOscillator();
        const bp = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(55, freq * (kind === 'slam' ? 0.45 : 0.78)), now + toneDur);
        bp.type = 'bandpass';
        bp.frequency.value = Math.min(2400, freq * 1.15);
        bp.Q.value = kind === 'slam' ? 1.1 : 2.2;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(level, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + toneDur);
        osc.connect(bp);
        bp.connect(gain);
        gain.connect(sink);
        osc.onended = () => { osc.disconnect?.(); bp.disconnect?.(); gain.disconnect?.(); };
        osc.start(now);
        osc.stop(now + toneDur + 0.02);
      }

      if (typeof this.ctx.createBuffer === 'function' && typeof this.ctx.createBufferSource === 'function') {
        const buf=this.scareNoise(dur,3.8);
        const burst = this.ctx.createBufferSource();
        const nFilter = this.ctx.createBiquadFilter();
        const nGain = this.ctx.createGain();
        burst.buffer = buf;
        nFilter.type = kind === 'slam' ? 'lowpass' : 'bandpass';
        nFilter.frequency.value = kind === 'slam' ? 760 : kind === 'flash' ? 2300 : 1680;
        nFilter.Q.value = 1.0;
        nGain.gain.setValueAtTime(0.001, now);
        nGain.gain.linearRampToValueAtTime(kind === 'slam' ? 0.24 : 0.19, now + 0.007);
        nGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
        burst.connect(nFilter);
        nFilter.connect(nGain);
        nGain.connect(sink);
        burst.onended = () => { burst.disconnect?.(); nFilter.disconnect?.(); nGain.disconnect?.(); };
        burst.start(now);
        burst.stop(now + dur + 0.02);
      }

      if (limiter) {
        const cleanupTimer = setTimeout(() => { limiter.disconnect?.(); }, Math.ceil((dur + 0.25) * 1000));
        cleanupTimer.unref?.();
      }
    } catch (e) {}
  }

  playGuardVanishCue(point=null) {
    if (!this.isAudioReady()) return;
    try {
      const now = this.ctx.currentTime;
      const dest = this.incidentBus(point,.45,1.4);
      for (const [offset, f0, f1, level, type, dur] of [
        [0, 1840, 620, 0.032, 'square', 0.04],
        [0.09, 78, 32, 0.045, 'triangle', 0.13]
      ]) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f0, now + offset);
        osc.frequency.exponentialRampToValueAtTime(f1, now + offset + dur);
        gain.gain.setValueAtTime(level, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.0006, now + offset + dur);
        osc.connect(gain);
        gain.connect(dest);
        osc.onended = () => { osc.disconnect?.(); gain.disconnect?.(); };
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.01);
      }
    } catch (e) {}
  }

  playIdentityGlitchCue() {
    if (!this.isAudioReady()) return;
    try {
      const now = this.ctx.currentTime;
      const dest = this.destinationNode;
      // Relay click
      const click = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      click.type = 'square';
      click.frequency.setValueAtTime(1420, now);
      click.frequency.exponentialRampToValueAtTime(340, now + 0.038);
      clickGain.gain.setValueAtTime(0.06, now);
      clickGain.gain.exponentialRampToValueAtTime(0.0006, now + 0.045);
      click.connect(clickGain);
      clickGain.connect(dest);
      click.onended = () => { click.disconnect?.(); clickGain.disconnect?.(); };
      click.start(now);
      click.stop(now + 0.05);

      // CRT / fluorescent ballast pitch drop
      const hum = this.ctx.createOscillator();
      const humFilter = this.ctx.createBiquadFilter();
      const humGain = this.ctx.createGain();
      hum.type = 'sawtooth';
      hum.frequency.setValueAtTime(112, now);
      hum.frequency.exponentialRampToValueAtTime(49, now + 0.48);
      humFilter.type = 'lowpass';
      humFilter.frequency.value = 320;
      humGain.gain.setValueAtTime(0.001, now);
      humGain.gain.linearRampToValueAtTime(0.095, now + 0.03);
      humGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.52);
      hum.connect(humFilter);
      humFilter.connect(humGain);
      humGain.connect(dest);
      hum.onended = () => { hum.disconnect?.(); humFilter.disconnect?.(); humGain.disconnect?.(); };
      hum.start(now);
      hum.stop(now + 0.54);

      if (typeof this.ctx.createBuffer === 'function' && typeof this.ctx.createBufferSource === 'function') {
        const buf=this.scareNoise(.36,3.2);
        const src = this.ctx.createBufferSource();
        const bp = this.ctx.createBiquadFilter();
        const ng = this.ctx.createGain();
        src.buffer = buf;
        bp.type = 'bandpass';
        bp.frequency.value = 1850;
        bp.Q.value = 1.6;
        ng.gain.setValueAtTime(0.001, now + 0.04);
        ng.gain.linearRampToValueAtTime(0.065, now + 0.07);
        ng.gain.exponentialRampToValueAtTime(0.0006, now + 0.40);
        src.connect(bp);
        bp.connect(ng);
        ng.connect(dest);
        src.onended = () => { src.disconnect?.(); bp.disconnect?.(); ng.disconnect?.(); };
        src.start(now + 0.04);
        src.stop(now + 0.41);
      }
    } catch (e) {}
  }

  playThreatApproach(kind = 'patrol', point=null) {
    if (!this.isAudioReady()) return;
    try {
      const now = this.ctx.currentTime;
      const dest = this.incidentBus(point,1.25,kind==='patrol' ? .12 : 1.44);
      if(kind==='breath'){
        const filter=this.ctx.createBiquadFilter(),gain=this.ctx.createGain();
        const voice=this.ctx.createBufferSource(),buf=this.scareNoise(.96,'breath');
        voice.buffer=buf;filter.type='bandpass';filter.frequency.setValueAtTime(1370,now);
        filter.frequency.exponentialRampToValueAtTime(480,now+.91);gain.gain.value=.14;
        voice.connect(filter);filter.connect(gain);gain.connect(dest);
        voice.onended=()=>{voice.disconnect();filter.disconnect();gain.disconnect();};
        voice.start(now);return;
      }
      if (kind === 'run') {
        // Bare feet on a hard floor, each step sooner than the last, and the air it brings along.
        let at = 0;
        for (let i = 0; i < 6; i++) {
          const t = now + at, slap = this.ctx.createBufferSource(), body = this.ctx.createOscillator(), band = this.ctx.createBiquadFilter(), gain = this.ctx.createGain();
          at += .118 - i * .011;
          slap.buffer = this.scareNoise(.06); band.type = 'bandpass'; band.frequency.value = 760 + 90 * (i % 2); band.Q.value = .8;
          body.type = 'triangle'; body.frequency.setValueAtTime(118, t); body.frequency.exponentialRampToValueAtTime(46, t + .07);
          gain.gain.setValueAtTime(.001, t); gain.gain.linearRampToValueAtTime(.10 + .035 * i, t + .006); gain.gain.exponentialRampToValueAtTime(.0008, t + .085);
          slap.connect(band); band.connect(gain); body.connect(gain); gain.connect(dest);
          slap.onended = () => { slap.disconnect?.(); body.disconnect?.(); band.disconnect?.(); gain.disconnect?.(); };
          body.start(t); body.stop(t + .09); slap.start(t); slap.stop(t + .092);
        }
        const wind = this.ctx.createBufferSource(), sweep = this.ctx.createBiquadFilter(), swell = this.ctx.createGain();
        wind.buffer = this.scareNoise(.62, 'breath'); sweep.type = 'bandpass'; sweep.Q.value = .7; sweep.frequency.setValueAtTime(240, now); sweep.frequency.exponentialRampToValueAtTime(1500, now + .52);
        swell.gain.setValueAtTime(.001, now); swell.gain.exponentialRampToValueAtTime(.26, now + .50); swell.gain.exponentialRampToValueAtTime(.001, now + .60);
        wind.connect(sweep); sweep.connect(swell); swell.connect(dest);
        wind.onended = () => { wind.disconnect(); sweep.disconnect(); swell.disconnect(); }; wind.start(now); wind.stop(now + .61);
        return;
      }
      if (kind === 'patrol') {
        for (const offset of [0, 0.42, 0.84]) {
          const t = now + offset;
          const osc = this.ctx.createOscillator();
          const lpf = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(74, t);
          osc.frequency.exponentialRampToValueAtTime(36, t + 0.14);
          lpf.type = 'lowpass';
          lpf.frequency.value = 220;
          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(0.11, t + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.16);
          osc.connect(lpf);
          lpf.connect(gain);
          gain.connect(dest);
          osc.onended = () => { osc.disconnect?.(); lpf.disconnect?.(); gain.disconnect?.(); };
          osc.start(t);
          osc.stop(t + 0.17);
        }
      } else {
        for (const [offset, f0, f1] of [[0, 415, 442], [0.22, 622, 588]]) {
          const t = now + offset;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f0, t);
          osc.frequency.linearRampToValueAtTime(f1, t + 0.28);
          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(0.042, t + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0006, t + 0.30);
          osc.connect(gain);
          gain.connect(dest);
          osc.onended = () => { osc.disconnect?.(); gain.disconnect?.(); };
          osc.start(t);
          osc.stop(t + 0.32);
        }
      }

      if (typeof this.ctx.createBuffer === 'function' && typeof this.ctx.createBufferSource === 'function') {
        const dur=kind==='patrol'?.65:.52;
        const buf=this.scareNoise(dur);
        const src = this.ctx.createBufferSource();
        const bp = this.ctx.createBiquadFilter();
        const ng = this.ctx.createGain();
        src.buffer = buf;
        bp.type = 'bandpass';
        bp.frequency.value = kind === 'patrol' ? 620 : 1680;
        bp.Q.value = kind === 'patrol' ? 1.1 : 2.1;
        ng.gain.setValueAtTime(0.001, now);
        ng.gain.linearRampToValueAtTime(kind === 'patrol' ? 0.055 : 0.068, now + 0.08);
        ng.gain.exponentialRampToValueAtTime(0.0006, now + dur);
        src.connect(bp);
        bp.connect(ng);
        ng.connect(dest);
        src.onended = () => { src.disconnect?.(); bp.disconnect?.(); ng.disconnect?.(); };
        src.start(now);
        src.stop(now + dur + 0.01);
      }
    } catch (e) {}
  }

  // Synthesised cues for the scare library. Each recipe is a list of voices:
  // ['osc', start, type, fromHz, toHz, level, seconds, lowpassHz?]
  // ['noise', start, seconds, filterType, filterHz, q, level]
  playScareCue(kind = 'settle', point = null) {
    if (!this.isAudioReady()) return false;
    const recipe = SCARE_CUES[kind];
    if (!recipe) return false;
    try {
      const now = this.ctx.currentTime;
      const length = Math.max(...recipe.map(v => v[1] + (v[0] === 'osc' ? v[6] : v[2])));
      const dest = this.incidentBus(point, length + .1, 1.2);
      for (const voice of recipe) {
        if (voice[0] === 'osc') {
          const [, start, type, from, to, level, seconds, lowpass] = voice;
          const t = now + start;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(from, t);
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + seconds);
          gain.gain.setValueAtTime(0.0008, t);
          gain.gain.linearRampToValueAtTime(level, t + Math.min(.03, seconds * .25));
          gain.gain.exponentialRampToValueAtTime(0.0006, t + seconds);
          let tail = osc;
          let filter = null;
          if (lowpass) {
            filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = lowpass;
            osc.connect(filter);
            tail = filter;
          }
          tail.connect(gain);
          gain.connect(dest);
          osc.onended = () => { osc.disconnect?.(); filter?.disconnect?.(); gain.disconnect?.(); };
          osc.start(t);
          osc.stop(t + seconds + .02);
        } else if (typeof this.ctx.createBuffer === 'function' && typeof this.ctx.createBufferSource === 'function') {
          const [, start, seconds, filterType, hz, q, level] = voice;
          const t = now + start;
          const src = this.ctx.createBufferSource();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();
          src.buffer = this.scareNoise(seconds);
          filter.type = filterType;
          filter.frequency.value = hz;
          filter.Q.value = q;
          gain.gain.setValueAtTime(0.0008, t);
          gain.gain.linearRampToValueAtTime(level, t + Math.min(.02, seconds * .2));
          gain.gain.exponentialRampToValueAtTime(0.0006, t + seconds);
          src.connect(filter);
          filter.connect(gain);
          gain.connect(dest);
          src.onended = () => { src.disconnect?.(); filter.disconnect?.(); gain.disconnect?.(); };
          src.start(t);
          src.stop(t + seconds + .02);
        }
      }
      return true;
    } catch (e) { return false; }
  }

  playThreatResolve(survived = true) {
    if (!this.isAudioReady()) return;
    try {
      const now = this.ctx.currentTime;
      const dest = this.destinationNode;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      if (survived) {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(164, now + 0.42);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.055, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.44);
        osc.connect(gain);
        gain.connect(dest);
        osc.onended = () => { osc.disconnect?.(); gain.disconnect?.(); };
        osc.start(now);
        osc.stop(now + 0.46);
      } else {
        osc.type = 'square';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(84, now + 0.22);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.23);
        osc.connect(gain);
        gain.connect(dest);
        osc.onended = () => { osc.disconnect?.(); gain.disconnect?.(); };
        osc.start(now);
        osc.stop(now + 0.24);
      }
    } catch (e) {}
  }
}

// Hospital sounds for the staged scares, all synthesised.
const SCARE_CUES = Object.freeze({
  // a tube light failing: ballast buzz and a relay tick
  lightDip: [['osc', 0, 'sawtooth', 118, 96, .05, .22, 900], ['osc', 0, 'square', 2400, 1300, .018, .03], ['noise', 0, .12, 'highpass', 3200, .7, .03]],
  // someone far down the hall: a held low tone under the room
  hum: [['osc', 0, 'sine', 58, 55, .07, 1.9], ['osc', .2, 'sine', 87, 83, .03, 1.6], ['noise', 0, 1.6, 'bandpass', 240, 1.4, .018]],
  // small bare feet on a wet floor, running, very near together
  bareFeet: [0, .085, .165, .24, .31, .375].flatMap((t, i) => [['noise', t, .045, 'bandpass', 1050 + 130 * (i % 2), 1.3, .055 + .012 * i], ['osc', t, 'sine', 168 - 8 * (i % 2), 74, .050 + .010 * i, .055]]),
  // skin and bone against wired glass
  glassThump: [['osc', 0, 'sine', 132, 46, .26, .2], ['osc', 0, 'triangle', 780, 410, .05, .09], ['noise', 0, .08, 'bandpass', 1900, 2.2, .1], ['osc', .13, 'sine', 118, 44, .12, .16]],
  // curtain hooks dragged along a rail
  curtain: [['noise', 0, .34, 'bandpass', 3600, 3.5, .07], ['osc', .02, 'square', 3100, 2500, .016, .05], ['osc', .11, 'square', 2800, 2300, .014, .05], ['osc', .2, 'square', 3300, 2600, .014, .05], ['noise', .1, .4, 'lowpass', 520, .8, .05]],
  // sheet metal shaking in a duct
  ventRattle: [['noise', 0, .5, 'bandpass', 1250, 5, .09], ['osc', 0, 'square', 212, 188, .04, .12, 1400], ['osc', .14, 'square', 236, 190, .04, .12, 1400], ['osc', .29, 'square', 205, 170, .035, .16, 1400], ['osc', 0, 'sine', 64, 48, .08, .5]],
  // castors on vinyl with one dry bearing
  gurneyRoll: [['noise', 0, 1.9, 'bandpass', 380, 1.1, .1], ['osc', .1, 'sine', 1720, 1540, .014, .3], ['osc', .62, 'sine', 1810, 1580, .014, .3], ['osc', 1.15, 'sine', 1690, 1500, .012, .3], ['osc', 0, 'triangle', 72, 60, .05, 1.8, 260]],
  wheelSqueak: [['osc', 0, 'sine', 1460, 1980, .03, .42], ['osc', .05, 'sine', 2930, 3890, .008, .34], ['noise', 0, .5, 'bandpass', 420, 1.3, .03]],
  // a lift full of people breathing in together
  crowd: [['noise', 0, 1.3, 'bandpass', 620, 1.6, .12], ['noise', .1, 1.1, 'bandpass', 1450, 2.4, .05], ['osc', 0, 'sawtooth', 98, 92, .05, 1.3, 420], ['osc', 0, 'sawtooth', 104, 110, .04, 1.3, 420]],
  // an old bell-set handset, two rings
  phoneRing: [['osc', 0, 'square', 1180, 1180, .03, .46, 2600], ['osc', 0, 'square', 1490, 1490, .026, .46, 2600], ['osc', .9, 'square', 1180, 1180, .03, .46, 2600], ['osc', .9, 'square', 1490, 1490, .026, .46, 2600], ['osc', 1.9, 'square', 2100, 600, .03, .04]],
  // a voice squeezed through a telephone line: three vowel-shaped syllables
  ownVoice: [['osc', 0, 'sawtooth', 142, 128, .06, .34, 1100], ['noise', 0, .3, 'bandpass', 760, 6, .05], ['osc', .42, 'sawtooth', 150, 118, .06, .4, 1500], ['noise', .42, .36, 'bandpass', 1180, 6, .05], ['osc', .95, 'sawtooth', 133, 104, .06, .62, 900], ['noise', .95, .6, 'bandpass', 540, 5, .05], ['noise', 0, 1.7, 'highpass', 2600, .7, .012]],
  // the floor breaker dropping out
  breaker: [['osc', 0, 'sine', 92, 30, .3, .34], ['osc', 0, 'square', 640, 180, .07, .05], ['noise', 0, .09, 'lowpass', 900, .8, .14], ['osc', .05, 'sawtooth', 120, 38, .05, 1.1, 300]],
  // bare feet running past in the dark
  runPast: [0, .17, .33, .48, .62, .75, .87, .98].flatMap((t, i) => [['osc', t, 'triangle', 96 - i * 3, 40, .05 + .012 * Math.min(i, 7 - i), .09, 420], ['noise', t, .05, 'bandpass', 1500, 1.2, .022]]),
  // a wet breath in, right at the ear
  nearFace: [['noise', 0, .52, 'bandpass', 2100, 2.6, .15], ['osc', 0, 'sawtooth', 310, 790, .05, .4, 2400], ['osc', .02, 'sawtooth', 329, 836, .04, .38, 2400]],
  // attention pulled sideways, rising
  swell: [['osc', 0, 'sine', 196, 233, .035, 1.1], ['osc', 0, 'sine', 207, 247, .03, 1.1], ['noise', 0, 1.1, 'bandpass', 900, 3, .02]],
  // the room coming back
  settle: [['osc', 0, 'sine', 174, 146, .03, .9], ['noise', 0, .8, 'lowpass', 300, .7, .02]]
});

export const soundManager = new SoundManager();
