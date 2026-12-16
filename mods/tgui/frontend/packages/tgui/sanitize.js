/**
 * Uses DOMPurify to purify/sanitise HTML.
 */

import DOMPurify from 'dompurify';

// Default values
const defTag = [
  'b',
  'br',
  'center',
  'code',
  'div',
  'font',
  'hr',
  'i',
  'li',
  'menu',
  'ol',
  'p',
  'pre',
  'span',
  'table',
  'td',
  'th',
  'tr',
  'u',
  'ul',
];
// Background is here because it accepts image urls
const defAttr = ['class', 'style', 'background'];

/**
 * Feed it a string and it should spit out a sanitized version.
 *
 * @param {string} input
 * @param {array} tags
 * @param {array} forbidAttr
 */
export const sanitizeText = (input, tags = defTag, forbidAttr = defAttr) => {
  // This is VERY important to think first if you NEED
  // the tag you put in here.  We are pushing all this
  // though dangerouslySetInnerHTML and even though
  // the default DOMPurify kills javascript, it dosn't
  // kill href links or such
  return DOMPurify.sanitize(input, {
    ALLOWED_TAGS: tags,
    FORBID_ATTR: forbidAttr,
  });
};

// pencode2html turns logo tags like [ntlogo] into <img src = ntlogo.png>,
// the png itself is already in the client cache (client_resource_files).
const paperTags = ['h1', 'h2', 'h3', 'img'];
// Only bare local file names, no paths, schemes or external hosts.
const paperImageUri = /^[\w-]+\.png$/i;

const dropImageWithoutSource = (node) => {
  if (node.nodeName === 'IMG' && !node.getAttribute('src')) {
    node.remove();
  }
};

/**
 * sanitizeText for paper/pencode HTML: also keeps headers and logo images.
 *
 * @param {string} input
 * @param {array} tags
 * @param {array} forbidAttr
 */
export const sanitizePaper = (input, tags = defTag, forbidAttr = defAttr) => {
  // Drop images whose src did not pass the filter instead of leaving <img>.
  DOMPurify.addHook('afterSanitizeAttributes', dropImageWithoutSource);
  try {
    return DOMPurify.sanitize(input, {
      // No spread of a Set here: .swcrc builds in loose mode, where
      // [...set] turns into [set] and would allow no tags at all.
      ALLOWED_TAGS: tags.concat(paperTags.filter((t) => !tags.includes(t))),
      FORBID_ATTR: forbidAttr,
      ALLOWED_URI_REGEXP: paperImageUri,
    });
  } finally {
    DOMPurify.removeHook('afterSanitizeAttributes');
  }
};
