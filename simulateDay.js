const { allocateToken } = require("../services/tokenAllocator");
const PRIORITY = require("../services/priority");

const slot = {
  capacity: 10,
  overbookLimit: 2,
  confirmed: [],
  waiting: []
};

function createToken(id, priority) {
  return { id, priority, status: "NEW" };
}

// Online bookings
for (let i = 1; i <= 8; i++) {
  allocateToken(slot, createToken(`ONLINE_${i}`, PRIORITY.ONLINE));
}

// Walk-ins
allocateToken(slot, createToken("WALKIN_1", PRIORITY.WALK_IN));
allocateToken(slot, createToken("WALKIN_2", PRIORITY.WALK_IN));

// Paid priority
allocateToken(slot, createToken("PAID_1", PRIORITY.PAID_PRIORITY));

// Emergency
allocateToken(slot, createToken("EMERGENCY_1", PRIORITY.EMERGENCY));

console.log("Confirmed:", slot.confirmed.map(t => t.id));
console.log("Waiting:", slot.waiting.map(t => t.id));
