/**
 * Return the portion of a string before a given value.
 *
 * @param {string} subject
 * @param {string} search
 * @param {boolean} beforeLast
 * @returns {string}
 */
export default function before(subject, search, beforeLast = false) {
  if (search === '') return subject;
  const position = beforeLast ? subject.lastIndexOf(search) : subject.indexOf(search);
  if (position === -1) return '';
  return subject.slice(0, position);
}
