// Where the 100 places sit on round 3's wheel, and how far the wheel must turn
// to bring one of them under the leaf at the top.
const RINGS = [[36, 86], [29, 68.5], [21, 51], [14, 33.5]]; // [places, radius]
const SPOTS = RINGS.flatMap(([n, r]) => Array.from({ length: n }, (_, i) => ({ deg: (i / n) * 360, r })));

/** Clockwise degrees from the top, and distance from the middle. Neighbours in number are spread over the wheel. */
export const PLACE = Array.from({ length: 100 }, (_, i) => SPOTS[(i * 37 + 4) % 100]);
export const spotXY = ({ deg, r }) => [Math.sin((deg * Math.PI) / 180) * r, -Math.cos((deg * Math.PI) / 180) * r];

const onwards = (from, least, want) => from + least + ((((want - from - least) % 360) + 360) % 360);
/** The next wheel angle that puts person i at the very top, turning forwards by at least `least` degrees. */
export const stopAt = (from, i, least = 360) => onwards(from, least, 360 - PLACE[i].deg);
/** The next resting angle with the top of the wheel between two people. */
export const stopBetween = (from, least = 360) => onwards(from, least, 5);
