import { Card, Col, Empty, Row, Segmented, Statistic, Typography } from "antd";

import { useSession } from "@/features/auth";
import { PageHeader } from "@/shared/components/page/PageHeader";

function greeting(hour: number): string {
  if (hour < 11) return "Chào buổi sáng";
  if (hour < 14) return "Chào buổi trưa";
  if (hour < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

/** Inbox: việc cần xử lý của người dùng (F03). Hiện là khung bố cục, chưa có dữ liệu. */
export function InboxPage() {
  const { me } = useSession();

  return (
    <>
      <PageHeader
        title={`${greeting(new Date().getHours())}, ${me.fullName}`}
        subtitle={me.department ? `${me.department.name} · Việc cần bạn xử lý hôm nay` : undefined}
      />
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {[
          { title: "Chờ tôi duyệt", value: 0 },
          { title: "Tôi đã gửi", value: 0 },
          { title: "Quá hạn", value: 0 },
          { title: "Đang thay mặt", value: me.actingFor.length },
        ].map((stat) => (
          <Col key={stat.title} xs={12} md={6}>
            <Card size="small">
              <Statistic title={stat.title} value={stat.value} />
            </Card>
          </Col>
        ))}
      </Row>
      <Card
        title="Việc cần xử lý"
        extra={<Segmented size="small" options={["Tất cả", "Hợp đồng", "Thanh toán"]} />}
      >
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <Typography.Text type="secondary">
              Không có hồ sơ nào đang chờ bạn. (Inbox sẽ có dữ liệu khi F03 Workflow hoàn thành.)
            </Typography.Text>
          }
        />
      </Card>
    </>
  );
}
