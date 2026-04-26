/**
 * Checks if a value is member of an enum.
 * 
 * @param value - Value to check.
 * @param enumArg - Enum to check.
 * 
 * @returns Boolean value indicating if value is member of enum.
 */
export function isEnumMember<E>(
    value: unknown, enumArg: Record<string | number | symbol, E>
): value is E {
    return (Object.values(enumArg) as unknown[]).includes(value);
}