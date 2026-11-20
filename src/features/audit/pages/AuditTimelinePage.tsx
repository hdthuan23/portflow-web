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
  Table,
  Tag,
  Timeline,
  Typography,
} from "antd";
import { Link, useParams } from "react-router-dom";
import dayjs, { type Dayjs } from "dayjs";

import { useSession } from "@/features/auth";
import { useVolumePeriod, useActiveContracts } from "@/features/volume/hooks/useVolume";
import { DateTimeText, DateText } from "@/shared/components/data/DateText";
import { PageHeader } from "@/shared/components/page/PageHeader";
import { errorMessage } from "@/shared/lib/problem";

import type { AuditEntry, AuditKind } from "../api/audit";
import { useAuditEntry, useAuditTimeline, useVerifyAuditChain } from "../hooks/useAudit";

const actionLabels: Record<string, string> = {
  PERIOD_CREATED: "Tạo kỳ sản lượng",
  PERIOD_LOCKED: "Khóa kỳ sản lượng",
  PERIOD_REOPENED: "Mở lại kỳ sản lượng",
  RECORDS_BATCH_UPSERTED: "Cập nhật dữ liệu sản lượng",
  RECORD_CONFIRMED: "Xác nhận sản lượng",
  IMPORT_COMMITTED: "Hoàn tất nhập dữ liệu",
  ATTEMPT_DENIED: "Truy cập bị từ chối",
  ENTITY_UPDATE: "Cập nhật thông tin",
  ENTITY_INSERT: "Tạo mới bản ghi",
  ENTITY_DELETE: "Xóa bản ghi",
  STEP_APPROVED: "Phê duyệt bước",
  STEP_REJECTED: "Từ chối bước",
  CONTRACT_SUBMITTED: "Trình ký hợp đồng",
};

const entityTypeLabels: Record<string, string> = {
  VOLUME_PERIOD: "Kỳ sản lượng",
  VOLUME_RECORD: "Dòng sản lượng",
  CONTRACT: "Hợp đồng",
  CUSTOMER: "Khách hàng",
  PAYMENT_SHEET: "Bảng tính cước",
  USER: "Người dùng",
};

const fieldLabels: Record<string, string> = {
  status: "Trạng thái",
  Status: "Trạng thái",
  periodFrom: "Từ ngày",
  PeriodFrom: "Từ ngày",
  periodTo: "Đến ngày",
  PeriodTo: "Đến ngày",
  contractId: "Mã hợp đồng",
  ContractId: "Mã hợp đồng",
  notes: "Ghi chú",
  Notes: "Ghi chú",
  lockSeq: "Số lần khóa",
  LockSeq: "Số lần khóa",
  reopenReason: "Lý do mở lại",
  ReopenReason: "Lý do mở lại",
  quantity: "Sản lượng",
  Quantity: "Sản lượng",
  serviceCode: "Mã dịch vụ",
  ServiceCode: "Mã dịch vụ",
  occurredOn: "Ngày phát sinh",
  OccurredOn: "Ngày phát sinh",
  uom: "Đơn vị tính",
  Uom: "Đơn vị tính",
};

const kindLabels: Record<AuditKind, string> = {
  BUSINESS: "Nghiệp vụ",
  TECHNICAL: "Hệ thống / Dữ liệu",
  SECURITY: "An ninh & Quyền",
};

const kindColors: Record<AuditKind, string> = {
  BUSINESS: "blue",
  TECHNICAL: "default",
  SECURITY: "volcano",
};

const statusLabels: Record<string, { label: string; color: string }> = {
  OPEN: { label: "Đang mở", color: "blue" },
  LOCKED: { label: "Đã khóa", color: "success" },
  REOPENED: { label: "Đã mở lại", color: "warning" },
};

