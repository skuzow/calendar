import Toaster from './Toaster.astro';
import {
  toastClose,
  toastContent,
  toastDescription,
  toastIcon,
  toastItem,
  toastTitle,
  toastViewport
} from './variants';

const ToastVariants = {
  toastClose,
  toastContent,
  toastDescription,
  toastIcon,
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
