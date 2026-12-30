const byId = (id) => document.getElementById(id);
const openSlots = () => loadSlots().filter((s) => !isBooked(s.id)).sort((a, b) => slotLabel(a).localeCompare(slotLabel(b)));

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

function renderSlotChoices() {
  byId('slot').replaceChildren(...openSlots().map((slot) => new Option(slotLabel(slot), slot.id)));
}

const TWO_HOURS = 2 * 60 * 60 * 1000;
let cancellingId = null;

const startsAt = (slot) => new Date(`${slot.date}T${slot.time}`).getTime();
const canCancel = (slot) => startsAt(slot) - Date.now() >= TWO_HOURS;

function renderMyBookings() {
  const slots = new Map(loadSlots().map((s) => [s.id, s]));
  const mine = loadBookings().filter((b) => b.status !== 'cancelled' && slots.has(b.slotId));
  byId('myBookings').replaceChildren(...mine.map((booking) => {
    const slot = slots.get(booking.slotId);
    const item = document.createElement('li');
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'Hủy lịch';
    cancel.addEventListener('click', () => askToCancel(booking.id, slot));
    item.append(slotLabel(slot) + ' ', cancel);
    return item;
  }));
}

function askToCancel(id, slot) {
  const allowed = canCancel(slot);
  cancellingId = allowed ? id : null;
  byId('cancelForm').hidden = !allowed;
  byId('cancelNotice').textContent = allowed ? '' : 'Không thể hủy lịch khi còn dưới 2 giờ trước giờ hẹn.';
}

byId('cancelForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const reason = byId('reason').value.trim();
  saveBookings(loadBookings().map((b) => (b.id === cancellingId ? { ...b, status: 'cancelled', reason } : b)));
  event.target.reset();
  event.target.hidden = true;
  byId('bookingDone').textContent = '';
  byId('cancelNotice').textContent = 'Đã hủy lịch thành công.';
  render();
});

const STATUS_LABELS = { pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận', cancelled: 'Đã hủy' };
let historyPhone = '';

function renderHistory() {
  if (!historyPhone) return;
  const slots = new Map(loadSlots().map((s) => [s.id, s]));
  const found = loadBookings().filter((b) => b.phone === historyPhone);
  byId('noHistory').textContent = found.length ? '' : 'Số này chưa có lịch hẹn nào.';
  byId('historyList').replaceChildren(...found.map((booking) => {
    const item = document.createElement('li');
    const slot = slots.get(booking.slotId);
    item.textContent = `${slot ? slotLabel(slot) : 'khung giờ đã xóa'} - ${STATUS_LABELS[booking.status]}`;
    return item;
  }));
}

byId('history').addEventListener('submit', (event) => {
  event.preventDefault();
  historyPhone = byId('historyPhone').value;
  renderHistory();
});

function render() {
  renderHistory();
  renderOpenSlots();
  renderSlotChoices();
  renderMyBookings();
}

byId('booking').addEventListener('submit', (event) => {
  event.preventDefault();
  const slotId = byId('slot').value;
  byId('bookingDone').textContent = '';
  // Re-read storage: another tab may have taken the slot since this page was drawn.
  if (isBooked(slotId)) {
    byId('bookingError').textContent = 'Khung giờ này đã có người đặt, vui lòng chọn giờ khác.';
    render();
    return;
  }
  const booking = { id: crypto.randomUUID(), slotId, name: byId('name').value.trim(), phone: byId('phone').value, status: 'pending' };
  saveBookings([...loadBookings(), booking]);
  byId('bookingError').textContent = '';
  byId('bookingDone').textContent = 'Đã gửi. Lịch hẹn đang chờ nhân viên y tế xác nhận.';
  event.target.reset();
  render();
});

byId('day').addEventListener('change', renderOpenSlots);
render();
