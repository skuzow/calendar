const oneYearInSeconds = 60 * 60 * 24 * 365;

export const rememberLanguage = (language: string) => {
  document.cookie = `lang=${language}; Max-Age=${oneYearInSeconds}; Path=/; SameSite=Lax`;
};

export const rememberedLanguage = () =>
  /(?:^|;\s*)lang=([^;]*)/.exec(document.cookie)?.[1];
