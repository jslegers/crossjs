/**
 * Browser-facing Array algorithm facade. Does not modify Array.prototype.
 * @publicApi
 * @module web.array
 */
import array from "../util/array.mjs";
/** @publicApi @module web.array @function arrayAt */
export const arrayAt = array.arrayAt;
/** @publicApi @module web.array @function arrayToReversed */
export const arrayToReversed = array.arrayToReversed;
/** @publicApi @module web.array @function arrayToSorted */
export const arrayToSorted = array.arrayToSorted;
/** @publicApi @module web.array @function arrayToSpliced */
export const arrayToSpliced = array.arrayToSpliced;
/** @publicApi @module web.array @function arrayWithIndex */
export const arrayWithIndex = array.arrayWithIndex;
/** @publicApi @module web.array */
export const arrayClassicMethods = array.arrayClassicMethods;
/** @publicApi @module web.array */
export const arrayClassicStaticMethods = array.arrayClassicStaticMethods;
