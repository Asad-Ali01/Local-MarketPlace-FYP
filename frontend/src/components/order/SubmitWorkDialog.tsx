
import { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Divider,
  Form,
  Input,
  message,
  Modal,
  Space,
  Typography,
  Upload,
} from "antd";

import type {
  UploadFile,
  RcFile,
} from "antd/es/upload/interface";

import {
  PlusOutlined,
  DeleteOutlined,
  UploadOutlined,
  LinkOutlined,
} from "@ant-design/icons";

import type {
  ISubmissionLink,
  IWorkSubmission,
} from "@/types/order.types";

import {
  useCreateWorkSubmissionMutation,
} from "@/features/order/orderApi";

const { TextArea } = Input;
const { Text, Title } = Typography;

interface IWorkSubmissionFormValues {
  message: string;
  links?: ISubmissionLink[];
}

interface IWorkSubmissionFormProps {
  orderId: string;
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

type AttachmentType = "image" | "document" | "video";

const getAttachmentType = (
  mimetype: string
): AttachmentType | null => {
  if (mimetype.startsWith("image/")) return "image";

  if (mimetype.startsWith("video/")) return "video";

  if (mimetype === "application/pdf") return "document";

  return null;
};

const getMaxFileSize = (type: AttachmentType) => {
  switch (type) {
    case "image":
      return 10 * 1024 * 1024;

    case "document":
      return 20 * 1024 * 1024;

    case "video":
      return 50 * 1024 * 1024;
  }
};

const MAX_FILES = 5;

const WorkSubmissionForm = ({
  orderId,
  open,
  onClose,
  onSuccess,
}: IWorkSubmissionFormProps) => {
  const [form] = Form.useForm<IWorkSubmissionFormValues>();

  const [fileList, setFileList] = useState<UploadFile[]>([]);
console.log("OPnme: ",open)
  const [createWorkSubmission, { isLoading }] =
    useCreateWorkSubmissionMutation();

  // Validate individual files
  const beforeUpload = (file: RcFile) => {
    const type = getAttachmentType(file.type);

    if (!type) {
      message.error(
        "Only images, PDF files, and videos are allowed."
      );

      return Upload.LIST_IGNORE;
    }

    const maxSize = getMaxFileSize(type);

    if (file.size > maxSize) {
      message.error(
        `${file.name} exceeds the ${maxSize / (1024 * 1024)} MB limit.`
      );

      return Upload.LIST_IGNORE;
    }

    // Prevent automatic upload
    return false;
  };

  // Validate total and category-specific limits
  const handleFileChange = (info: {
    fileList: UploadFile[];
  }) => {
    const acceptedFiles: UploadFile[] = [];

    const counts = {
      image: 0,
      document: 0,
      video: 0,
    };

    let rejectedFiles = false;

    for (const file of info.fileList) {
      const rawFile = file.originFileObj;

      if (!rawFile) continue;

      const type = getAttachmentType(rawFile.type);

      if (!type) continue;

      if (acceptedFiles.length >= MAX_FILES) {
        rejectedFiles = true;
        continue;
      }

      const categoryLimit = {
        image: 3,
        document: 1,
        video: 1,
      };

      if (counts[type] >= categoryLimit[type]) {
        rejectedFiles = true;
        continue;
      }

      counts[type]++;

      acceptedFiles.push(file);
    }

    setFileList(acceptedFiles);

    if (rejectedFiles) {
      message.warning(
        "Maximum 5 files: 3 images, 1 PDF, and 1 video."
      );
    }
  };

  // Reset form and close modal
  const handleClose = () => {
    if (isLoading) return;

    form.resetFields();
    setFileList([]);

    onClose();
  };

  // Submit work
  const handleSubmit = async (
    values: IWorkSubmissionFormValues
  ) => {
    try {
      const formData = new FormData();

      formData.append("message", values.message.trim());

      formData.append(
        "links",
        JSON.stringify(values.links || [])
      );

      fileList.forEach((file) => {
        if (file.originFileObj) {
          formData.append(
            "attachments",
            file.originFileObj
          );
        }
      });

      const response = await createWorkSubmission({
        orderId,
        formData,
      }).unwrap();

      message.success("Work submitted successfully!");

      form.resetFields();
      setFileList([]);

      onSuccess?.();

      onClose();
    } catch (error) {
      const errorMessage =
        typeof error === "object" &&
        error !== null &&
        "data" in error &&
        typeof error.data === "object" &&
        error.data !== null &&
        "message" in error.data
          ? String(error.data.message)
          : "Failed to submit work. Please try again.";

      message.error(errorMessage);
    }
  };

  return (
    <Modal
      title={
        <div>
          <Title level={4} className="!mb-1">
            Submit Your Work
          </Title>

          <Text type="secondary" className="text-sm font-normal">
            Share your completed work with the client.
            Attach files and provide useful links.
          </Text>
        </div>
      }
      open={open}
      onCancel={handleClose}
      footer={null}
      width={720}
      centered
      destroyOnHidden
      maskClosable={!isLoading}
      closable={!isLoading}
      keyboard={!isLoading}
    >
      <Space
        orientation="vertical"
        size="large"
        className="w-full"
      >
        <Alert
          type="info"
          showIcon
          title="Before submitting"
          description="Make sure your work is complete and all required files and links are included."
        />

        <Form
          form={form}
          layout="vertical"
          initialValues={{ links: [] }}
          onFinish={handleSubmit}
          disabled={isLoading}
        >
          {/* Submission message */}
          <Form.Item
            label="Submission Message"
            name="message"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "Please describe your completed work.",
              },
              {
                max: 3000,
                message: "Message cannot exceed 3000 characters.",
              },
            ]}
          >
            <TextArea
              rows={5}
              maxLength={3000}
              showCount
              placeholder="Describe what you have completed, important details, and instructions for the client..."
            />
          </Form.Item>

          <Divider />

          {/* Attachments */}
          <div className="mb-3">
            <Text strong>Attachments</Text>

            <div>
              <Text type="secondary" className="text-xs">
                Maximum 5 files: 3 images, 1 PDF, and 1 video.
              </Text>
            </div>
          </div>

          <Upload.Dragger
            multiple
            accept=".jpg,.jpeg,.png,.webp,.pdf,.mp4,.mov,.webm"
            beforeUpload={beforeUpload}
            onChange={handleFileChange}
            onRemove={() => true}
            fileList={fileList}
            disabled={isLoading}
            showUploadList={{
              showPreviewIcon: false,
              showDownloadIcon: false,
            }}
          >
            <p>
              <UploadOutlined className="text-2xl" />
            </p>

            <p className="ant-upload-text">
              Click or drag files to upload
            </p>

            <p className="ant-upload-hint">
              JPG, PNG, WEBP, PDF, MP4, MOV, WEBM
            </p>
          </Upload.Dragger>

          <Divider />

          {/* Project links */}
          <div className="mb-4">
            <Text strong>
              <LinkOutlined className="mr-2" />
              Project Links
            </Text>

            <div>
              <Text type="secondary" className="text-xs">
                Add links to your live website, GitHub repository,
                or other project resources.
              </Text>
            </div>
          </div>

          <Form.List name="links">
            {(fields, { add, remove }) => (
              <Space
                orientation="vertical"
                className="w-full"
                size="middle"
              >
                {fields.map(({ key, name, ...restField }) => (
                  <Card
                    key={key}
                    size="small"
                    className="w-full"
                  >
                    <div className="flex items-start gap-2">
                      <div className="flex-1">
                        <Form.Item
                          {...restField}
                          name={[name, "title"]}
                          label="Link Title"
                          rules={[
                            {
                              required: true,
                              whitespace: true,
                              message: "Enter a link title.",
                            },
                          ]}
                        >
                          <Input placeholder="e.g. Live Website" />
                        </Form.Item>

                        <Form.Item
                          {...restField}
                          name={[name, "url"]}
                          label="URL"
                          rules={[
                            {
                              required: true,
                              whitespace: true,
                              message: "Enter a URL.",
                            },
                            {
                              type: "url",
                              message: "Enter a valid URL.",
                            },
                          ]}
                        >
                          <Input placeholder="https://example.com" />
                        </Form.Item>
                      </div>

                      <Button
                        danger
                        type="text"
                        icon={<DeleteOutlined />}
                        onClick={() => remove(name)}
                        className="mt-8"
                      />
                    </div>
                  </Card>
                ))}

                <Button
                  type="dashed"
                  icon={<PlusOutlined />}
                  onClick={() => add()}
                  block
                  disabled={fields.length >= 5}
                >
                  Add Project Link
                </Button>

                {fields.length >= 5 && (
                  <Text type="secondary" className="text-xs">
                    Maximum 5 links allowed.
                  </Text>
                )}
              </Space>
            )}
          </Form.List>

          <Divider />

          {/* Submit */}
          <div className="flex justify-end gap-2">
            <Button
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </Button>

            <Button
              type="primary"
              htmlType="submit"
              loading={isLoading}
              disabled={isLoading}
            >
              Submit Work
            </Button>
          </div>
        </Form>
      </Space>
    </Modal>
  );
};

export default WorkSubmissionForm;