export function AuditTimelinePage() {
  const { documentType, documentId } = useParams();
  const session = useSession();
  const canVerify = session.hasPermission("System.Admin");

  // Lấy dữ liệu kỳ sản lượng nếu xem audit kỳ
  const isVolumePeriod = documentType === "VOLUME_PERIOD" && !!documentId;
  const periodQuery = useVolumePeriod(isVolumePeriod ? documentId : undefined);
  const contractsQuery = useActiveContracts();

  const [page, setPage] = useState(1);
  const timeline = useAuditTimeline(documentType, documentId, page, 50);
  const [filter, setFilter] = useState<AuditKind | "ALL">("ALL");
  const [selectedId, setSelectedId] = useState<number>();
  const [verifyOpen, setVerifyOpen] = useState(false);
  const entries = useMemo(
    () => (timeline.data?.items ?? []).filter((entry) => filter === "ALL" || entry.kind === filter),
    [filter, timeline.data],
  );

  // Tìm hợp đồng liên quan kỳ
  const matchedContract = useMemo(() => {
    if (!periodQuery.data?.contractId || !contractsQuery.data) return undefined;
    return contractsQuery.data.find((c) => c.contractId === periodQuery.data?.contractId);
  }, [periodQuery.data?.contractId, contractsQuery.data]);

  if (timeline.isLoading) return <Card loading />;
  if (timeline.isError) {
    return <Alert type="error" showIcon message="Không tải được nhật ký thao tác" description={errorMessage(timeline.error)} />;
  }

  const documentName = entityTypeLabels[documentType ?? ""] ?? documentType ?? "Hồ sơ";

  return (
    <>
      <PageHeader
        title={`Nhật ký theo dõi: ${documentName}`}
        subtitle={`Mã hồ sơ: ${documentId ?? "—"}`}
        extra={
          <Space>
            {canVerify && <Button onClick={() => setVerifyOpen(true)}>Xác minh toàn vẹn chuỗi (Admin)</Button>}
            {isVolumePeriod && (
              <Link to={`/volume?periodId=${encodeURIComponent(documentId!)}`}>
                <Button type="primary">Về kỳ sản lượng</Button>
              </Link>
            )}
          </Space>
        }
      />

      {/* Card tóm tắt ngữ cảnh Hồ sơ & Hợp đồng */}
      {isVolumePeriod && periodQuery.data && (
        <Card size="small" style={{ marginBottom: 16 }}>
          <Descriptions column={{ xs: 1, sm: 2, md: 4 }} size="small" title="Thông tin kỳ & Hợp đồng áp dụng">
            <Descriptions.Item label="Thời gian kỳ">
              <b><DateText value={periodQuery.data.periodFrom} /></b> đến <b><DateText value={periodQuery.data.periodTo} /></b>
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái kỳ">
              <Tag color={statusLabels[periodQuery.data.status]?.color ?? "default"}>
                {statusLabels[periodQuery.data.status]?.label ?? periodQuery.data.status}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Số hợp đồng">
              <Typography.Text strong copyable>
                {matchedContract?.contractNumber ?? periodQuery.data.contractId}
              </Typography.Text>
            </Descriptions.Item>
            <Descriptions.Item label="Khách hàng">
              {matchedContract?.customerName ?? "—"}
            </Descriptions.Item>
            {matchedContract && (
              <Descriptions.Item label="Hiệu lực HĐ" span={2}>
                <DateText value={matchedContract.effectiveFrom} /> ~ <DateText value={matchedContract.effectiveTo} />
              </Descriptions.Item>
            )}
            <Descriptions.Item label="Số lần khóa kỳ">
              {periodQuery.data.lockSeq} lần
            </Descriptions.Item>
            {periodQuery.data.lastReopenReason && (
              <Descriptions.Item label="Lý do mở lại gần nhất" span={2}>
                <Typography.Text type="warning">{periodQuery.data.lastReopenReason}</Typography.Text>
              </Descriptions.Item>
            )}
          </Descriptions>
        </Card>
      )}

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
          <Empty description="Chưa có nhật ký hoạt động nào" />
        ) : (
          <Timeline
            items={entries.map((entry) => ({
              color: kindColors[entry.kind],
              children: (
                <Card size="small" hoverable onClick={() => setSelectedId(entry.id)}>
                  <Flex justify="space-between" gap={12} wrap>
                    <Space wrap>
                      <Tag color={kindColors[entry.kind]}>{kindLabels[entry.kind] ?? entry.kind}</Tag>
                      <Typography.Text strong>{actionLabels[entry.action] ?? entry.action}</Typography.Text>
                    </Space>
                    <DateTimeText value={entry.occurredAt} />
                  </Flex>
                  <Typography.Text type="secondary" style={{ marginTop: 4, display: "block" }}>
                    Người thực hiện: <b>{entry.actorNameSnapshot}</b> · Đối tượng: <b>{entityTypeLabels[entry.entityType] ?? entry.entityType}</b>
                  </Typography.Text>
                  {(entry.fromStatus || entry.toStatus) && (
                    <Typography.Paragraph style={{ marginBottom: 0, marginTop: 4 }}>
                      Thay đổi trạng thái: <Tag>{entry.fromStatus ?? "Khởi tạo"}</Tag> → <Tag color="blue">{entry.toStatus ?? "—"}</Tag>
                    </Typography.Paragraph>
                  )}
                  {entry.note && (
                    <Typography.Paragraph ellipsis={{ rows: 2 }} style={{ marginBottom: 0, marginTop: 4 }}>
                      Ghi chú: {entry.note}
                    </Typography.Paragraph>
                  )}
                </Card>
              ),
            }))}
          />
        )}
        {(timeline.data?.total ?? 0) > 50 && (
          <Pagination
            current={page}
            pageSize={50}
            total={timeline.data?.total}
            onChange={setPage}
            style={{ marginTop: 16, textAlign: "right" }}
          />
        )}
      </Card>
      <AuditDetailDrawer id={selectedId} onClose={() => setSelectedId(undefined)} />
      {canVerify && <VerifyDrawer open={verifyOpen} onClose={() => setVerifyOpen(false)} />}
    </>
  );
}

