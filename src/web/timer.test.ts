import { expect, it } from "vitest";
import { advanceTimer, displayedSeconds, fmt } from "./timer";

const started = () => ({ duration: 300, elapsed: 0, at: 0, paused: false });

it("accounts for speed changes without changing time already counted", () => {
  const clock = started();
  advanceTimer(clock, 2000, true);
  advanceTimer(clock, 4500, false);
  expect(clock.elapsed).toBe(62.5);
  expect(fmt(displayedSeconds(clock))).toBe("03:58");
});

it("finishes once, even after a delayed tick and repeated checks", () => {
  const clock = started();
  expect(advanceTimer(clock, 65000, true)).toBe(true);
  expect(clock.elapsed).toBe(300);
  expect(clock.paused).toBe(true);
  expect(advanceTimer(clock, 66000, true)).toBe(false);
  expect(fmt(displayedSeconds(clock))).toBe("00:00");
});

it("measurement counts whole seconds and never expires", () => {
  const clock = { ...started(), duration: 0 };
  expect(advanceTimer(clock, 123456, false)).toBe(false);
  expect(advanceTimer(clock, 123000, false)).toBe(false);
  expect(displayedSeconds(clock)).toBe(123);
  expect(fmt(displayedSeconds(clock))).toBe("02:03");
});
