import { readFileSync } from 'node:fs';

type Condition =
  | { type: 'cookie' | 'header' | 'query'; key: string; value?: string }
  | { type: 'host'; value: string };

interface Redirect {
  source: string;
  destination: string;
  permanent?: boolean;
  has?: Condition[];
  missing?: Condition[];
}

interface Header {
  source: string;
  headers: { key: string; value: string }[];
}

export interface VercelConfig {
  redirects?: Redirect[];
  headers?: Header[];
}

export interface Visit {
  url: string;
  cookies?: Record<string, string>;
  headers?: Record<string, string>;
}

export const vercelConfig = (): VercelConfig =>
  JSON.parse(
    readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8')
  );

const ORIGIN = 'https://calendar.skuzow.com';

const fullMatch = (pattern: string, value: string) =>
  new RegExp(`^(?:${pattern})$`).test(value);

const sourceMatches = (source: string, pathname: string) =>
  fullMatch(source.replaceAll(':path*', '.*'), pathname);

const requestValue = (condition: Condition, visit: Visit, url: URL) => {
  if (condition.type === 'host') return url.host;
  if (condition.type === 'cookie') return visit.cookies?.[condition.key];
  if (condition.type === 'query')
    return url.searchParams.get(condition.key) ?? undefined;
  const header = Object.entries(visit.headers ?? {}).find(
    ([name]) => name.toLowerCase() === condition.key.toLowerCase()
  );
  return header?.[1];
};

const isPlainString = (pattern: string) => /^[\w-]+$/.test(pattern);

const valueMatches = (pattern: string, value: string) =>
  isPlainString(pattern) ? pattern === value : new RegExp(pattern).test(value);

const conditionHolds = (condition: Condition, visit: Visit, url: URL) => {
  const value = requestValue(condition, visit, url);
  if (value === undefined) return false;
  return condition.value === undefined || valueMatches(condition.value, value);
};

const redirectApplies = (redirect: Redirect, visit: Visit, url: URL) =>
  sourceMatches(redirect.source, url.pathname) &&
  (redirect.has ?? []).every((c) => conditionHolds(c, visit, url)) &&
  !(redirect.missing ?? []).some((c) => conditionHolds(c, visit, url));

const withSourceQuery = (destination: string, url: URL) => {
  const target = new URL(destination, ORIGIN);
  if (!target.search) target.search = url.search;
  return target.pathname + target.search;
};

export const landingFor = (config: VercelConfig, visit: Visit) => {
  const url = new URL(visit.url, ORIGIN);
  const redirect = (config.redirects ?? []).find((r) =>
    redirectApplies(r, visit, url)
  );
  return redirect
    ? withSourceQuery(redirect.destination, url)
    : url.pathname + url.search;
};

export const headersFor = (config: VercelConfig, pathname: string) =>
  Object.fromEntries(
    (config.headers ?? [])
      .filter((rule) => sourceMatches(rule.source, pathname))
      .flatMap((rule) => rule.headers.map(({ key, value }) => [key, value]))
  );