function AuditDetailDrawer({ id, onClose }: { id: number | undefined; onClose: () => void }) {
  const query = useAuditEntry(id);
  const session = useSession();
  const isAdmin = session.hasPermission("System.Admin");

  return (
    <Drawer open={id !== undefined} onClose={onClose} title="Chi tiết nhật ký hoạt động" width={680}>
      {query.isLoading && <Card loading />}
      {query.isError && <Alert type="error" message={errorMessage(query.error)} />}
      {query.data && <AuditEntryDetails entry={query.data} showTechnicalDetails={isAdmin} />}
    </Drawer>
  );
}

export function AuditEntryDetails({ entry, showTechnicalDetails = false }: { entry: AuditEntry; showTechnicalDetails?: boolean }) {
  return (
    <Space direction="vertical" size="middle" style={{ width: "100%" }}>
      <Descriptions column={1} size="small" bordered>
        <Descriptions.Item label="Phân loại">
          <Tag color={kindColors[entry.kind]}>{kindLabels[entry.kind] ?? entry.kind}</Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Hành động">{actionLabels[entry.action] ?? entry.action}</Descriptions.Item>
        <Descriptions.Item label="Người thực hiện">{entry.actorNameSnapshot}</Descriptions.Item>
        <Descriptions.Item label="Thời gian thực hiện">
          <DateTimeText value={entry.occurredAt} />
        </Descriptions.Item>
        <Descriptions.Item label="Đối tượng">
          {entityTypeLabels[entry.entityType] ?? entry.entityType} ({entry.entityId})
        </Descriptions.Item>
        {(entry.fromStatus || entry.toStatus) && (
          <Descriptions.Item label="Trạng thái">
            {entry.fromStatus ?? "Khởi tạo"} → <b>{entry.toStatus ?? "—"}</b>
          </Descriptions.Item>
        )}
        {entry.note && <Descriptions.Item label="Ghi chú nghiệp vụ">{entry.note}</Descriptions.Item>}
        {showTechnicalDetails && (
          <>
            <Descriptions.Item label="Mã băm hiện tại (Hash)">
              <Typography.Text code copyable>{entry.hash}</Typography.Text>
            </Descriptions.Item>
            <Descriptions.Item label="Mã băm trước đó (Prev Hash)">
              <Typography.Text code copyable>{entry.prevHash}</Typography.Text>
            </Descriptions.Item>
          </>
        )}
      </Descriptions>

      {/* So sánh trực quan Dữ liệu Trước và Sau thay đổi */}
      <ChangeDiffView before={entry.before} after={entry.after} />

      {entry.payload ? (
        <Card size="small" title="Thông tin bổ sung">
          <pre style={{ margin: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontSize: "12px" }}>
            {JSON.stringify(entry.payload, null, 2)}
          </pre>
        </Card>
      ) : null}
    </Space>
  );
}

function ChangeDiffView({ before, after }: { before: unknown; after: unknown }) {
  if (!before && !after) return null;

  const bObj = (typeof before === "object" && before !== null ? before : {}) as Record<string, unknown>;
  const aObj = (typeof after === "object" && after !== null ? after : {}) as Record<string, unknown>;

  const allKeys = Array.from(new Set([...Object.keys(bObj), ...Object.keys(aObj)]));

  if (allKeys.length === 0) return null;

  const diffData = allKeys.map((key) => {
    const valBefore = bObj[key];
    const valAfter = aObj[key];
    const isDifferent = JSON.stringify(valBefore) !== JSON.stringify(valAfter);
    return {
      key,
      field: fieldLabels[key] ?? key,
      valBefore: valBefore !== undefined ? String(valBefore) : "—",
      valAfter: valAfter !== undefined ? String(valAfter) : "—",
      isDifferent,
    };
  });

  return (
    <Card size="small" title="Chi tiết thay đổi dữ liệu">
      <Table
        size="small"
        pagination={false}
        dataSource={diffData}
        rowKey="key"
        columns={[
          { title: "Thông tin", dataIndex: "field", width: "30%" },
          {
            title: "Trước khi thay đổi",
            dataIndex: "valBefore",
            render: (v) => <Typography.Text type="secondary">{v}</Typography.Text>,
          },
          {
            title: "Sau khi thay đổi",
            dataIndex: "valAfter",
            render: (v, r) => (
              <Typography.Text strong={r.isDifferent} style={{ color: r.isDifferent ? "#1890ff" : undefined }}>
                {v}
              </Typography.Text>
            ),
          },
        ]}
      />
    </Card>
  );
}

export function VerifyDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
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
