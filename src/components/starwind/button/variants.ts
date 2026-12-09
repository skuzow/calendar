import { tv } from 'tailwind-variants';

export const button = tv({
  base: [
    'inline-flex items-center justify-center gap-1.5 rounded-md text-sm/none font-normal whitespace-nowrap',
    '[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
    'transition-[color,background-color,box-shadow] duration-150 outline-none',
    'focus-visible:outline-ink focus-visible:outline-2 focus-visible:outline-offset-2',
    'disabled:pointer-events-none disabled:opacity-45',
    'data-disabled:pointer-events-none data-disabled:opacity-45'
  ],
  variants: {
    variant: {
      default: 'bg-ink text-on-ink hover:bg-ink-hover',
      outline:
        'text-charcoal shadow-ring-hair hover:bg-surface hover:text-ink bg-transparent hover:shadow-[0_0_0_1px_var(--ash)]',
      ghost: 'text-charcoal hover:bg-wash hover:text-ink bg-transparent'
    },
    size: {
      sm: 'h-8 px-3',
      md: 'h-10 px-4',
      lg: 'h-11 px-4',
      'icon-sm': 'size-8',
      icon: 'size-10',
      'icon-lg': 'size-11'
    }
  },
  defaultVariants: {
    variant: 'default',
    size: 'md'
  }
});
