import { useState } from 'react';
import { RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useContactInquiries } from '@/hooks/useContactInquiries';
import { useContactInquiryStats } from '@/hooks/useContactInquiryStats';
import type { ContactSortOption, ContactStatusFilter, IContact } from '@/types/contact.types';
import ContactInquiryStats from '@/components/contact/ContactInquiryStats';
import ContactInquiryTable from '@/components/contact/ContactInquiryTable';
import ContactInquiryDetails from '@/components/contact/ContactInquiryDetails';
import DeleteContactDialog from '@/components/contact/DeleteContactDialog';
import { useDeleteContact } from '@/hooks/useDeleteContact';
import ContactInquiryFilters from '@/components/contact/ContactInquiryFilters';
import { useFilteredContacts } from '@/hooks/useFilteredContacts';

const ContactInquiriesPage = () => {
  const [selectedContact, setSelectedContact] = useState<IContact | null>(null);
  const [contactIdToDelete, setContactIdToDelete] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<ContactSortOption>('newest');

  const [statusFilter, setStatusFilter] = useState<ContactStatusFilter>('ALL');
  const {
    contacts,
    isLoading,
    isFetching,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useContactInquiries();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const [deleteErrorMessage, setDeleteErrorMessage] = useState('');

  const { deleteContact, isDeleting } = useDeleteContact();
  const stats = useContactInquiryStats(contacts);
  const filteredContacts = useFilteredContacts({
  contacts,
  sortBy,
  statusFilter,
});
  const handleDeleteContact = async () => {
    if (!contactIdToDelete) return;

    setDeleteErrorMessage('');

    const result = await deleteContact(contactIdToDelete);

    if (result.success) {
      setIsDeleteDialogOpen(false);
      setSelectedContact(null);
      //   onClose();
    } else {
      setDeleteErrorMessage(result.message);
    }
  };
  
  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Contact Inquiries</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage and respond to messages submitted through your contact form.
          </p>
        </div>

        <Button variant="outline" onClick={() => refetch()} disabled={isFetching} className="gap-2">
          <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Statistics */}
      <ContactInquiryStats stats={stats} />

      {/* Error */}
      {isError && (
        <Alert variant="destructive">
          <AlertTitle>Something went wrong</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            <span>Unable to load contact inquiries.</span>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Inquiries */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>All Inquiries</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                View messages submitted by users.
              </p>
            </div>

            <Badge variant="secondary">{contacts.length} loaded</Badge>
          </div>
        </CardHeader>

        <CardContent>
          <div className="space-y-4">
            <ContactInquiryFilters
              sortBy={sortBy}
              status={statusFilter}
              onSortChange={setSortBy}
              onStatusChange={setStatusFilter}
            />
            <ContactInquiryTable
              onDeleteDialogModel={setIsDeleteDialogOpen}
              setContactToDelete={setContactIdToDelete}
              contacts={filteredContacts}
              isLoading={isLoading}
              isError={isError}
              onView={setSelectedContact}
            />

            {hasNextPage && (
              <div className="mt-5 flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  className="min-w-36 gap-2"
                >
                  {isFetchingNextPage ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    'Load More'
                  )}
                </Button>
              </div>
            )}

            {!hasNextPage && contacts.length > 0 && (
              <p className="mt-5 text-center text-sm text-muted-foreground">
                You've reached the end of the inquiries.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Details */}
            <ContactInquiryDetails
            contact={selectedContact}
            setContactDeleteId={setContactIdToDelete}
            setDeleteDialogModal={setIsDeleteDialogOpen}
            onClose={() => setSelectedContact(null)}
            />
      <DeleteContactDialog
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
          setIsDeleteDialogOpen(open);

          if (!open) {
            setDeleteErrorMessage('');
          }
        }}
        contactName={selectedContact?.name ?? ''}
        isDeleting={isDeleting}
        errorMessage={deleteErrorMessage}
        onConfirm={handleDeleteContact}
      />
    </div>
  );
};

export default ContactInquiriesPage;
