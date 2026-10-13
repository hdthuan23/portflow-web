import type { ReactNode } from "react";
import { Card, Empty, Typography } from "antd";

import { PageHeader } from "./PageHeader";

interface Props {
  title: string;
  subtitle?: string;
  /** Feature/spec sẽ hiện thực màn hình này, vd "F02". */
  feature?: string;
  extra?: ReactNode;
}

/** Khung tạm cho màn hình chưa làm: đúng layout (tiêu đề + vùng nội dung) để duyệt bố cục. */
export function PlaceholderPage({ title, subtitle, feature, extra }: Props) {
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} extra={extra} />
      <Card>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <Typography.Text type="secondary">
              Màn hình đang được phát triển{feature ? ` (${feature})` : ""}.
            </Typography.Text>
          }
        />
      </Card>
    </>
  );
}
