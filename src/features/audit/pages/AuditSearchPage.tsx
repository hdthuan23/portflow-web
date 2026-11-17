import { useState } from "react";
import { Alert, Button, Card, DatePicker, Drawer, Form, Input, Space, Table, Tag } from "antd";
import dayjs from "dayjs";

import { DateTimeText } from "@/shared/components/data/DateText";
import { PageHeader } from "@/shared/components/page/PageHeader";
import { errorMessage } from "@/shared/lib/problem";

import { exportAudit, type AuditEntry, type AuditSearchParams } from "../api/audit";
import { useAuditSearch } from "../hooks/useAudit";
import { AuditEntryDetails } from "./AuditTimelinePage";

interface SearchForm {
  entityType?: string;
  entityId?: string;
  actorId?: string;
  action?: string;
  correlationId?: string;
  dates?: [dayjs.Dayjs, dayjs.Dayjs];
}

export function AuditSearchPage() {
  const [form] = Form.useForm<SearchForm>();
  const [params, setParams] = useState<AuditSearchParams>({});
  const [selected, setSelected] = useState<AuditEntry>();
  const [exportError, setExportError] = useState<string>();
  const query = useAuditSearch(params, Object.keys(params).some((key) => key !== "page" && key !== "size"));

  const download = async () => {
    try {
      const blob = await exportAudit(params);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "audit-export.csv";
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setExportError("Không xuất được tệp audit. Hãy chọn khoảng thời gian hợp lệ và thử lại.");
    }
  };

  return (
    <>
      <PageHeader title="Tra cứu audit" subtitle="Lọc theo entity, actor, action, correlation và thời gian." />
      <Card style={{ marginBottom: 16 }}>
        <Form form={form} layout="inline" onFinish={(values) => {
          const { dates, ...filters } = values;
          const next: AuditSearchParams = { ...filters, page: 1, size: 50 };
          if (dates?.[0] && dates[1]) {
            next.from = dates[0].startOf("day").toISOString();
            next.to = dates[1].endOf("day").toISOString();
          }
          setParams(next);
        }}>
          <Form.Item name="entityType" label="Entity type"><Input placeholder="VOLUME_PERIOD" /></Form.Item>
          <Form.Item name="entityId" label="Entity ID"><Input placeholder="UUID" /></Form.Item>
          <Form.Item name="actorId" label="Actor ID"><Input placeholder="UUID" /></Form.Item>
          <Form.Item name="action" label="Action"><Input placeholder="PERIOD_LOCKED" /></Form.Item>
          <Form.Item name="correlationId" label="Correlation"><Input /></Form.Item>
          <Form.Item name="dates" label="Khoảng thời gian"><DatePicker.RangePicker /></Form.Item>
          <Form.Item><Space>
            <Button type="primary" htmlType="submit">Tra cứu</Button>
            <Button onClick={() => { form.resetFields(); setParams({}); }}>Xóa lọc</Button>
            <Button onClick={() => void download()} disabled={!query.data?.items.length || !params.from || !params.to}>Xuất CSV</Button>
          </Space></Form.Item>
        </Form>
      </Card>
      {query.isError && <Alert type="error" showIcon message="Không tải được dữ liệu audit" description={errorMessage(query.error)} />}
      {exportError && <Alert type="error" showIcon closable message={exportError} style={{ marginBottom: 16 }} />}
      <Card>
        <Table
          rowKey="id"
          loading={query.isLoading}
          dataSource={query.data?.items ?? []}
          pagination={{ current: query.data?.page ?? 1, pageSize: query.data?.size ?? 50, total: query.data?.total ?? 0, showSizeChanger: true, onChange: (page, size) => setParams((current) => ({ ...current, page, size })) }}
          onRow={(record) => ({ onClick: () => setSelected(record), style: { cursor: "pointer" } })}
          columns={[
            { title: "ID", dataIndex: "id" },
            { title: "Thời gian", render: (_: unknown, record: AuditEntry) => <DateTimeText value={record.occurredAt} /> },
            { title: "Kind", render: (_: unknown, record: AuditEntry) => <Tag>{record.kind}</Tag> },
            { title: "Actor", dataIndex: "actorNameSnapshot" },
            { title: "Action", dataIndex: "action" },
            { title: "Entity", render: (_: unknown, record: AuditEntry) => `${record.entityType} / ${record.entityId}` },
          ]}
        />
      </Card>
      <Drawer open={!!selected} onClose={() => setSelected(undefined)} title={`Audit entry #${selected?.id ?? ""}`} width={620}>
        {selected && <AuditEntryDetails entry={selected} />}
      </Drawer>
    </>
  );
}
