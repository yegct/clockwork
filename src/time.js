// time.js — the single clock of the demo.
//
// Time base S0: seconds-since-midnight of the machine's local Date at load,
// overridable by the URL parameter `time=HH:MM[:SS]` or plain seconds
// (a test and preview hook; there is no in-page way to set the time).
// The displayed time is S = S0 + simTime. Everything time-based (hands,
// later beats, pendulum, gears) is a pure function of S, so the mechanism
// cannot drift and step() is exact.

const TWO_PI = Math.PI * 2;
const SECONDS_PER_HOUR = 3600;
const SECONDS_PER_TWELVE_HOURS = 43200;

/**
 * Parse a `time=` parameter: "HH:MM", "HH:MM:SS" or plain seconds since
 * midnight. Returns the value in seconds, or null when absent/unparsable
 * (the caller then falls back to the local Date).
 */
export function parseTimeParam(raw) {
  if (raw == null) return null;
  const s = String(raw).trim();
  const hms = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/.exec(s);
  if (hms) {
    const h = Number(hms[1]);
    const m = Number(hms[2]);
    const sec = hms[3] === undefined ? 0 : Number(hms[3]);
    if (m > 59 || sec > 59) return null;
    return h * 3600 + m * 60 + sec;
  }
  if (/^\d+(?:\.\d+)?$/.test(s)) return Number(s);
  return null;
}

/** Seconds since local midnight for a Date (fractional part = ms). */
export function localSecondsSinceMidnight(date) {
  return (
    date.getHours() * 3600 +
    date.getMinutes() * 60 +
    date.getSeconds() +
    date.getMilliseconds() / 1000
  );
}

// Hand angles in radians about +z. Positive rotation is counter-clockwise
// as seen from the front, so the clockwise hands are negative and their
// magnitude grows with time. UNWRAPPED: the magnitude grows without bound
// (never reduced mod 2π), so step(3600) shows exactly one full revolution
// of the minute hand as a Δ of −2π.
export function minuteAngle(S) {
  return (-TWO_PI * S) / SECONDS_PER_HOUR; // one revolution per hour
}

export function hourAngle(S) {
  return (-TWO_PI * S) / SECONDS_PER_TWELVE_HOURS; // one per twelve hours
}

// The second hand STEPS (t014): it moves exactly one second's worth at each
// whole-second crossing of S — the escapement's beat — so its angle is a pure
// function of the beat count floor(S): one revolution per minute, unwrapped
// like the other hands, nothing accumulating, step() exact.
export function secondAngle(S) {
  return (-TWO_PI * Math.floor(S)) / 60; // one revolution per minute, stepped
}

/**
 * The clock: owns the time base and the simulation time. Under harness=1
 * only advance() moves time (via step()); otherwise main.js sets it from
 * the wall clock each frame.
 */
export function createClock(params) {
  const override = parseTimeParam(params.get('time'));
  const timeBase =
    override !== null ? override : localSecondsSinceMidnight(new Date());

  let simTime = 0; // seconds since load

  return {
    timeBase,
    get simTime() {
      return simTime;
    },
    advance(seconds) {
      simTime += seconds;
    },
    setSimTime(seconds) {
      simTime = seconds;
    },
    /** Displayed time: seconds-since-midnight, S = S0 + t. */
    get now() {
      return timeBase + simTime;
    },
    /** Hand angles (radians, unwrapped, clockwise-negative). */
    hands() {
      const S = this.now;
      return {
        minute: minuteAngle(S),
        hour: hourAngle(S),
        second: secondAngle(S),
      };
    },
  };
}