// TitleSettings.js - Settings reachable from the title screen, before the first scare.
// Every value is written to the same storage the in-game drawer reads on start.
import '../player/comfort.css';
import { soundManager } from '../audio/SoundManager.js';
import { QUALITY_PRESETS } from '../art/QualitySettings.js';
import { comfort } from '../player/ComfortSettings.js';
import { comfortRowsHtml, bindComfortControls } from '../player/ComfortPanel.js';

const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* private mode */ } };

let dialog = null;

function build() {
  dialog = document.createElement('dialog');
  dialog.id = 'title-settings';
  dialog.setAttribute('aria-labelledby', 'title-settings-heading');
  const coarse = globalThis.matchMedia?.('(pointer: coarse)').matches ?? false;
  const quality = Object.entries(QUALITY_PRESETS).map(([key, preset]) => `<option value="${key}">${preset.label}</option>`).join('');
  dialog.innerHTML = `<form method="dialog">
      <h2 id="title-settings-heading">設定</h2>
      <p>夜班裡有突發驚嚇、閃爍的燈和追逐。怕閃光或容易心悸，先在這裡關掉；守則和劇情不受影響。</p>
      <label><input type="checkbox" id="title-scares">突發驚嚇與閃燈</label>
      <label>音量 <span id="title-volume-value"></span><input type="range" id="title-volume" min="0" max="1" step="0.05"></label>
      <label>視角靈敏度 <span id="title-sensitivity-value"></span><input type="range" id="title-sensitivity" min="0.5" max="2.0" step="0.1"></label>
      <label>畫質 <select id="title-quality" aria-label="畫質模式">${quality}</select></label>
      <p class="comfort-group">舒適與防暈</p>
      <p>預設已關閉鏡頭起伏與震動。還是頭暈的話，把視野再調寬一點，並保留準星。</p>
      ${comfortRowsHtml({ prefix: 'title-comfort' })}
      <footer>
        <button type="button" id="title-comfort-reset">恢復舒適預設</button>
        <button type="submit" value="done">完成</button>
      </footer>
    </form>`;
  const $ = id => dialog.querySelector('#' + id);

  const scares = $('title-scares');
  scares.checked = read('rounds-scares') !== 'false';
  scares.addEventListener('change', () => write('rounds-scares', String(scares.checked)));

  const volume = $('title-volume'), volumeValue = $('title-volume-value');
  const showVolume = () => { volumeValue.textContent = Math.round(Number(volume.value) * 100) + '%'; };
  volume.value = String(Math.max(0, Math.min(1, Number(soundManager.masterVolume ?? 0.85))));
  showVolume();
  volume.addEventListener('input', () => { soundManager.setMasterVolume(Number(volume.value)); showVolume(); });

  const sensitivity = $('title-sensitivity'), sensitivityValue = $('title-sensitivity-value');
  const saved = Number(read('IdentityLoop_LookSensitivity_v1'));
  sensitivity.value = String(Number.isFinite(saved) && saved >= 0.4 && saved <= 2.5 ? saved : 1);
  const showSensitivity = () => { sensitivityValue.textContent = Number(sensitivity.value).toFixed(1) + 'x'; };
  showSensitivity();
  sensitivity.addEventListener('input', () => { write('IdentityLoop_LookSensitivity_v1', String(Number(sensitivity.value))); showSensitivity(); });

  const select = $('title-quality');
  const stored = read('IdentityLoop_Quality_v1');
  select.value = QUALITY_PRESETS[stored] ? stored : coarse ? 'performance' : 'quality';
  select.addEventListener('change', () => write('IdentityLoop_Quality_v1', select.value));

  bindComfortControls(dialog, { comfort, prefix: 'title-comfort' });
  $('title-comfort-reset').addEventListener('click', () => comfort.reset());
  // The title menu makes the rest of the page inert, so the dialog lives beside it.
  (document.getElementById('asset-loading-mask') || document.body).append(dialog);
  return dialog;
}

export function openTitleSettings(onClose) {
  const panel = dialog?.isConnected ? dialog : build();
  panel.addEventListener('close', () => onClose?.(), { once: true });
  panel.showModal();
  return panel;
}
