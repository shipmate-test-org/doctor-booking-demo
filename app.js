const byId = (id) => document.getElementById(id);
const openSlots = () => loadSlots().sort((a, b) => slotLabel(a).localeCompare(slotLabel(b)));

function renderOpenSlots() {
  const day = byId('day').value;
  const slots = openSlots().filter((s) => !day || s.date === day);
  byId('noSlots').textContent = slots.length ? '' : day ? 'Ngày này không có lịch khám.' : 'Hiện không có lịch khám.';
  byId('openSlots').replaceChildren(...slots.map((slot) => {
    const item = document.createElement('li');
    item.textContent = slotLabel(slot);
    return item;
  }));
}

byId('day').addEventListener('change', renderOpenSlots);
renderOpenSlots();
