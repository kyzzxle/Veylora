/**
 * Prints a worksheet (src/components/Worksheet.astro) on its own: a copy is
 * put straight inside <body> and everything else is hidden while printing
 * (see src/styles/worksheet.css).
 */
export type PrintMode = 'worksheet' | 'key' | 'both';

export function printWorksheet(sheet: HTMLElement, mode: PrintMode, options: { quiz?: boolean } = {}) {
  const root = sheet.cloneNode(true) as HTMLElement;
  root.hidden = false;
  root.removeAttribute('data-worksheet');
  root.classList.remove('ws-paper', 'show-key', 'no-quiz');
  root.classList.add('print-root', mode === 'worksheet' ? 'no-key' : 'with-key');
  if (mode === 'key') root.classList.add('key-only');
  if (options.quiz === false) root.classList.add('no-quiz');
  document.body.append(root);
  document.body.classList.add('printing');
  const tidy = () => {
    root.remove();
    document.body.classList.remove('printing');
    window.removeEventListener('afterprint', tidy);
  };
  window.addEventListener('afterprint', tidy);
  window.print();
  // Some browsers do not fire afterprint; tidy up anyway
  setTimeout(() => {
    if (!matchMedia('print').matches && root.isConnected) tidy();
  }, 1000);
}
