'use strict';

const cleanHtmlDescription = (value) => {
  if (value == null) {
    return '';
  }

  let text = String(value);

  // Decode common HTML entities
  const entities = {
    '&lt;': '<',
    '&gt;': '>',
    '&amp;': '&',
    '&quot;': '"',
    '&#039;': "'",
    '&#39;': "'",
    '&#x27;': "'",
    '&#x0D;': '\r',
    '&#x0A;': '\n',
    '&nbsp;': ' ',
  };

  text = text.replace(
    /&(?:lt|gt|amp|quot|#039|#39|#x27|#x0D|#x0A|nbsp);/gi,
    (match) => entities[match.toLowerCase()] ?? match
  );

  // Remove script/style content completely
  text = text.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  text = text.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');

  // Convert common HTML line-break/block elements
  text = text.replace(/<br\s*\/?>/gi, '\n');
  text = text.replace(/<\/(p|div|li|tr|h[1-6])>/gi, '\n');

  // Remove remaining HTML tags
  text = text.replace(/<[^>]*>/g, '');

  // Decode entities which may have become visible after tag removal
  text = text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#039;/gi, "'")
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');

  // Normalize whitespace
  return text
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
};

module.exports = {
  cleanHtmlDescription,
};