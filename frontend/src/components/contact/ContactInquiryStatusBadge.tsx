
import { Badge } from "@/components/ui/badge";
import type { IContact } from "@/types/contact.types";
import { getContactStatusStyle } from "@/utils/contact.utils";


interface ContactInquiryStatusBadgeProps {
  status: IContact["status"];
}

const ContactInquiryStatusBadge = ({
  status,
}: ContactInquiryStatusBadgeProps) => {
  return (
    <Badge
      variant="outline"
      className={getContactStatusStyle(status)}
    >
      {status.replace("_", " ")}
    </Badge>
  );
};

export default ContactInquiryStatusBadge;
