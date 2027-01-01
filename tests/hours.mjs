// Runs a game until the clock shows this hour, for tasks that can only begin then.
import * as colony from '../src/colony.js';

export function untilHour(program, hour, each = () => {}) {
  const day = Math.floor(colony.clockNow() / 24),
    goal = (colony.hourNow() < hour ? day : day + 1) * 24 + hour;
  while (colony.clockNow() < goal) {
    program.step();
    each();
  }
}
