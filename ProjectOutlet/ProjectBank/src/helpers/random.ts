/**
 * Returns a random number between min (inclusive) and max (exclusive).
 */
export function getRandomNumber(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min) + min);
}