import { tv } from 'tailwind-variants';

export const textarea = tv({
  base: [
    'bg-surface text-ink caret-ink shadow-ring-hair w-full resize-y rounded-md border-0 transition-shadow duration-150 outline-none',
    'focus:shadow-ring-ink focus-visible:shadow-ring-ink',
    'disabled:cursor-not-allowed disabled:opacity-50',
    'placeholder:text-stone'
  ],
  variants: {
    size: {
      md: 'min-h-28 p-3 text-base/[1.5]'
    }
  },
  defaultVariants: {
    size: 'md'
  }
});
