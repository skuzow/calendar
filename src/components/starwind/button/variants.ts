import { tv } from 'tailwind-variants';

export const button = tv({
  base: [
    'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md text-sm font-normal whitespace-nowrap',
    '[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
    'focus-visible:shadow-ring-ink transition-[color,background-color,box-shadow] duration-150 outline-none',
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
      sm: 'h-8 px-3 max-sm:h-11',
      md: 'h-10 px-4 max-sm:h-11',
      'icon-sm': 'size-8 max-sm:size-11',
      icon: 'size-10 max-sm:size-11'
    }
  },
  defaultVariants: {
    variant: 'default',
    size: 'sm'
  }
});

export type ButtonVariant = keyof typeof button.variants.variant;

const buttonVariants = Object.keys(button.variants.variant) as ButtonVariant[];

const variantClasses = (variant: ButtonVariant) =>
  button.variants.variant[variant].split(' ');

export const showButtonAs = (element: HTMLElement, variant: ButtonVariant) => {
  element.classList.remove(...buttonVariants.flatMap(variantClasses));
  element.classList.add(...variantClasses(variant));
};
