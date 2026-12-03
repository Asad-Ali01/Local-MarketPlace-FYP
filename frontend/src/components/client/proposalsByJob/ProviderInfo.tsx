
import type { IProvider } from "@/types/gig.types";
import { getInitials } from "@/utils/proposal.utils";
import { Avatar, Space, Tag, Typography } from "antd";
import { MapPin, Star } from "lucide-react";

const { Text } = Typography;

interface ProviderInfoProps {
  provider: IProvider;
  avatarSize?: number;
}

const ProviderInfo = ({
  provider,
  avatarSize = 54,
}: ProviderInfoProps) => {
  return (
    <Space align="start" size={12}>
      <Avatar
        size={avatarSize}
        src={provider.avatar?.url}
        className="shrink-0 bg-blue-100 font-semibold text-blue-700"
      >
        {getInitials(provider.name || "Provider")}
      </Avatar>

      <div className="min-w-0">
        <Text strong className="block break-words">
          {provider.name}
        </Text>

        <Text type="secondary" className="text-sm">
          {provider.title || "Freelance Provider"}
        </Text>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          {typeof provider.rating === "number" && (
            <Space size={4}>
              <Star
                size={14}
                className="fill-amber-400 text-amber-400"
              />
              <Text type="secondary" className="text-xs">
                {provider.rating.toFixed(1)} (
                {provider.reviewsCount ?? 0} reviews)
              </Text>
            </Space>
          )}

          {provider.location && (
            <Space size={4}>
              <MapPin size={13} />
              <Text type="secondary" className="text-xs">
                {provider.location.coordinates}
              </Text>
            </Space>
          )}
        </div>

        {provider.skills?.length ? (
          <div className="mt-2 flex flex-wrap gap-1">
            {provider.skills.slice(0, 5).map((skill) => (
              <Tag key={skill}>{skill}</Tag>
            ))}

            {provider.skills.length > 5 && (
              <Tag>+{provider.skills.length - 5} more</Tag>
            )}
          </div>
        ) : null}
      </div>
    </Space>
  );
};

export default ProviderInfo;
