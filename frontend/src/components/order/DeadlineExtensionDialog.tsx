import { useEffect, useMemo } from 'react';
import { Button, DatePicker, Input, Modal, message } from 'antd';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import dayjs, { type Dayjs } from 'dayjs';
import { useCreateDeadlineExtensionMutation } from '@/features/order/orderApi';
import {
  createDeadlineExtensionSchema,
  type DeadlineExtensionFormValues,
} from '@/schemas/deadlineExtension';

// Adjust the import path to match your project structure.

interface DeadlineExtensionDialogProps {
  open: boolean;
  onClose: () => void;
  orderId: string;
  currentDeadline: string | Date;
  createDeadlineExtension: ReturnType<typeof useCreateDeadlineExtensionMutation>[0];

  isLoading: boolean;
}

const DeadlineExtensionDialog = ({
  open,
  onClose,
  orderId,
  currentDeadline,
  createDeadlineExtension,
  isLoading,
}: DeadlineExtensionDialogProps) => {
  // 1. Validation schema
  const schema = useMemo(() => createDeadlineExtensionSchema(currentDeadline), [currentDeadline]);

  // 2. React Hook Form
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DeadlineExtensionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      requestedDeadline: '',
      reason: '',
    },
  });



  // 3. Reset form whenever the dialog opens
  useEffect(() => {
    if (open) {
      reset({
        requestedDeadline: '',
        reason: '',
      });
    }
  }, [open, reset]);

  // 4. Close dialog
  const handleClose = () => {
    if (isLoading) return;

    reset();
    onClose();
  };

  // 5. Submit request
  const onSubmit = async (values: DeadlineExtensionFormValues) => {
    try {
      await createDeadlineExtension({
        orderId,
        data: {
          // Send the selected date as the end of that day.
          requestedDeadline: dayjs(values.requestedDeadline).endOf('day').toISOString(),
          reason: values.reason.trim(),
        },
      }).unwrap();

      message.success('Deadline extension request sent successfully');

      reset();
      onClose();
    } catch (error) {
      const apiError = error as {
        data?: { message?: string };
      };

      message.error(apiError?.data?.message || 'Failed to send deadline extension request');
    }
  };

  // 6. Prevent selecting the current deadline or an earlier date
  const disablePreviousDates = (date: Dayjs) => {
    return !date.isAfter(dayjs(currentDeadline), 'day');
  };

  return (
    <Modal
      title="Request Deadline Extension"
      open={open}
      onCancel={handleClose}
      footer={null}
      centered
      destroyOnHidden
      maskClosable={!isLoading}
      keyboard={!isLoading}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Current deadline */}
        <div className="rounded-lg bg-gray-50 p-3">
          <p className="text-sm text-gray-500">Current deadline</p>

          <p className="mt-1 font-medium text-gray-800">
            {dayjs(currentDeadline).format('DD MMM YYYY')}
          </p>
        </div>

        {/* Requested deadline */}
        <div>
          <label className="mb-2 block text-sm font-medium">New requested deadline</label>

          <Controller
            name="requestedDeadline"
            control={control}
            render={({ field }) => (
              <DatePicker
                className="w-full"
                size="large"
                format="DD MMM YYYY"
                placeholder="Select a new deadline"
                disabledDate={disablePreviousDates}
                value={field.value ? dayjs(field.value, 'YYYY-MM-DD') : null}
                onChange={(date) => field.onChange(date ? date.format('YYYY-MM-DD') : '')}
                status={errors.requestedDeadline ? 'error' : ''}
              />
            )}
          />

          {errors.requestedDeadline && (
            <p className="mt-1 text-xs text-red-500">{errors.requestedDeadline.message}</p>
          )}
        </div>

        {/* Reason */}
        <div>
          <label className="mb-2 block text-sm font-medium">Reason for extension</label>

          <Controller
            name="reason"
            control={control}
            render={({ field }) => (
              <Input.TextArea
                {...field}
                rows={4}
                maxLength={500}
                showCount
                placeholder="Explain why you need additional time..."
                status={errors.reason ? 'error' : ''}
              />
            )}
          />

          {errors.reason && <p className="mt-1 text-xs text-red-500">{errors.reason.message}</p>}
        </div>

        {/* Information */}
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
          <p className="text-sm text-blue-800">
            Your request will be sent to the client for approval. The order deadline will only
            change if the client approves your request.
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-2">
          <Button onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>

          <Button type="primary" htmlType="submit" loading={isLoading}>
            Send Request
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default DeadlineExtensionDialog;
