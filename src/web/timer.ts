type Timer = {
  duration: number;
  elapsed: number;
  at: number;
  paused: boolean;
};

// Account for the previous speed before toggling. Throttled tabs can skip ticks.
export function advanceTimer(clock: Timer, now: number, fast: boolean): boolean {
  if (clock.paused || now <= clock.at) return false;
  clock.elapsed += ((now - clock.at) * (fast ? 30 : 1)) / 1000;
  clock.at = now;
  if (!clock.duration || clock.elapsed < clock.duration) return false;
  clock.elapsed = clock.duration;
  clock.paused = true;
  return true;
}

export function displayedSeconds(clock: Timer) {
  return clock.duration ? Math.ceil(clock.duration - clock.elapsed) : Math.floor(clock.elapsed);
}

export function fmt(s: number) {
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}
