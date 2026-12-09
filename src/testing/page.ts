import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { vi } from 'vitest';

type ClientScript = () => Promise<unknown>;

const calendarPageScript: ClientScript = () =>
  import('@/scripts/calendar-page');

const copyAttributes = (from: Element, to: Element) => {
  for (const { name } of [...to.attributes]) to.removeAttribute(name);
  for (const { name, value } of [...from.attributes])
    to.setAttribute(name, value);
};

const withoutScripts = (rendered: Document) => {
  for (const script of rendered.querySelectorAll('script')) script.remove();
  return rendered;
};

export const renderPage = async (
  page: AstroComponentFactory,
  clientScript: ClientScript = calendarPageScript
) => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(page);
  const rendered = withoutScripts(
    new DOMParser().parseFromString(html, 'text/html')
  );

  copyAttributes(rendered.documentElement, document.documentElement);
  document.head.innerHTML = rendered.head.innerHTML;
  document.body.innerHTML = rendered.body.innerHTML;

  vi.resetModules();
  await clientScript();
};

export const footerText = () =>
  document.querySelector('footer')?.textContent?.trim() ?? '';
