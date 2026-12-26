import { useUpdateContactStatusMutation } from "@/features/contact/contactApi";
import type { IUpdateContactStatusRequest } from "@/types/contact.types";
import { getErrorMessage } from "@/utils/getErrorMessageFromErrorObject";

export const useUpdateContactStatus = () => {
  const [
    updateContactStatus,
    { isLoading, error, isSuccess, reset },
  ] = useUpdateContactStatusMutation();

  const updateStatus = async (
    payload: IUpdateContactStatusRequest  
  ) => {
    try {
      const response = await updateContactStatus(payload).unwrap();

      return {
        success: true,
        data: response,
        message: "Inquiry status updated successfully.",
      };
    } catch (error) {
      return {
        success: false,
        error,
        message: getErrorMessage(error),
      };
    }
  };

  return {
    updateStatus,
    isUpdating: isLoading,
    updateError: error,
    isSuccess,
    reset,
  };
};

