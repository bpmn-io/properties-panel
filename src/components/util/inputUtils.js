import { isString } from 'min-dash';

/**
 * Whether a single-line input shows the given multi-line value unedited.
 *
 * Such an input drops line breaks, so committing what it shows would remove
 * them from the value.
 *
 * @param {HTMLElement} input
 * @param {*} value
 *
 * @return {boolean}
 */
export function isUneditedMultilineValue(input, value) {
  return isString(value) &&
    /[\r\n]/.test(value) &&
    input.value === value.replace(/[\r\n]/g, '');
}
