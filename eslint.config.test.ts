import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const eslint = new ESLint();

const lint = async (filePath: string, code: string) => {
  const [result] = await eslint.lintText(code, { filePath });

  return result!.messages.map(({ ruleId, message }) => ({ ruleId, message }));
};

const commentBanned = {
  ruleId: 'calendar/no-comments',
  message: expect.stringContaining('ADR-0004')
};

describe('comments', () => {
  it.each([
    ['a line comment', '// the answer\nexport const answer = 42;\n'],
    ['a block comment', '/* the answer */\nexport const answer = 42;\n'],
    ['a JSDoc block', '/**\n * The answer.\n */\nexport const answer = 42;\n']
  ])('rejects %s in a TypeScript file', async (_, code) => {
    expect(await lint('src/lib/fixture.ts', code)).toEqual([commentBanned]);
  });

  it('allows a why: comment in a TypeScript file', async () => {
    expect(
      await lint(
        'src/lib/fixture.ts',
        '// why: Safari fires input before compositionend\nexport const answer = 42;\n'
      )
    ).toEqual([]);
  });
});

describe('comments in Astro components', () => {
  it('rejects an HTML comment in the template', async () => {
    expect(
      await lint(
        'src/components/Fixture.astro',
        '<!-- the answer -->\n<p>42</p>\n'
      )
    ).toEqual([commentBanned]);
  });

  it('rejects a comment in the frontmatter', async () => {
    expect(
      await lint(
        'src/components/Fixture.astro',
        '---\n// the answer\nconst answer = 42;\n---\n\n<p>{answer}</p>\n'
      )
    ).toEqual([commentBanned]);
  });

  it('rejects a comment in a template expression', async () => {
    expect(
      await lint(
        'src/components/Fixture.astro',
        '<p>{/* the answer */}42</p>\n'
      )
    ).toEqual([commentBanned]);
  });

  it('allows a why: comment in the template', async () => {
    expect(
      await lint(
        'src/components/Fixture.astro',
        '<!-- why: Safari drops the gap otherwise -->\n<p>42</p>\n'
      )
    ).toEqual([]);
  });

  it('rejects a style block, whose CSS the comment rule cannot read', async () => {
    expect(
      await lint(
        'src/components/Fixture.astro',
        '<p class="brand">42</p>\n\n<style>\n  .brand {\n    color: red;\n  }\n</style>\n'
      )
    ).toEqual([
      {
        ruleId: 'calendar/no-style-blocks',
        message: expect.stringContaining('Tailwind')
      }
    ]);
  });

  it('rejects a global style block too', async () => {
    expect(
      await lint(
        'src/layouts/Fixture.astro',
        '<html><head><style is:global>\n  body { margin: 0; }\n</style></head></html>\n'
      )
    ).toEqual([
      {
        ruleId: 'calendar/no-style-blocks',
        message: expect.stringContaining('Tailwind')
      }
    ]);
  });
});

describe('comments in CSS', () => {
  it('rejects a comment in a CSS file', async () => {
    expect(
      await lint(
        'src/styles/fixture.css',
        '/* the brand colour */\n.brand {\n  color: red;\n}\n'
      )
    ).toEqual([commentBanned]);
  });

  it('allows a why: comment in a CSS file', async () => {
    expect(
      await lint(
        'src/styles/fixture.css',
        '/* why: contrast stays above 4.5:1 on the card */\n.brand {\n  color: red;\n}\n'
      )
    ).toEqual([]);
  });

  it('reads Tailwind 4 at-rules', async () => {
    expect(
      await lint(
        'src/styles/fixture.css',
        "@import 'tailwindcss';\n@theme {\n  --color-paper: #fff;\n}\n@custom-variant dark (&:where(.dark, .dark *));\n"
      )
    ).toEqual([]);
  });
});

describe('comments in configs, scripts and tests', () => {
  it.each([
    'astro.config.mjs',
    'eslint.config.mjs',
    'vitest.config.ts',
    'eslint/fixture.mjs',
    'src/testing/fixture.ts',
    'src/pages/_fixture.page.test.ts'
  ])('rejects a comment in %s', async (filePath) => {
    expect(
      await lint(filePath, '// the answer\nexport const answer = 42;\n')
    ).toContainEqual(commentBanned);
  });
});

describe('tool directives', () => {
  it('allows a directive that gives its reason', async () => {
    expect(
      await lint(
        'src/lib/fixture.ts',
        '// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the payload is untyped JSON\nexport const payload: any = {};\n'
      )
    ).toEqual([]);
  });

  it('rejects a directive without a reason', async () => {
    expect(
      await lint(
        'src/lib/fixture.ts',
        '// eslint-disable-next-line @typescript-eslint/no-explicit-any\nexport const payload: any = {};\n'
      )
    ).toEqual([
      {
        ruleId: 'calendar/directive-reason',
        message: expect.stringContaining('ADR-0004')
      }
    ]);
  });

  it('rejects a TypeScript directive without a reason', async () => {
    expect(
      await lint(
        'src/lib/fixture.ts',
        "// @ts-expect-error\nexport const answer: number = '42';\n"
      )
    ).toContainEqual({
      ruleId: 'calendar/directive-reason',
      message: expect.stringContaining('Give this directive its reason')
    });
  });

  it('allows prettier-ignore and /// <reference> without a reason', async () => {
    expect(
      await lint(
        'src/lib/fixture.ts',
        '/// <reference types="astro/client" />\n// prettier-ignore\nexport const matrix = [1,0,0,1];\n'
      )
    ).toEqual([]);
  });

  it('rejects a directive without a reason in an Astro template', async () => {
    expect(
      await lint(
        'src/components/Fixture.astro',
        '<!-- eslint-disable -->\n<p>42</p>\n'
      )
    ).toContainEqual({
      ruleId: 'calendar/directive-reason',
      message: expect.stringContaining('Give this directive its reason')
    });
  });

  it('rejects a directive that suppresses nothing', async () => {
    expect(
      await lint(
        'src/lib/fixture.ts',
        '// eslint-disable-next-line no-console -- logs on purpose\nexport const answer = 42;\n'
      )
    ).toEqual([
      {
        ruleId: null,
        message: expect.stringContaining('Unused eslint-disable directive')
      }
    ]);
  });
});
