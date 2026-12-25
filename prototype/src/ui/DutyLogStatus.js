// Presentation only. Completion comes from GameState or the story, never from the log UI.
// story: the roster opened by the sign-in beat. Only then is the reminder about the
// keys shown, and what earlier shifts left on the same line (earlier: how many).
export function renderDutyLogStatus(modal, { signed = false, itemsCollected = false, story = false, earlier = 0, fresh = false } = {}) {
  const row = modal?.querySelector('.log-table tbody tr:not(.earlier-shift)');
  const signature = row?.querySelector('.signature-font');
  const status = row?.querySelector('.status-tag');
  const items = row?.querySelectorAll('td')[4];
  const button = modal?.querySelector('#btn-sign-log');
  if (signature) signature.textContent = signed ? (story ? '值班醫師' : '值班醫師（已簽）') : story ? '＿＿＿＿' : '值班醫師（待簽）';
  if (status) status.textContent = signed ? '已完成簽到' : '簽章就緒';
  if (items) items.textContent = itemsCollected ? '4F 值班室鑰匙與感應卡（已領取）' : story && signed ? '鑰匙、感應卡：待領（旁邊的值班櫃）' : '4F 值班室（待自 316 值班櫃領取）';
  if (button) {
    button.disabled = signed && !story;
    button.textContent = signed ? (story ? '收起名冊　E' : '已完成簽署') : story ? '✍️ 簽名並加蓋值班到勤章　E' : '✍️ 簽名並加蓋值班到勤章';
  }
  if (!modal?.dataset) return;
  modal.dataset.story = story ? (signed ? 'signed' : 'open') : '';
  modal.classList.toggle('signing', story && signed && fresh);
  const close = modal.querySelector('#btn-close-log'), reminder = modal.querySelector('#log-key-reminder');
  if (close) close.hidden = story;
  if (reminder) reminder.hidden = !(story && signed && !itemsCollected);
  if (!fresh && row?.parentNode) {
    for (const old of row.parentNode.querySelectorAll('.earlier-shift')) old.remove();
    for (let i = 0; story && i < earlier; i++) {
      const line = row.cloneNode(true);
      line.className = 'earlier-shift';
      line.querySelector('.signature-font').textContent = '值班醫師';
      line.querySelectorAll('td')[4].textContent = '—';
      line.querySelector('.status-tag').textContent = '未簽退';
      row.parentNode.insertBefore(line, row);
    }
  }
}
