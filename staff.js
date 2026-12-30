const byId = (id) => document.getElementById(id);
let editingId = null;

byId('login').addEventListener('submit', (event) => {
  event.preventDefault();
  byId('login').hidden = true;
  byId('panel').hidden = false;
  renderSlots();
  renderPending();
});

byId('slotForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const date = byId('date').value;
  const time = byId('time').value;
  const slots = loadSlots();
  if (slots.some((s) => s.date === date && s.time === time && s.id !== editingId)) {
    byId('slotError').textContent = 'Khung giờ này đã có.';
    return;
  }
  if (editingId) Object.assign(slots.find((s) => s.id === editingId), { date, time });
  else slots.push({ id: crypto.randomUUID(), date, time });
  saveSlots(slots);
  editingId = null;
  byId('saveSlot').textContent = 'Thêm khung giờ';
  byId('slotError').textContent = '';
  event.target.reset();
  renderSlots();
});

function renderSlots() {
  const slots = loadSlots().sort((a, b) => slotLabel(a).localeCompare(slotLabel(b)));
  byId('slots').replaceChildren(...slots.map((slot) => {
    const item = document.createElement('li');
    item.append(slotLabel(slot) + ' ', button('Sửa', () => edit(slot)), ' ', button('Xóa', () => remove(slot.id)));
    return item;
  }));
}

function button(text, onClick) {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = text;
  element.addEventListener('click', onClick);
  return element;
}

function edit(slot) {
  editingId = slot.id;
  byId('date').value = slot.date;
  byId('time').value = slot.time;
  byId('saveSlot').textContent = 'Lưu khung giờ';
}

function remove(id) {
  saveSlots(loadSlots().filter((s) => s.id !== id));
  renderSlots();
}

function renderPending() {
  const slots = new Map(loadSlots().map((s) => [s.id, s]));
  const pending = loadBookings().filter((b) => b.status === 'pending');
  byId('noPending').textContent = pending.length ? '' : 'Không có lịch hẹn nào đang chờ.';
  byId('pending').replaceChildren(...pending.map((booking) => {
    const item = document.createElement('li');
    const slot = slots.get(booking.slotId);
    item.append(`${booking.name} - ${booking.phone} - ${slot ? slotLabel(slot) : 'khung giờ đã xóa'} `,
      button('Xác nhận', () => confirmBooking(booking.id)));
    return item;
  }));
}

function confirmBooking(id) {
  saveBookings(loadBookings().map((b) => (b.id === id ? { ...b, status: 'confirmed' } : b)));
  renderPending();
}
