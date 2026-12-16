type Listener = (count: number) => void;

let pending = 0;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((fn) => fn(pending));
}

export function startLoad() {
  pending += 1;
  emit();
}

export function endLoad() {
  pending = Math.max(0, pending - 1);
  emit();
}

export function subscribeLoading(fn: Listener) {
  listeners.add(fn);
  fn(pending);
  return () => {
    listeners.delete(fn);
  };
}
