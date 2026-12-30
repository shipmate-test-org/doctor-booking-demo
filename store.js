// Demo data lives in this browser only; there is no server.
const SLOTS_KEY = 'clinic.slots';
const loadSlots = () => JSON.parse(localStorage.getItem(SLOTS_KEY) || '[]');
const saveSlots = (slots) => localStorage.setItem(SLOTS_KEY, JSON.stringify(slots));
const BOOKINGS_KEY = 'clinic.bookings';
const loadBookings = () => JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '[]');
const saveBookings = (bookings) => localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
const isBooked = (slotId) => loadBookings().some((b) => b.slotId === slotId && b.status !== 'cancelled');
const slotLabel = (slot) => `${slot.date} lúc ${slot.time}`;
