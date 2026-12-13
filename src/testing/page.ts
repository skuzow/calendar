import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { vi } from 'vitest';

type ClientScript = () => Promise<unknown>;

const calendarPageScript: ClientScript = () =>
  import('@/scripts/calendar-page');

const copyAttributes = (from: Element, to: Element) => {
  for (const name of to.getAttributeNames()) to.removeAttribute(name);
  for (const { name, value } of from.attributes) to.setAttribute(name, value);
};

const isInlineClassicScript = (script: HTMLScriptElement) =>
  !script.src && (!script.type || script.type === 'text/javascript');

const withoutModuleScripts = (rendered: Document) => {
  for (const script of rendered.querySelectorAll('script'))
    if (!isInlineClassicScript(script)) script.remove();
  return rendered;
};

const runInlineScripts = () => {
  for (const script of document.querySelectorAll('script'))
    new Function(script.textContent ?? '')();
};

export const renderPage = async (
  page: AstroComponentFactory,
  clientScript: ClientScript = calendarPageScript
) => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(page);
  const rendered = withoutModuleScripts(
    new DOMParser().parseFromString(html, 'text/html')
  );

  copyAttributes(rendered.documentElement, document.documentElement);
  document.head.innerHTML = rendered.head.innerHTML;
  document.body.innerHTML = rendered.body.innerHTML;
  runInlineScripts();

  vi.resetModules();
  await clientScript();
};

export const footerStamp = () =>
  document
    .querySelector('footer [data-stored-in-browser]')
    ?.textContent?.trim() ?? '';

export const footerBrand = () =>
  document.querySelector('footer [data-brand]')?.textContent?.trim() ?? '';
