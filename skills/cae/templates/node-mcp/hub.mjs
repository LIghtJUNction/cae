// EventHub: a sequenced ring buffer with awaitable waits.
// Adapters publish() events from hooks, patches, protocol callbacks or state diffing.

export class EventHub {
  constructor(capacity = 512) {
    this.capacity = capacity;
    this.seq = 0;
    this.buffer = [];
    this.waiters = new Set();
  }

  publish(type, data = {}) {
    const event = { seq: ++this.seq, type, time: Date.now(), ...data };
    this.buffer.push(event);
    if (this.buffer.length > this.capacity) this.buffer.splice(0, this.buffer.length - this.capacity);
    for (const w of [...this.waiters]) {
      if (event.seq > w.from && matches(w.types, type)) w.resolve({ event, seq: this.seq });
    }
    return event;
  }

  since(seq = 0, types = [], limit = 50) {
    return this.buffer.filter((e) => e.seq > seq && matches(types, e.type)).slice(0, limit);
  }

  // Resolves with the first matching event after `from`, or { event: null, timeout: true }.
  wait(types = ["*"], { from = this.seq, timeoutMs = 60000 } = {}) {
    const existing = this.buffer.find((e) => e.seq > from && matches(types, e.type));
    if (existing) return Promise.resolve({ event: existing, seq: this.seq });
    return new Promise((resolve) => {
      const waiter = { types, from, resolve: (r) => finish(r) };
      const timer = setTimeout(() => finish({ event: null, timeout: true, seq: this.seq }), timeoutMs);
      const finish = (r) => {
        clearTimeout(timer);
        this.waiters.delete(waiter);
        resolve(r);
      };
      this.waiters.add(waiter);
    });
  }
}

function matches(types, type) {
  const list = [].concat(types ?? []);
  return list.length === 0 || list.some((t) => t === "*" || t === type);
}
