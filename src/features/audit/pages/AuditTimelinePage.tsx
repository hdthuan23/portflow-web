import { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  DatePicker,
  Descriptions,
  Drawer,
  Empty,
  Flex,
  Pagination,
  Segmented,
  Space,
  Tag,
  Timeline,
  Typography,
} from "antd";
import { Link, useParams } from "react-router-dom";
import dayjs, { type Dayjs } from "dayjs";

import { DateTimeText } from "@/shared/components/data/DateText";
import { PageHeader } from "@/shared/components/page/PageHeader";
import { errorMessage } from "@/shared/lib/problem";

import type { AuditEntry, AuditKind } from "../api/audit";
import { useAuditEntry, useAuditTimeline, useVerifyAuditChain } from "../hooks/useAudit";

const actionLabels: Record<string, string> = {
  PERIOD_LOCKED: "Khóa kỳ",
  PERIOD_REOPENED: "Mở lại kỳ",
  RECORD_CONFIRMED: "Xác nhận sản lượng",
  IMPORT_COMMITTED: "Hoàn tất import",
  ATTEMPT_DENIED: "Từ chối thao tác",
  ENTITY_UPDATE: "Cập nhật dữ liệu",
  ENTITY_INSERT: "Tạo dữ liệu",
  ENTITY_DELETE: "Xóa dữ liệu",
};

const kindColors: Record<AuditKind, string> = {
  BUSINESS: "blue",
  TECHNICAL: "default",
  SECURITY: "volcano",
};

export function AuditTimelinePage() {
  const { documentType, documentId } = useParams();
  const [page, setPage] = useState(1);
  const timeline = useAuditTimeline(documentType, documentId, page, 50);
  const [filter, setFilter] = useState<AuditKind | "ALL">("ALL");
  const [selectedId, setSelectedId] = useState<number>();
  const [verifyOpen, setVerifyOpen] = useState(false);
  const entries = useMemo(
    () => (timeline.data?.items ?? []).filter((entry) => filter === "ALL" || entry.kind === filter),
    [filter, timeline.data],
  );

  if (timeline.isLoading) return <Card loading />;
  if (timeline.isError) {
    return <Alert type="error" showIcon message="Không tải được audit timeline" description={errorMessage(timeline.error)} />;
  }

  return (
    <>
      <PageHeader
        title="Lịch sử hồ sơ"
        subtitle={`${documentType ?? "—"} / ${documentId ?? "—"}`}
        extra={
          <Space>
            <Button onClick={() => setVerifyOpen(true)}>Verify hash-chain</Button>
            {documentType === "VOLUME_PERIOD" && documentId && <Link to={`/volume?periodId=${encodeURIComponent(documentId)}`}><Button>Về kỳ sản lượng</Button></Link>}
          </Space>
        }
      />
      <Card>
        <Flex justify="space-between" align="center" wrap gap={12} style={{ marginBottom: 16 }}>
          <Segmented
            value={filter}
            onChange={(value) => setFilter(value as AuditKind | "ALL")}
            options={[
              { label: "Tất cả", value: "ALL" },
              { label: "Nghiệp vụ", value: "BUSINESS" },
              { label: "Kỹ thuật", value: "TECHNICAL" },
              { label: "Bảo mật", value: "SECURITY" },
            ]}
          />
          <Typography.Text type="secondary">{timeline.data?.total ?? entries.length} bản ghi</Typography.Text>
        </Flex>
        {entries.length === 0 ? (
          <Empty description="Chưa có audit entry" />
        ) : (
          <Timeline
            items={entries.map((entry) => ({
              color: kindColors[entry.kind],
              children: (
                <Card size="small" hoverable onClick={() => setSelectedId(entry.id)}>
                  <Flex justify="space-between" gap={12} wrap>
                    <Space wrap>
                      <Tag color={kindColors[entry.kind]}>{entry.kind}</Tag>
                      <Typography.Text strong>{actionLabels[entry.action] ?? entry.action}</Typography.Text>
                    </Space>
                    <DateTimeText value={entry.occurredAt} />
                  </Flex>
                  <Typography.Text type="secondary">
                    {entry.actorNameSnapshot} · {entry.entityType} · #{entry.id}
                  </Typography.Text>
                  {(entry.fromStatus || entry.toStatus) && (
                    <Typography.Paragraph style={{ marginBottom: 0 }}>
                      {entry.fromStatus ?? "—"} → {entry.toStatus ?? "—"}
                    </Typography.Paragraph>
                  )}
                  {entry.note && <Typography.Paragraph ellipsis={{ rows: 2 }} style={{ marginBottom: 0 }}>{entry.note}</Typography.Paragraph>}
                </Card>
              ),
            }))}
          />
        )}
        {(timeline.data?.total ?? 0) > 50 && <Pagination current={page} pageSize={50} total={timeline.data?.total} onChange={setPage} style={{ marginTop: 16, textAlign: "right" }} />}
      </Card>
      <AuditDetailDrawer id={selectedId} onClose={() => setSelectedId(undefined)} />
      <VerifyDrawer open={verifyOpen} onClose={() => setVerifyOpen(false)} />
    </>
  );
}

