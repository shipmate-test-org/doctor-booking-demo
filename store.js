// Demo data lives in this browser only; there is no server.
const SLOTS_KEY = 'clinic.slots';
const loadSlots = () => JSON.parse(localStorage.getItem(SLOTS_KEY) || '[]');
const saveSlots = (slots) => localStorage.setItem(SLOTS_KEY, JSON.stringify(slots));
const slotLabel = (slot) => `${slot.date} lúc ${slot.time}`;
