import { Alert, Card, Input, Space, Table, Tag, Typography } from "antd";
import { useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/shared/components/page/PageHeader";
import { useActiveContracts } from "../hooks/useVolume";

export function VolumeContractLookupPage() {
  const [search, setSearch] = useState("");
  const contracts = useActiveContracts();

  const filtered = (contracts.data ?? []).filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.contractNumber.toLowerCase().includes(q) ||
      item.customerName.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <PageHeader
        title="Tra cứu Hợp đồng Khai thác"
        subtitle="Thông tin hợp đồng dịch vụ đang có hiệu lực để phục vụ kiểm tra điều kiện khai thác và đối soát sản lượng cảng."
      />

      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
        message="Dành cho Phòng Khai thác"
        description="Danh sách hợp đồng dịch vụ cảng đang hiệu lực (ACTIVE). Dữ liệu được trích xuất trực tiếp từ module Hợp đồng để phục vụ đối chiếu sản lượng. Không hiển thị các trường giá trị tài chính và điều khoản thanh toán nội bộ của Phòng Kinh doanh."
      />

      <Card style={{ marginBottom: 16 }}>
        <Space wrap align="center">
          <Typography.Text strong>Tìm kiếm:</Typography.Text>
          <Input.Search
            placeholder="Tìm theo số HĐ, tên khách hàng..."
            allowClear
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 320 }}
          />
        </Space>
      </Card>

      <Card title={`Danh sách hợp đồng hiệu lực (${filtered.length})`} loading={contracts.isLoading}>
        <Table
          rowKey="contractId"
          dataSource={filtered}
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: "Không có hợp đồng hiệu lực" }}
          columns={[
            {
              title: "Số HĐ",
              dataIndex: "contractNumber",
              render: (text) => <Typography.Text strong>{text}</Typography.Text>,
            },
            {
              title: "Khách hàng",
              dataIndex: "customerName",
            },
            {
              title: "Hiệu lực từ",
              dataIndex: "effectiveFrom",
            },
            {
              title: "Hiệu lực đến",
              dataIndex: "effectiveTo",
            },
            {
              title: "Trạng thái",
              render: () => <Tag color="green">ĐANG HIỆU LỰC (ACTIVE)</Tag>,
            },
            {
              title: "Thao tác",
              render: (_, row) => (
                <Link to={`/volume/periods/new?contractId=${row.contractId}`}>
                  <Typography.Link>Tạo kỳ sản lượng</Typography.Link>
                </Link>
              ),
            },
          ]}
        />
      </Card>
    </>
  );
}
