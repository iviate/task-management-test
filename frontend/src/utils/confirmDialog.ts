import Swal from 'sweetalert2';

// Define the options for the confirmation dialog
type ConfirmDialogOptions = {
  title: string;
  text?: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
  confirmButtonColor?: string;
  cancelButtonColor?: string;
};

// Show a confirmation dialog with customizable options and return true if confirmed, false otherwise
export const showConfirmDialog = async ({
  title,
  text,
  confirmButtonText = 'Confirm',
  cancelButtonText = 'Cancel',
  confirmButtonColor = '#dc2626',
  cancelButtonColor = '#64748b',
}: ConfirmDialogOptions): Promise<boolean> => {
  const result = await Swal.fire({
    title,
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    confirmButtonColor,
    cancelButtonColor,
  });

  return result.isConfirmed;
};
