import { tv } from 'tailwind-variants';

export const toastContent = tv({
  base: 'grid gap-1 transition-opacity duration-200 data-behind:pointer-events-none data-behind:opacity-0 data-expanded:pointer-events-auto data-expanded:opacity-100 motion-reduce:transition-none'
});

export const toastItem = tv({
  base: 'bg-surface shadow-ring pointer-events-auto absolute inset-x-0 bottom-0 origin-bottom rounded-md py-4 ps-4 pe-10 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-limited:pointer-events-none data-limited:opacity-0 motion-reduce:transition-none'
});

export const toastTitle = tv({
  base: 'text-ink flex items-center gap-1.5 text-sm/5 font-medium'
});

export const toastIcon = tv({
  base: 'size-4 shrink-0',
  variants: {
    variant: {
      success: 'text-green',
      error: 'text-ink'
    }
  }
});

export const toastDescription = tv({
  base: 'text-stone text-sm/5'
});

export const toastClose = tv({
  base: [
    'text-stone absolute end-2 top-2 inline-flex size-6 cursor-pointer items-center justify-center rounded-md bg-transparent opacity-70 outline-none max-sm:end-0 max-sm:top-0 max-sm:size-11',
    'hover:text-ink focus-visible:shadow-ring-ink transition-[opacity,color,box-shadow] duration-150 hover:opacity-100 focus-visible:opacity-100',
    '[&_svg]:pointer-events-none [&_svg]:size-4'
  ]
});

export const toastViewport = tv({
  base: [
    'text-ink fixed inset-auto z-50 m-0 h-0 w-80 overflow-visible border-0 bg-transparent p-0 [--gap:0.5rem] [--peek:1rem] outline-none',
    'end-4 bottom-4 max-sm:start-4 max-sm:bottom-[calc(1rem+env(safe-area-inset-bottom))] max-sm:w-auto'
  ]
});
