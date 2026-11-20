import { useState } from "react";
import { Button, Table } from "antd";
import { Link } from "react-router-dom";
import { Can } from "@/features/auth";
import { PageHeader } from "@/shared/components/page/PageHeader";
import { ProblemAlert } from "@/shared/components/feedback/ProblemAlert";
import { formatDate, formatNumber } from "@/shared/lib/format";
import { usePaymentSheets } from "../hooks/useBilling";

export function PaymentSheetListPage() {
  const [page, setPage] = useState(0);
  const sheets = usePaymentSheets(undefined, page, 20);
  return (
    <>
      <PageHeader
        title="Thanh toán"
        subtitle="Bảng thanh toán từ hợp đồng và kỳ sản lượng đã khóa."
        extra={
          <Can permission="PaymentSheet.Create">
            <Link to="/billing/new">
              <Button type="primary">Lập bảng</Button>
            </Link>
          </Can>
        }
      />
      {sheets.isError && <ProblemAlert error={sheets.error} />}
      <Table
        rowKey="id"
        loading={sheets.isFetching}
        dataSource={sheets.data?.items ?? []}
        pagination={{
          current: page + 1,
          pageSize: 20,
          total: sheets.data?.total ?? 0,
          showSizeChanger: false,
          onChange: (value) => setPage(value - 1),
        }}
        columns={[
          {
            title: "Số bảng",
            render: (_, row) => <Link to={`/billing/${row.id}`}>{row.number}</Link>,
          },
          {
            title: "Kỳ",
            render: (_, row) => `${formatDate(row.periodFrom)} – ${formatDate(row.periodTo)}`,
          },
          { title: "Trạng thái", dataIndex: "status" },
          {
            title: "Tổng thanh toán",
            render: (_, row) => `${formatNumber(row.grandTotal)} ${row.currency}`,
          },
        ]}
      />
    </>
  );
}
