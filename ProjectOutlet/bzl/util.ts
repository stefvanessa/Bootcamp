import chalk from 'chalk';
import { createWriteStream } from 'fs';
import { writeFile } from 'fs/promises';
import { finished } from 'stream/promises';

export class Util {
  /**
   * Checks that the value of the provided 'prop' is different across all the elements of the array.
   * @param list Array of objects
   * @param prop Specify the property that must have an unique value.
   * @returns True if the array contains duplicate values for the specified property.
   * @returns False if the array only contains unique values for the specified property.
   *
   * @example
   * Util.checkDuplicate([{ name : 'name1' }, { name : 'name2' }, { name: 'name3' }], 'name')
   * // => False
   *
   * Util.checkDuplicate([{ name : 'name1' }, { name : 'name2' }, { name: 'name1' }], 'name')
   * // => True
   */
  static checkDuplicate<T>(list: T[], prop: keyof T): boolean {
    // Extract value of specified property from each object.
    const values = list.map((el) => (typeof el[prop] === 'function' ? el[prop]() : el[prop]));

    // Create a Set based on the values extracted above. A Set stores unqie values, so there will be no duplicates.
    const uniqueValues = new Set(values);

    // If the created Set holds a different number of values, the values in the list were not unique.
    return list.length !== uniqueValues.size;
  }

  /**
   * Creates a Promise that resolves after a specified number of miliseconds.
   * @param time The number of miliseconds it will take for the promise to resolve.
   * @returns A promise that resolves after 'time' miliseconds.
   *
   * @example
   * Util.wait(1000).then(() => {
   *
   *  // code that runs after 1 second
   *
   * })
   */
  static wait(time: number): Promise<void> {
    return new Promise<void>((res) => setTimeout(res, time));
  }

  /**
   * Generates a random integer number.
   * @param min Smallest number that can be generated.
   * @param max Biggest number that can be generated.
   * @returns A random number between [min, max]
   *
   * @example
   * getRandomIntInclusive(1, 3)
   * => 1 | 2 | 3
   *
   * getRandomIntInclusive(4, 6)
   * => 4 | 5 | 6
   *
   * @remarks If 'min' is greater than 'max' the values will be swapped.
   */
  static getRandomIntInclusive(minValue: number, maxValue: number): number {
    let min: number;
    let max: number;

    if (minValue > maxValue) {
      min = maxValue;
      max = minValue;
    } else {
      min = minValue;
      max = maxValue;
    }

    const minCeiled = Math.ceil(min);
    const maxFloored = Math.floor(max);
    // eslint-disable-next-line no-mixed-operators
    return Math.floor(Math.random() * (maxFloored - minCeiled + 1) + minCeiled);
  }

  static appendToFile(filePath: string, message: string): Promise<void> {
    const file = createWriteStream(filePath, { flags: 'a' });
    file.write(`${message}\n`);
    file.end();
    return finished(file);
  }

  static clearFile(filePath: string): Promise<void> {
    return writeFile(filePath, '');
  }

  /**
   * Print positive messages.
   * Console.log() but with bold and green text.
   * @param message Message to print to the console.
   */
  static positiveLog(message: string): void {
    console.log(chalk.green.bold(message));
  }

  /**
   * Print negative messages.
   * Console.log() but with bold and red text.
   * @param message Message to print to the console.
   */
  static negativeLog(message: string): void {
    console.log(chalk.red.bold(message));
  }
}
