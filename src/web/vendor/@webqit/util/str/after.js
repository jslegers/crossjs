/**
 * Return the remainder of a string after a given value.
 *
 * @param {string} subject
 * @param {string} search
 * @param {boolean} afterLast
 * @returns {string}
 */
export default function after(subject, search, afterLast = false) {
  if (search === '') return subject;
  const position = afterLast ? subject.lastIndexOf(search) : subject.indexOf(search);
  if (position === -1) return '';
  return subject.slice(position + search.length);
}
