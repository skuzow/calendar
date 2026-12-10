import Toaster from './Toaster.astro';
import { toastContent, toastItem, toastTitle, toastViewport } from './variants';

const ToastVariants = {
  toastContent,
  toastItem,
  toastTitle,
  toastViewport
};

const ToastParts = {
  Viewport: Toaster
};

export { toast } from '@starwind-ui/runtime/toast';

export { Toaster, ToastVariants };

export default ToastParts;