function AuditDetailDrawer({ id, onClose }: { id: number | undefined; onClose: () => void }) {
  const query = useAuditEntry(id);
  return (
    <Drawer open={id !== undefined} onClose={onClose} title={`Audit entry #${id ?? ""}`} width={620}>
      {query.isLoading && <Card loading />}
      {query.isError && <Alert type="error" message={errorMessage(query.error)} />}
      {query.data && <AuditEntryDetails entry={query.data} />}
    </Drawer>
  );
}

export function AuditEntryDetails({ entry }: { entry: AuditEntry }) {
  return (
    <Space direction="vertical" size="middle" style={{ width: "100%" }}>
      <Descriptions column={1} size="small" bordered>
        <Descriptions.Item label="Kind"><Tag color={kindColors[entry.kind]}>{entry.kind}</Tag></Descriptions.Item>
        <Descriptions.Item label="Action">{actionLabels[entry.action] ?? entry.action}</Descriptions.Item>
        <Descriptions.Item label="Actor">{entry.actorNameSnapshot}</Descriptions.Item>
        <Descriptions.Item label="Thời gian"><DateTimeText value={entry.occurredAt} /></Descriptions.Item>
        <Descriptions.Item label="Entity">{entry.entityType} / {entry.entityId}</Descriptions.Item>
        <Descriptions.Item label="Correlation ID">{entry.correlationId ?? "—"}</Descriptions.Item>
        <Descriptions.Item label="Hash"><Typography.Text code copyable>{entry.hash}</Typography.Text></Descriptions.Item>
        <Descriptions.Item label="Previous hash"><Typography.Text code copyable>{entry.prevHash}</Typography.Text></Descriptions.Item>
      </Descriptions>
      <JsonBlock title="Before" value={entry.before} />
      <JsonBlock title="After" value={entry.after} />
      <JsonBlock title="Payload" value={entry.payload} />
    </Space>
  );
}

function JsonBlock({ title, value }: { title: string; value: unknown }) {
  if (value === undefined || value === null) return null;
  return (
    <Card size="small" title={title}>
      <pre style={{ margin: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
        {JSON.stringify(value, null, 2)}
      </pre>
    </Card>
  );
}

function VerifyDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const verify = useVerifyAuditChain();
  const [dates, setDates] = useState<[Dayjs, Dayjs]>([dayjs().subtract(30, "day"), dayjs()]);
  const submit = () => {
    void verify.mutateAsync({
      from: dates[0].startOf("day").toISOString(),
      to: dates[1].endOf("day").toISOString(),
    });
  };
  return (
    <Drawer open={open} onClose={onClose} title="Xác minh hash-chain" width={520}>
      <Space direction="vertical" size="middle" style={{ width: "100%" }}>
        <DatePicker.RangePicker
          value={dates}
          onChange={(value) => {
            if (value?.[0] && value[1]) setDates([value[0], value[1]]);
          }}
          disabledDate={(date) => date.isAfter(dayjs(), "day") || date.isBefore(dayjs().subtract(31, "day"), "day")}
          style={{ width: "100%" }}
        />
        <Button type="primary" onClick={submit} loading={verify.isPending}>Xác minh</Button>
        {verify.isError && <Alert type="error" showIcon message="Không thể xác minh chuỗi" description={errorMessage(verify.error)} />}
        {verify.data && (
          <Alert
            type={verify.data.valid ? "success" : "error"}
            showIcon
            message={verify.data.valid ? "Chain valid" : "Phát hiện lỗi toàn vẹn"}
            description={
              verify.data.valid
                ? `Đã kiểm tra ${verify.data.checkedCount} bản ghi.`
                : `Bản ghi lỗi đầu tiên: #${verify.data.firstBrokenId ?? "—"}. Expected: ${verify.data.expectedHash ?? "—"}, actual: ${verify.data.actualHash ?? "—"}.`
            }
          />
        )}
      </Space>
    </Drawer>
  );
}
