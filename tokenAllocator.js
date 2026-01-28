function allocateToken(slot, token) {
  const confirmed = slot.confirmed;
  const waiting = slot.waiting;

  if (confirmed.length < slot.capacity) {
    confirmed.push(token);
    token.status = "CONFIRMED";
    return;
  }

  if (confirmed.length < slot.capacity + slot.overbookLimit) {
    confirmed.sort((a, b) => a.priority - b.priority);
    if (token.priority > confirmed[0].priority) {
      const bumped = confirmed.shift();
      bumped.status = "WAITING";
      waiting.push(bumped);
      confirmed.push(token);
      token.status = "CONFIRMED";
      return;
    }
  }

  token.status = "WAITING";
  waiting.push(token);
}

module.exports = { allocateToken };
