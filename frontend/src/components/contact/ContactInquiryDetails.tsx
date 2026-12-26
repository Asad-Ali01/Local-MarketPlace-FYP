
import { useEffect, useState } from "react";
import { Loader2, Pencil, Trash2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Alert,
  AlertDescription,
} from "@/components/ui/alert";

import ContactInquiryStatusBadge from "./ContactInquiryStatusBadge";

import type { IContact } from "@/types/contact.types";
import { formatContactDate } from "@/utils/contact.utils";

import { useUpdateContactStatus } from "@/hooks/useUpdateContactStatus";
import { useDeleteContact } from "@/hooks/useDeleteContact";

interface ContactInquiryDetailsProps {
  contact: IContact | null;
  setDeleteDialogModal: (open:boolean) => void,
  setContactDeleteId:(id:string) => void;
  onClose: () => void;
}

const ContactInquiryDetails = ({
  contact,
  setDeleteDialogModal,
  setContactDeleteId,
  onClose,
}: ContactInquiryDetailsProps) => {
  const [isEditing, setIsEditing] = useState(false);

  const [currentStatus, setCurrentStatus] =
    useState<IContact["status"]>(
      contact?.status ?? "PENDING"
    );

  const [selectedStatus, setSelectedStatus] =
    useState<IContact["status"]>(
      contact?.status ?? "PENDING"
    );

  const [errorMessage, setErrorMessage] = useState("");


  const { updateStatus, isUpdating } =
    useUpdateContactStatus();


  // Sync status whenever the selected contact changes
  useEffect(() => {
    if (contact) {
      setCurrentStatus(contact.status);
      setSelectedStatus(contact.status);
      setIsEditing(false);
      setErrorMessage("");
    
    }
  }, [contact?._id, contact?.status]);

  const handleEditStatus = () => {
    setSelectedStatus(currentStatus);
    setErrorMessage("");
    setIsEditing(true);
  };

  const handleUpdateStatus = async () => {
    if (!contact || selectedStatus === currentStatus) return;

    setErrorMessage("");

    const result = await updateStatus({
      contactId: contact._id,
      status: selectedStatus,
    });

    if (result.success) {
      setCurrentStatus(selectedStatus);
      setIsEditing(false);
    } else {
      setErrorMessage(result.message);
    }
  };

 

  const handleClose = () => {
    if (isUpdating) return;

    setIsEditing(false);
    setErrorMessage("");
   
    onClose();
  };

  return (
    <>
      <Dialog
        open={!!contact}
        onOpenChange={(open) => {
          if (!open) handleClose();
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          {contact && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="text-xl">
                    Inquiry Details
                  </DialogTitle>

                  <ContactInquiryStatusBadge
                    status={currentStatus}
                  />
                </div>
              </DialogHeader>

              <div className="space-y-5 pt-3">
                {/* Contact Information */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase text-muted-foreground">
                      Name
                    </p>

                    <p className="font-medium">
                      {contact.name}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase text-muted-foreground">
                      Email
                    </p>

                    <a
                      href={`mailto:${contact.email}`}
                      className="break-all font-medium text-primary hover:underline"
                    >
                      {contact.email}
                    </a>
                  </div>
                </div>

                {/* Subject */}
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase text-muted-foreground">
                    Subject
                  </p>

                  <p className="font-medium">
                    {contact.subject}
                  </p>
                </div>

                {/* Message */}
                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase text-muted-foreground">
                    Message
                  </p>

                  <div className="whitespace-pre-wrap break-words rounded-lg border bg-muted/40 p-4 text-sm leading-7">
                    {contact.message}
                  </div>
                </div>

                {/* Status Management */}
                <div className="space-y-3 rounded-lg border p-4">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold">
                      Inquiry Status
                    </p>

                    <p className="text-xs text-muted-foreground">
                      View or update the current inquiry status.
                    </p>
                  </div>

                  <Select
                    value={selectedStatus}
                    onValueChange={(value) =>
                      setSelectedStatus(
                        value as IContact["status"]
                      )
                    }
                    disabled={!isEditing || isUpdating}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="PENDING">
                        Pending
                      </SelectItem>

                      <SelectItem value="IN_PROGRESS">
                        In Progress
                      </SelectItem>

                      <SelectItem value="RESOLVED">
                        Resolved
                      </SelectItem>
                    </SelectContent>
                  </Select>

                  {errorMessage && (
                    <Alert variant="destructive">
                      <AlertDescription>
                        {errorMessage}
                      </AlertDescription>
                    </Alert>
                  )}

                  <Button
                    className="w-full gap-2"
                    disabled={
                      isUpdating ||
                     
                      (isEditing &&
                        selectedStatus === currentStatus)
                    }
                    onClick={
                      isEditing
                        ? handleUpdateStatus
                        : handleEditStatus
                    }
                  >
                    {isUpdating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Updating Status...
                      </>
                    ) : isEditing ? (
                      "Update Status"
                    ) : (
                      <>
                        <Pencil className="h-4 w-4" />
                        Edit Status
                      </>
                    )}
                  </Button>
                </div>

                {/* Timestamps */}
                <div className="grid gap-4 border-t pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Submitted At
                    </p>

                    <p className="text-sm font-medium">
                      {formatContactDate(contact.createdAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Last Updated
                    </p>

                    <p className="text-sm font-medium">
                      {formatContactDate(contact.updatedAt)}
                    </p>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-between">
                  <Button
                    variant="destructive"
                    className="gap-2"
                    disabled={ isUpdating}
                    onClick={() => {
                     setDeleteDialogModal(true)
                        setContactDeleteId(contact._id)
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete Inquiry
                  </Button>

                  <Button
                    variant="outline"
                    onClick={handleClose}
                    disabled={isUpdating}
                  >
                    Close
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      
    </>
  );
};

export default ContactInquiryDetails;
