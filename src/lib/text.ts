/** A dash never starts a line (Russian typography): a no-break space ties « —» to the word before it.
 *  Used in headings, where `text-wrap: balance` moves the line breaks. */
export const tieDash = (s: string) => s.replace(/ — /g, ' — ');
