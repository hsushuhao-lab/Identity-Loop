// ComfortPanel.js - The comfort controls as settings rows, for any settings surface.
import { COMFORT_FIELDS, comfort as sharedComfort } from './ComfortSettings.js';

const rows = skip => COMFORT_FIELDS.filter(field => !skip.includes(field.key));

// Markup for the rows. Ids are `${prefix}-${key}` so two surfaces can coexist.
export function comfortRowsHtml({ prefix = 'comfort', skip = [] } = {}) {
  return rows(skip).map(field => {
    const id = `${prefix}-${field.key}`;
    if (field.type === 'range') {
      return `<label>${field.label} <span id="${id}-value"></span><input type="range" id="${id}" min="${field.min}" max="${field.max}" step="${field.step}"></label>`;
    }
    if (field.type === 'select') {
      const options = field.options.map(([value, text]) => `<option value="${value}">${text}</option>`).join('');
      return `<label>${field.label} <select id="${id}" aria-label="${field.label}">${options}</select></label>`;
    }
    return `<label><input type="checkbox" id="${id}">${field.label}</label>`;
  }).join('\n      ');
}

// Bind rows already present under `root` to the store. Surfaces built from
// the same store stay in step with each other.
export function bindComfortControls(root, { comfort = sharedComfort, prefix = 'comfort', skip = [] } = {}) {
  const sync = [];
  for (const field of rows(skip)) {
    const input = root.querySelector(`#${prefix}-${field.key}`);
    if (!input) continue;
    if (field.type === 'range') {
      const value = root.querySelector(`#${prefix}-${field.key}-value`);
      const show = () => {
        input.value = String(comfort.get(field.key));
        if (value) value.textContent = comfort.get(field.key) + (field.unit || '');
      };
      input.addEventListener('input', () => { comfort.set(field.key, Number(input.value)); show(); });
      sync.push(show);
    } else if (field.type === 'select') {
      input.addEventListener('change', () => comfort.set(field.key, input.value));
      sync.push(() => { input.value = comfort.get(field.key); });
    } else {
      input.addEventListener('change', () => comfort.set(field.key, input.checked));
      sync.push(() => { input.checked = Boolean(comfort.get(field.key)); });
    }
  }
  const refresh = () => { for (const show of sync) show(); };
  refresh();
  return { refresh, dispose: comfort.subscribe(refresh) };
}
