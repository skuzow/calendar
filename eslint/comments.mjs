import css from '@eslint/css';
import { tailwind4 } from 'tailwind-csstree';

const COMMENT_MESSAGE =
  'Comments are banned (ADR-0004): move this into a name, a test, an ADR or the glossary, or delete it. Start it with `why:` only if it holds a reason the code cannot show.';

const DIRECTIVE_REASON_MESSAGE =
  'Give this directive its reason after ` -- ` (ADR-0004).';

const STYLE_BLOCK_MESSAGE =
  'Style components with Tailwind classes, or put shared CSS in a .css file (ADR-0004).';

const ESLINT_LINE_DIRECTIVE = /^eslint-disable(-next)?-line(\s|$)/;

const ESLINT_BLOCK_DIRECTIVE =
  /^(eslint|eslint-disable|eslint-enable|eslint-disable-line|eslint-disable-next-line|global|globals|exported)(\s|$)/;

const TYPESCRIPT_DIRECTIVE_PREFIX = '@ts-';

const TOOL_DIRECTIVE = /^(prettier-ignore|\/ <reference )/;

const allComments = (sourceCode) => [
  ...(sourceCode.comments ?? sourceCode.getAllComments())
];

const commentText = (comment) => comment.value.replace(/^\*/, '').trim();

const isEslintDirective = (comment) =>
  (comment.type === 'Line'
    ? ESLINT_LINE_DIRECTIVE
    : ESLINT_BLOCK_DIRECTIVE
  ).test(commentText(comment));

const isTypeScriptDirective = (comment) =>
  commentText(comment).startsWith(TYPESCRIPT_DIRECTIVE_PREFIX);

const needsReason = (comment) =>
  isEslintDirective(comment) || isTypeScriptDirective(comment);

const isAllowedComment = (comment) => {
  const text = commentText(comment);
  return (
    text.startsWith('why:') || needsReason(comment) || TOOL_DIRECTIVE.test(text)
  );
};

const onEveryLanguage = (check) => ({ Program: check, StyleSheet: check });

const htmlComment = (node) => ({
  type: 'Block',
  value: node.value,
  loc: node.loc
});

const reportBannedComment = (context, comment) => {
  if (!isAllowedComment(comment))
    context.report({ loc: comment.loc, message: COMMENT_MESSAGE });
};

const noCommentsRule = {
  meta: { type: 'suggestion', schema: [] },
  create: (context) => ({
    ...onEveryLanguage(() => {
      for (const comment of allComments(context.sourceCode))
        reportBannedComment(context, comment);
    }),
    AstroHTMLComment: (node) => reportBannedComment(context, htmlComment(node))
  })
};

const reportMissingReason = (context, comment) => {
  if (needsReason(comment) && !/\s--\s+\S/.test(comment.value))
    context.report({ loc: comment.loc, message: DIRECTIVE_REASON_MESSAGE });
};

const directiveReasonRule = {
  meta: { type: 'problem', schema: [] },
  create: (context) => ({
    ...onEveryLanguage(() => {
      for (const comment of allComments(context.sourceCode))
        reportMissingReason(context, comment);
    }),
    AstroHTMLComment: (node) => reportMissingReason(context, htmlComment(node))
  })
};

const noStyleBlocksRule = {
  meta: { type: 'problem', schema: [] },
  create: (context) => ({
    JSXOpeningElement: (node) => {
      if (node.name.type === 'JSXIdentifier' && node.name.name === 'style')
        context.report({ loc: node.loc, message: STYLE_BLOCK_MESSAGE });
    }
  })
};

export const commentRules = {
  'no-comments': noCommentsRule,
  'directive-reason': directiveReasonRule,
  'no-style-blocks': noStyleBlocksRule
};

export const comments = [
  {
    name: 'calendar/comments',
    files: ['**/*.{js,mjs,cjs,ts,mts,cts,astro,css}'],
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
      reportUnusedInlineConfigs: 'error'
    },
    rules: {
      'calendar/directive-reason': 'error',
      'calendar/no-comments': 'error'
    }
  },
  {
    name: 'calendar/comments/astro-style-blocks',
    files: ['**/*.astro'],
    rules: { 'calendar/no-style-blocks': 'error' }
  },
  {
    name: 'calendar/comments/css',
    files: ['**/*.css'],
    language: 'css/css',
    languageOptions: { customSyntax: tailwind4, tolerant: true },
    plugins: { css }
  }
];
