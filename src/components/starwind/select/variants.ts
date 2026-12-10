import { tv } from 'tailwind-variants';

export const select = tv({
  base: 'relative'
});

export const selectContent = tv({
  base: [
    'bg-surface text-ink shadow-ring z-50 min-w-[8rem] overflow-hidden rounded-md outline-none',
    'data-[state=open]:animate-in fade-in slide-in-from-top-1 duration-150',
    'data-[state=closed]:animate-out data-[state=closed]:fill-mode-forwards fade-out',
    'data-[align-trigger=true]:!animate-none',
    'pointer-events-auto fixed isolate w-(--anchor-width) origin-(--transform-origin) will-change-transform'
  ],
  variants: {
    size: {
      sm: 'text-sm',
      md: 'text-sm',
      lg: 'text-base'
    }
  },
  defaultVariants: {
    size: 'sm'
  }
});

export const selectGroup = tv({
  base: ''
});

export const selectItem = tv({
  base: [
    'data-highlighted:bg-wash focus:bg-wash relative flex min-h-8 w-full cursor-pointer items-center gap-2 rounded-[4px] ps-2 pe-8 outline-none select-none max-sm:min-h-11',
    'data-disabled:pointer-events-none data-disabled:opacity-45',
    'group/select-item [&>svg]:size-4 [&>svg]:shrink-0'
  ],
  variants: {
    inset: {
      true: 'ps-8'
    },
    disabled: {
      true: 'pointer-events-none opacity-45'
    }
  },
  defaultVariants: {
    inset: false,
    disabled: false
  }
});

export const selectItemIndicator = tv({
  base: [
    'text-ink pointer-events-none absolute end-2 flex size-4 items-center justify-center opacity-0',
    'data-[state=checked]:opacity-100 data-visible:opacity-100 data-hidden:opacity-0',
    '[&>svg]:size-4 [&>svg]:shrink-0'
  ]
});

export const selectItemText = tv({
  base: 'flex flex-1 shrink-0 gap-2 whitespace-nowrap'
});

export const selectLabel = tv({
  base: 'text-stone px-2 py-1.5'
});

export const selectList = tv({
  base: 'max-h-72 overflow-x-hidden overflow-y-auto p-1'
});

export const selectScrollButton = tv({
  base: 'bg-surface text-stone flex w-full cursor-default items-center justify-center py-1 [&>svg]:size-4'
});

export const selectSeparator = tv({
  base: 'bg-hairline -mx-1 my-1 h-px'
});

export const selectTrigger = tv({
  base: [
    'bg-surface text-ink shadow-ring-hair flex cursor-pointer items-center justify-between gap-2 rounded-md select-none',
    'hover:shadow-[0_0_0_1px_var(--ash)] data-[state=open]:shadow-[0_0_0_1px_var(--ash)] focus-visible:shadow-ring-ink transition-[box-shadow] duration-150 outline-none',
    'disabled:cursor-not-allowed disabled:opacity-45 data-disabled:pointer-events-none data-disabled:opacity-45',
    '[&_[data-slot=select-value]]:line-clamp-1 [&_[data-slot=select-value]]:flex [&_[data-slot=select-value]]:items-center [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 [&_[data-slot=select-icon]]:transition-transform [&[data-state=open]_[data-slot=select-icon]]:rotate-180'
  ],
  variants: {
    size: {
      sm: 'h-8 ps-3 pe-2.5 text-sm max-sm:h-11 max-sm:text-base',
      md: 'h-10 ps-3 pe-2.5 text-sm max-sm:h-11 max-sm:text-base',
      lg: 'h-11 ps-3 pe-2.5 text-base'
    }
  },
  defaultVariants: {
    size: 'sm'
  }
});

export const selectValue = tv({
  base: 'pointer-events-none flex flex-1 text-start'
});
