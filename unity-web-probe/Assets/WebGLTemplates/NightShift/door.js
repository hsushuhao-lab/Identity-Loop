const canvas = document.getElementById('unity-canvas');
const action = document.getElementById('action');
const verb = document.getElementById('verb');
const statusLine = document.getElementById('status');
const retry = document.getElementById('retry');
let player;
let frameReady = false;
let audio;

function showLoadError(error) {
  console.error('Unity Web startup failed', error);
  statusLine.textContent = '場景載入失敗，請重試。';
  action.hidden = true;
  retry.hidden = false;
}

retry.onclick = () => location.reload();

function connectPlayer(instance) {
  player = instance;
  enableWhenReady();
}

function enableWhenReady() {
  // The loader and the first rendered Unity frame can finish in either order.
  if (!player || !frameReady) return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    statusLine.textContent = '門已關上';
    action.hidden = false;
    action.disabled = false;
    document.body.dataset.door = 'closed';
    performance.mark('trial:ready');
  }));
}

function playLatch() {
  if (!audio) return;
  const tone = audio.createOscillator();
  const gain = audio.createGain();
  const now = audio.currentTime;
  tone.type = 'triangle';
  tone.frequency.setValueAtTime(470, now);
  tone.frequency.exponentialRampToValueAtTime(78, now + .09);
  gain.gain.setValueAtTime(.16, now);
  gain.gain.exponentialRampToValueAtTime(.0001, now + .13);
  tone.connect(gain).connect(audio.destination);
  tone.start(now);
  tone.stop(now + .14);
}

window.reportDoorState = state => {
  if (!frameReady) {
    frameReady = true;
    enableWhenReady();
    return;
  }
  if (state === 1) {
    action.disabled = true;
    document.body.dataset.door = 'moving';
    statusLine.textContent = verb.textContent === '開門' ? '正在開門…' : '正在關門…';
    playLatch();
    return;
  }
  const open = state === 2;
  document.body.dataset.door = open ? 'open' : 'closed';
  statusLine.textContent = open ? '門已開啟' : '門已關上';
  verb.textContent = open ? '關門' : '開門';
  action.disabled = false;
};

function useDoor(method, point) {
  if (action.disabled || action.hidden) return;
  if (window.AudioContext) {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(console.warn);
  }
  if (point) player.SendMessage('Door', method, JSON.stringify(point));
  else player.SendMessage('Door', method);
}

action.onclick = () => useDoor('Toggle');
window.addEventListener('keydown', event => {
  if (event.code !== 'KeyE' || event.repeat || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
  useDoor('Toggle');
}, true);
let tap;
canvas.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || action.disabled) return;
  canvas.setPointerCapture(event.pointerId);
  tap = { id: event.pointerId, x: event.clientX, y: event.clientY };
});
canvas.addEventListener('lostpointercapture', event => {
  if (tap?.id === event.pointerId) tap = null;
});
canvas.addEventListener('pointermove', event => {
  if (tap?.id === event.pointerId && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) > 10) tap = null;
});
canvas.addEventListener('pointerup', event => {
  if (tap?.id !== event.pointerId) return;
  tap = null;
  const rect = canvas.getBoundingClientRect();
  useDoor('TryHit', {
    x: (event.clientX - rect.left) / rect.width,
    y: 1 - (event.clientY - rect.top) / rect.height
  });
});
