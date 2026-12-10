import { tv } from 'tailwind-variants';

export const dialogBackdrop = tv({
  base: [
    'bg-paper/86 fixed inset-0 top-0 left-0 z-50 h-screen w-screen backdrop-blur-[8px] duration-200',
    'data-starting-style:!animate-none data-starting-style:opacity-0',
    'data-[state=open]:animate-in fade-in',
    'data-[state=closed]:animate-out data-[state=closed]:fill-mode-forwards fade-out'
  ]
});

export const dialogContent = tv({
  base: [
    'fixed inset-x-0 top-auto bottom-0 z-50 m-0 w-full max-w-none sm:inset-x-auto sm:top-[50%] sm:bottom-auto sm:left-[50%] sm:w-[calc(100%-48px)] sm:max-w-[900px] sm:translate-x-[-50%] sm:translate-y-[-50%]',
    'bg-surface text-ink shadow-ring max-h-dvh overflow-y-auto overscroll-contain rounded-t-md p-0 sm:max-h-[calc(100dvh-48px)] sm:rounded-md',
    'data-starting-style:!animate-none data-starting-style:opacity-0',
    'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fill-mode-forwards transition-[translate,scale,opacity] duration-200',
    'fade-in zoom-in-95 slide-in-from-bottom-2',
    'fade-out zoom-out-95 slide-out-to-bottom-2'
  ]
});

export const dialogCloseButton = tv({
  base: 'touch-target absolute end-4 top-4'
});

export const dialogDescription = tv({
  base: 'text-stone'
});

export const dialogFooter = tv({
  base: 'border-hairline flex flex-wrap items-center justify-between gap-3 border-t px-4 py-4 sm:px-6'
});

export const dialogHeader = tv({
  base: 'border-hairline flex min-h-16 items-center border-b py-4 ps-4 pe-16 sm:ps-6'
});

export const dialogTitle = tv({
  base: 'text-base/[1.5] font-medium'
});
