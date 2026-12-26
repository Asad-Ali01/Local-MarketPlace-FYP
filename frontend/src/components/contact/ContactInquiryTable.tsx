import { Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Eye, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';

import ContactInquiryStatusBadge from './ContactInquiryStatusBadge';
import type { IContact } from '@/types/contact.types';
import { formatContactDate } from '@/utils/contact.utils';

interface ContactInquiryTableProps {
  contacts: IContact[];
  isLoading: boolean;
  isError: boolean;
  onView: (contact: IContact) => void;
  setContactToDelete: (contact: string) => void;
  onDeleteDialogModel: (open: boolean) => void;
}

const ContactInquiryTable = ({
  contacts,
  isLoading,
  isError,
  onView,
  setContactToDelete,
  onDeleteDialogModel,
}: ContactInquiryTableProps) => {
  const columns: ColumnsType<IContact> = [
    {
      title: 'CONTACT',
      key: 'contact',
      render: (_, record) => (
        <div className="flex flex-col gap-1">
          <span className="font-medium">{record.name}</span>
          <span className="text-xs text-muted-foreground">{record.email}</span>
        </div>
      ),
    },
    {
      title: 'SUBJECT',
      dataIndex: 'subject',
      key: 'subject',
      render: (subject: string) => <span className="font-medium">{subject}</span>,
    },
    {
      title: 'MESSAGE',
      dataIndex: 'message',
      key: 'message',
      render: (message: string) => (
        <span className="block max-w-[250px] truncate text-sm text-muted-foreground">
          {message}
        </span>
      ),
    },
    {
      title: 'STATUS',
      dataIndex: 'status',
      key: 'status',
      render: (status: IContact['status']) => <ContactInquiryStatusBadge status={status} />,
    },
    {
      title: 'SUBMITTED',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => (
        <span className="whitespace-nowrap text-sm text-muted-foreground">
          {formatContactDate(date)}
        </span>
      ),
    },
    {
      title: 'ACTION',
      key: 'action',
      align: 'right',
      render: (_, record) => (
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" className="gap-2" onClick={() => onView(record)}>
            <Eye className="h-4 w-4" />
            View
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => {
              onDeleteDialogModel(true);
              setContactToDelete(record._id);
            }}
            title="Delete inquiry"
          >
            <Trash2 className="h-4 w-4" />
            
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="overflow-hidden rounded-md border">
      <Table<IContact>
        rowKey="_id"
        columns={columns}
        dataSource={contacts}
        loading={isLoading}
        pagination={false}
        scroll={{ x: 850 }}
        size="middle"
        locale={{
          emptyText: isError ? 'Unable to load inquiries' : 'No contact inquiries found',
        }}
      />
    </div>
  );
};

export default ContactInquiryTable;
