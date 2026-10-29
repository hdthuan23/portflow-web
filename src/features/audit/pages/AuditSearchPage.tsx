import { useState } from "react";
import { Alert, Button, Card, Drawer, Form, Input, Space, Table, Tag } from "antd";

import { DateTimeText } from "@/shared/components/data/DateText";
import { PageHeader } from "@/shared/components/page/PageHeader";
import { errorMessage } from "@/shared/lib/problem";

import type { AuditEntry } from "../api/audit";
import { useAuditSearch } from "../hooks/useAudit";
import { AuditEntryDetails } from "./AuditTimelinePage";

interface SearchForm {
  entityType?: string;
  entityId?: string;
  action?: string;
}

export function AuditSearchPage() {
  const [form] = Form.useForm<SearchForm>();
  const [params, setParams] = useState<SearchForm>({});
  const [selected, setSelected] = useState<AuditEntry>();
  const query = useAuditSearch(params, Object.keys(params).length > 0);

  return (
    <>
      <PageHeader title="Tra cứu audit" subtitle="Tìm kiếm tối đa 500 audit entry theo entity và action." />
      <Card style={{ marginBottom: 16 }}>
        <Form
          form={form}
          layout="inline"
          onFinish={(values) =>
            setParams(
              Object.fromEntries(
                Object.entries(values).filter(([, value]) => typeof value === "string" && value.trim()),
              ),
            )
          }
        >
          <Form.Item name="entityType" label="Entity type"><Input placeholder="VOLUME_PERIOD" /></Form.Item>
          <Form.Item name="entityId" label="Entity ID"><Input placeholder="UUID" /></Form.Item>
          <Form.Item name="action" label="Action"><Input placeholder="PERIOD_LOCKED" /></Form.Item>
          <Form.Item><Space><Button type="primary" htmlType="submit">Tra cứu</Button><Button onClick={() => { form.resetFields(); setParams({}); }}>Xóa lọc</Button></Space></Form.Item>
        </Form>
      </Card>
      {query.isError && <Alert type="error" showIcon message="Không tải được dữ liệu audit" description={errorMessage(query.error)} />}
      <Card>
        <Table
          rowKey="id"
          loading={query.isLoading}
          dataSource={query.data ?? []}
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
