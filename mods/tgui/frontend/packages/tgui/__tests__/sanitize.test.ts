import { sanitizePaper, sanitizeText } from '../sanitize';

describe('sanitizeText', () => {
  test('strips dangerous tags and event handlers', () => {
    const dirty =
      '<b>ok</b><script>alert(1)</script><img src=x onerror="alert(2)">' +
      '<iframe src="https://example.com"></iframe>' +
      '<a href="javascript:alert(3)">click</a>';
    const clean = sanitizeText(dirty);
    expect(clean).toContain('<b>ok</b>');
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('<img');
    expect(clean).not.toContain('<iframe');
    expect(clean).not.toContain('<a');
    expect(clean).not.toContain('javascript:');
  });

  test('strips class, style, and background attributes', () => {
    const dirty =
      '<div class="evil" style="color:red">hi</div>' +
      '<table background="https://example.com/x.png">' +
      '<tr><td background="https://example.com/y.png">ok</td></tr></table>';
    const clean = sanitizeText(dirty);
    expect(clean).not.toContain('class=');
    expect(clean).not.toContain('style=');
    expect(clean).not.toContain('background=');
    expect(clean).toContain('<div>hi</div>');
    expect(clean).toContain('<td>ok</td>');
  });

  test('preserves safe formatting tags', () => {
    const input = '<b>bold</b><i>italic</i><span>text</span>';
    expect(sanitizeText(input)).toBe(input);
  });
});

describe('sanitizePaper', () => {
  test('keeps pencode logos and headers', () => {
    const input =
      '<H1>Title</H1><center><img src = ntlogo.png></center>' +
      '<img src = bluentlogo.png>';
    const clean = sanitizePaper(input);
    expect(clean).toContain('<h1>Title</h1>');
    expect(clean).toContain('<img src="ntlogo.png">');
    expect(clean).toContain('<img src="bluentlogo.png">');
  });

  test('drops images that are not bare local png files', () => {
    const dirty =
      '<img src="x" onerror="alert(1)">' +
      '<img src="https://example.com/logo.png">' +
      '<img src="javascript:alert(2)">' +
      '<img src="../secret/logo.png">' +
      '<img src="logo.gif">' +
      '<a href="https://example.net">link</a><b>ok</b>';
    const clean = sanitizePaper(dirty);
    expect(clean).not.toContain('<img');
    expect(clean).not.toContain('onerror');
    expect(clean).not.toContain('<a');
    expect(clean).toContain('<b>ok</b>');
  });

  test('does not leave its image hook behind for sanitizeText', () => {
    sanitizePaper('<img src = ntlogo.png>');
    expect(sanitizeText('<img src = ntlogo.png><b>ok</b>')).toBe('<b>ok</b>');
  });
});
