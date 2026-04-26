/**
 * Generates a random digit string sequence with a given length.
 * The default length of the generated string is 10.
 * 
 * @param len - Random digit string sequence length. Default = 10.
 * 
 * @returns Random digit string sequence with a given length.
 */
export function generateRandomDigitStringSequence(len = 10): string {
    let result = '';

    let characters = '0123456789';
    let charactersLength = characters.length;

    for (let i = 0; i < len; i++) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }

    return result;
}

/**
 * Finds the length of the longest string in a list.
 * 
 * @param stringsList - String list in which to search for the longest string.
 * 
 * @returns The length of the longest string in the list.
 */
export function getMaxStringLength(stringsList: string[]): number {
    if (!stringsList.length) {   // empty list
        return 0;
    }
    return stringsList.sort(function (a, b) {
        return b.length - a.length;
    })[0]!.length;
}

/**
 * Adds padding to a given string with additional whitespaces.
 * 
 * @param stringToPad - String to pad.
 * @param padLen - Length of the padding.
 * @param padding - Optional param specifying padding character. Default is whitespace.
 */
export function padString(stringToPad: string, padLen: number, padding: string = " "): string {
    return stringToPad.padEnd(padLen, padding);
}