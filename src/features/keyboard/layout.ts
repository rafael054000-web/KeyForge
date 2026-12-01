/**
 * 75% layout described in keyboard units (1u = 19.05 mm).
 * Positions are key centers; the whole layout is centered on the origin.
 * X grows to the right, Z grows towards the typist.
 */

export type KeyRole = "alpha" | "modifier" | "accent";

export interface KeyDef {
  id: string;
  legend: string;
  x: number;
  z: number;
  width: number;
  /** Physical row, 0 = function row. Drives the sculpted keycap profile. */
  row: number;
  role: KeyRole;
  /** The top-right slot that becomes a rotary knob when one is selected. */
  isKnobSlot?: boolean;
}

type RowItem = [legend: string, width: number, role?: KeyRole] | number; // number = horizontal gap

const A: KeyRole = "alpha";
const M: KeyRole = "modifier";
const X: KeyRole = "accent";

const ROWS: RowItem[][] = [
  [["Esc", 1, X], 0.25, ["F1", 1, M], ["F2", 1, M], ["F3", 1, M], ["F4", 1, M], 0.25,
    ["F5", 1, A], ["F6", 1, A], ["F7", 1, A], ["F8", 1, A], 0.25,
    ["F9", 1, M], ["F10", 1, M], ["F11", 1, M], ["F12", 1, M], 0.25, ["Del", 1, M], ["Mute", 1, M]],
  [["~", 1, A], ["1", 1, A], ["2", 1, A], ["3", 1, A], ["4", 1, A], ["5", 1, A], ["6", 1, A], ["7", 1, A],
    ["8", 1, A], ["9", 1, A], ["0", 1, A], ["-", 1, A], ["=", 1, A], ["Backspace", 2, M], ["Home", 1, M]],
  [["Tab", 1.5, M], ["Q", 1], ["W", 1], ["E", 1], ["R", 1], ["T", 1], ["Y", 1], ["U", 1], ["I", 1], ["O", 1],
    ["P", 1], ["[", 1], ["]", 1], ["\\", 1.5, M], ["PgUp", 1, M]],
  [["Caps", 1.75, M], ["A", 1], ["S", 1], ["D", 1], ["F", 1], ["G", 1], ["H", 1], ["J", 1], ["K", 1], ["L", 1],
    [";", 1], ["'", 1], ["Enter", 2.25, X], ["PgDn", 1, M]],
  [["Shift", 2.25, M], ["Z", 1], ["X", 1], ["C", 1], ["V", 1], ["B", 1], ["N", 1], ["M", 1], [",", 1], [".", 1],
    ["/", 1], ["Shift", 1.75, M], ["↑", 1, X], ["End", 1, M]],
  [["Ctrl", 1.25, M], ["Win", 1.25, M], ["Alt", 1.25, M], ["", 6.25, X], ["Alt", 1, M], ["Fn", 1, M],
    ["Ctrl", 1, M], ["←", 1, X], ["↓", 1, X], ["→", 1, X]],
];

/** Extra vertical gap between the function row and the number row. */
const FUNCTION_ROW_GAP = 0.25;

export const LAYOUT_WIDTH = 16;
export const LAYOUT_DEPTH = ROWS.length + FUNCTION_ROW_GAP;

function buildKeys(): KeyDef[] {
  const keys: KeyDef[] = [];
  ROWS.forEach((row, rowIndex) => {
    let cursor = 0;
    const rowZ = rowIndex + (rowIndex > 0 ? FUNCTION_ROW_GAP : 0);
    row.forEach((item) => {
      if (typeof item === "number") {
        cursor += item;
        return;
      }
      const [legend, width, role = A] = item;
      keys.push({
        id: `r${rowIndex}-${keys.length}`,
        legend,
        width,
        role,
        row: rowIndex,
        x: cursor + width / 2 - LAYOUT_WIDTH / 2,
        z: rowZ + 0.5 - LAYOUT_DEPTH / 2,
        isKnobSlot: rowIndex === 0 && legend === "Mute",
      });
      cursor += width;
    });
  });
  return keys;
}

export const KEYS: KeyDef[] = buildKeys();

/** Keys wide enough to need a stabilizer. */
export const needsStabilizer = (key: KeyDef) => key.width >= 2;

/** Distance from key center to each stabilizer housing, in units. */
export const stabilizerOffset = (key: KeyDef) => (key.width >= 6 ? 2.625 : 0.625);

/** Z coordinates between two rows, used for flex cuts. */
export function rowGapZ(upperRow: number): number {
  const upper = KEYS.find((k) => k.row === upperRow);
  const lower = KEYS.find((k) => k.row === upperRow + 1);
  if (!upper || !lower) return 0;
  return (upper.z + lower.z) / 2;
}
