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

function render() {
  renderOpenSlots();
  renderSlotChoices();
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
