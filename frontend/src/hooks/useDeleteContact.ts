import { useDeleteContactMutation } from '@/features/contact/contactApi';
import { getErrorMessage } from '@/utils/getErrorMessageFromErrorObject';

interface DeleteContactResult {
  success: boolean;
  message: string;
}

export const useDeleteContact = () => {
  const [deleteContact, { isLoading, error, reset }] = useDeleteContactMutation();

  const handleDeleteContact = async (contactId: string): Promise<DeleteContactResult> => {
    try {
      await deleteContact(contactId).unwrap();

      return {
        success: true,
        message: 'Contact inquiry deleted successfully.',
      };
    } catch (error: unknown) {
      return {
        success: false,
        message: getErrorMessage(error),
      };
    }
  };

  return {
    deleteContact: handleDeleteContact,
    isDeleting: isLoading,
    deleteError: error,
    reset,
  };
};
