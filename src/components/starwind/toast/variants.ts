import { tv } from 'tailwind-variants';

export const toastContent = tv({
  base: 'grid gap-1 transition-opacity duration-200 data-behind:opacity-0 data-expanded:opacity-100'
});

export const toastItem = tv({
  base: 'bg-ink text-on-ink pointer-events-auto absolute inset-x-0 bottom-0 mx-auto flex w-fit max-w-full origin-bottom flex-col gap-1 overflow-hidden rounded-md px-4 py-3 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-limited:pointer-events-none data-limited:opacity-0',
  variants: {
    variant: {
      default: ''
    }
  },
  defaultVariants: {
    variant: 'default'
  }
});

export const toastTitle = tv({
  base: 'flex items-center gap-1.5 text-sm/[1.43] font-normal [&_svg]:size-4 [&_svg]:text-green-light',
  variants: {
    variant: {
      default: ''
    }
  },
  defaultVariants: {
    variant: 'default'
  }
});

export const toastViewport = tv({
  base: [
    'fixed z-50 flex w-80 [--gap:0.5rem] [--peek:1rem] max-w-[calc(100%-32px)] outline-none',
    'data-[position=bottom-center]:bottom-6 data-[position=bottom-center]:left-1/2 data-[position=bottom-center]:-translate-x-1/2'
  ]
});
