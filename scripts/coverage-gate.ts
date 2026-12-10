/**
 * A coverage floor for the domain layer, so coverage can only go up.
 *
 * Bun has no threshold flag: the suite's coverage table is read here and
 * compared with the floors. Only `src/lib` is measured: component and
 * integration specs import whole UI trees, which would move the denominator
 * without saying anything about the domain. Floors sit a little under the
 * figure of the day and are overridable from the environment.
 */
const MIN_LINES = Number(process.env.COVERAGE_MIN_LINES ?? 86);
const MIN_FUNCS = Number(process.env.COVERAGE_MIN_FUNCS ?? 85);

const run = Bun.spawnSync(
  ["bun", "test", "src/lib", "--isolate", "--coverage"],
  {
    stdout: "pipe",
    stderr: "pipe",
  },
);
const output = `${run.stdout.toString()}\n${run.stderr.toString()}`;
process.stdout.write(output);

if (run.exitCode !== 0) {
  process.exit(run.exitCode ?? 1);
}

const row = output
  .split("\n")
  .find((line) => line.trim().startsWith("All files"));
if (!row) {
  console.error("coverage-gate: the coverage table is missing");
  process.exit(1);
}

const cells = row.split("|").map((cell) => cell.trim());
const funcs = Number.parseFloat(cells[1] ?? "");
const lines = Number.parseFloat(cells[2] ?? "");

if (!Number.isFinite(funcs) || !Number.isFinite(lines)) {
  console.error(`coverage-gate: unreadable row: ${row}`);
  process.exit(1);
}

console.log(
  `\ncoverage-gate: ${lines}% lines (floor ${MIN_LINES}), ${funcs}% functions (floor ${MIN_FUNCS})`,
);

if (lines < MIN_LINES || funcs < MIN_FUNCS) {
  process.exit(1);
}
