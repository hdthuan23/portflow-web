import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  App,
  Alert,
  Button,
  Card,
  Descriptions,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Spin,
  Table,
  Tag,
} from "antd";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSession } from "@/features/auth";
import { WorkflowProgressCard } from "@/features/workflow";
import { SigningPanel } from "@/features/esign";
import { PageHeader } from "@/shared/components/page/PageHeader";
import { ProblemAlert } from "@/shared/components/feedback/ProblemAlert";
import { formatDate, formatNumber } from "@/shared/lib/format";
import { errorMessage } from "@/shared/lib/problem";
import { useIdempotentMutation } from "@/shared/hooks/useIdempotentMutation";
import { billingApi } from "../api/billing";

const labels: Record<string, string> = {
  CALCULATED: "Đã tính",
  RECONCILED: "Đã đối soát",
  SUBMITTED: "Đã gửi duyệt",
  UNDER_REVIEW: "Đang duyệt",
  REVISION: "Yêu cầu chỉnh sửa",
  REJECTED: "Từ chối",
  APPROVED: "Đã duyệt",
  SIGNING: "Đang ký",
  SIGNED: "Đã ký",
  ISSUED: "Đã phát hành",
};
const actionNames: Record<string, string> = {
  "request-correction": "Ghi nhận sai lệch",
  recalculate: "Tính lại bảng thanh toán",
  reconcile: "Xác nhận đối soát",
  submit: "Trình duyệt",
  issue: "Phát hành",
  adjustments: "Tạo bảng điều chỉnh",
  "adjustment-lines": "Thêm dòng điều chỉnh",
};

export function PaymentSheetDetailPage() {
  const { id } = useParams();
  const { hasPermission } = useSession();
  const { message } = App.useApp();
  const cache = useQueryClient();
  const navigate = useNavigate();
  const [operation, setOperation] = useState<string>();

  const [form] = Form.useForm();
  const detail = useQuery({
    queryKey: ["billing", "detail", id],
    queryFn: () => billingApi.detail(id!),
    enabled: !!id,
    refetchInterval: 5000,
  });
  const parentId = detail.data?.sheet.adjustsSheetId;
  const recalculation = useQuery({
    queryKey: ["billing", "recalculation-preview", id],
    queryFn: () =>
      billingApi.createOptions(detail.data!.sheet.contractId, detail.data!.sheet.periodId),
    enabled: operation === "recalculate" && !!detail.data,
    staleTime: 0,
  });
  const original = useQuery({
    queryKey: ["billing", "detail", parentId],
    queryFn: () => billingApi.detail(parentId!),
    enabled: !!parentId,
  });
  const mutation = useIdempotentMutation(
    (input: { operation: string; values: Record<string, unknown>; lineId?: string }, key) =>
      billingApi.action(id!, input.operation, input.values, key, input.lineId),
    {
      onSuccess: (data) => {
        setOperation(undefined);
        message.success("Đã cập nhật bảng thanh toán");
        void cache.invalidateQueries({ queryKey: ["billing"] });
        void cache.invalidateQueries({ queryKey: ["payment-sheet"] });
        void cache.invalidateQueries({ queryKey: ["workflow"] });
        if (data.sheet.id !== id) navigate(`/billing/${data.sheet.id}`);
      },
      onError: () => {
        void detail.refetch();
      },
    },
  );
  if (detail.isLoading) return <Spin />;
  if (detail.isError) return <ProblemAlert error={detail.error} />;
  if (!detail.data) return null;
  const { sheet, lines } = detail.data;
  const editable = ["CALCULATED", "RECONCILED", "REVISION"].includes(sheet.status);
  const immutable = ["APPROVED", "SIGNING", "SIGNED", "ISSUED"].includes(sheet.status);
  const open = (action: string) => {
    mutation.resetKey();

    form.resetFields();
    form.setFieldsValue({
      expectedVersion: sheet.version,

      reason: "",
      effect: "CREDIT",
      quantity: 1,
    });
    setOperation(action);
  };
  const download = async () => {
    try {
      const blob = await billingApi.pdf(sheet.id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${sheet.number}.pdf`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      message.error(errorMessage(error));
    }
  };
  return (
    <>
      <PageHeader
        title={sheet.number}
        subtitle={
          sheet.kind === "ADJUSTMENT"
            ? `Bảng điều chỉnh ${sheet.adjustmentEffect === "CREDIT" ? "giảm" : "tăng"}`
            : "Bảng thanh toán"
        }
        extra={
          <Space>
            <Button onClick={() => void detail.refetch()}>Tải lại</Button>
            <Link to="/billing">
              <Button>Danh sách</Button>
            </Link>
          </Space>
        }
      />
      <Card style={{ marginBottom: 16 }}>
        <Descriptions
          column={2}
          items={[
            {
              key: "period",
              label: "Kỳ",
              children: `${formatDate(sheet.periodFrom)} – ${formatDate(sheet.periodTo)}`,
            },
            {
              key: "status",
              label: "Trạng thái",
              children: (
                <Tag color={sheet.status === "ISSUED" ? "green" : "blue"}>
                  {labels[sheet.status] ?? sheet.status}
                </Tag>
              ),
            },
            {
              key: "subtotal",
              label: "Thành tiền",
              children: `${formatNumber(sheet.subtotal)} ${sheet.currency}`,
            },
            {
              key: "tax",
              label: "Thuế",
              children: `${formatNumber(sheet.taxTotal)} ${sheet.currency}`,
            },
            {
              key: "total",
              label: "Tổng thanh toán",
              children: `${formatNumber(sheet.grandTotal)} ${sheet.currency}`,
            },
            ...(parentId
              ? [
                  {
                    key: "parent",
                    label: "Bảng gốc",
                    children: (
                      <Link to={`/billing/${parentId}`}>
                        {original.data?.sheet.number ?? "Xem bảng gốc"}
                      </Link>
                    ),
                  },
                ]
              : []),
          ]}
        />
        {immutable && (
          <Alert
            showIcon
            type="info"
            title="Bảng đã duyệt được giữ nguyên. Nếu có sai sót, lập bảng điều chỉnh tham chiếu bảng gốc."
            style={{ marginBottom: 16 }}
          />
        )}
        <Table
          rowKey="id"
          pagination={false}
          scroll={{ x: 1000 }}
          dataSource={lines}
          columns={[
            { title: "Dịch vụ", dataIndex: "serviceNameSnapshot" },
            {
              title: "Khoảng tính phí",
              render: (_, row) => `${formatDate(row.segmentFrom)} – ${formatDate(row.segmentTo)}`,
            },
            { title: "SL thực tế", render: (_, row) => formatNumber(row.actualQuantity) },
            {
              title: "SL tính phí",
              render: (_, row) => `${formatNumber(row.billedQuantity)} ${row.uomSnapshot}`,
            },
            { title: "Đơn giá", render: (_, row) => formatNumber(row.unitPriceSnapshot) },
            {
              title: "Chỉnh tay",
              render: (_, row) => (
                <span title={row.manualReason ?? undefined}>{formatNumber(row.manualDelta)}</span>
              ),
            },
            { title: "Thành tiền", render: (_, row) => formatNumber(row.amount) },
            { title: "Thuế", render: (_, row) => formatNumber(row.taxAmount) },
          ]}
        />
        <Space wrap style={{ marginTop: 16 }}>
          <Button onClick={() => void download()}>
            Tải PDF {immutable ? "bảng tính" : "dự thảo"}
          </Button>
          {editable && sheet.kind === "ORIGINAL" && hasPermission("PaymentSheet.Create") && (
            <>
              <Button onClick={() => open("request-correction")}>Ghi nhận sai lệch</Button>
              <Button onClick={() => open("recalculate")}>Tính lại bảng thanh toán</Button>
            </>
          )}
          {editable && sheet.kind === "ADJUSTMENT" && hasPermission("PaymentSheet.Adjust") && (
            <Button onClick={() => open("adjustment-lines")}>Thêm dòng điều chỉnh</Button>
          )}
          {editable && sheet.status !== "RECONCILED" && hasPermission("PaymentSheet.Reconcile") && (
            <Button disabled={!lines.length} onClick={() => open("reconcile")}>
              Xác nhận đối soát
            </Button>
          )}
          {sheet.status === "RECONCILED" && hasPermission("PaymentSheet.Submit") && (
            <Button type="primary" onClick={() => open("submit")}>
              Trình duyệt
            </Button>
          )}
          {sheet.status === "SIGNED" && hasPermission("PaymentSheet.Publish") && (
            <Button type="primary" onClick={() => open("issue")}>
              Phát hành
            </Button>
          )}
          {sheet.kind === "ORIGINAL" &&
            ["APPROVED", "SIGNED", "ISSUED"].includes(sheet.status) &&
            hasPermission("PaymentSheet.Adjust") && (
              <Button onClick={() => open("adjustments")}>Tạo bảng điều chỉnh</Button>
            )}
          {hasPermission("Audit.ReadAll") && (
            <Link to={`/audit/PAYMENT_SHEET/${sheet.id}`}>Lịch sử thay đổi</Link>
          )}
        </Space>
      </Card>
      {sheet.workflowInstanceId && (
        <WorkflowProgressCard
          documentType="PAYMENT_SHEET"
          documentId={sheet.id}
          invalidate={[["billing"], ["payment-sheet"]]}
        />
      )}
      {immutable && (
        <div style={{ marginTop: 16 }}>
          <SigningPanel
            documentType="PAYMENT_SHEET"
            documentId={sheet.id}
            canSend={sheet.status === "APPROVED" && hasPermission("PaymentSheet.SendESign")}
          />
        </div>
      )}
      <Modal
        title={operation ? actionNames[operation] : ""}
        open={!!operation}
        onCancel={() => setOperation(undefined)}
        confirmLoading={mutation.isPending}
        okButtonProps={{
          disabled:
            operation === "recalculate" &&
            (recalculation.isFetching || recalculation.isError || !recalculation.data),
        }}
        okText="Xác nhận"
        cancelText="Hủy"
        onOk={() => form.submit()}
      >
        {mutation.isError && <ProblemAlert error={mutation.error} />}
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => mutation.mutate({ operation: operation!, values })}
        >
          <Form.Item name="expectedVersion" hidden>
            <InputNumber />
          </Form.Item>
          {operation === "adjustments" && (
            <Form.Item name="effect" label="Hướng điều chỉnh" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: "CREDIT", label: "Giảm công nợ (CREDIT)" },
                  { value: "DEBIT", label: "Tăng công nợ (DEBIT)" },
                ]}
              />
            </Form.Item>
          )}
          {["request-correction", "recalculate", "adjustments"].includes(operation ?? "") && (
            <Form.Item
              name="reason"
              label="Lý do"
              rules={[
                { required: true },
                {
                  validator: (_, value) =>
                    value?.trim().length >= 10
                      ? Promise.resolve()
                      : Promise.reject(new Error("Nhập lý do ít nhất 10 ký tự")),
                },
              ]}
            >
              <Input.TextArea />
            </Form.Item>
          )}
          {operation === "adjustment-lines" && (
            <>
              {original.isError && <ProblemAlert error={original.error} />}
              <Form.Item name="originalLineId" label="Dòng phí gốc" rules={[{ required: true }]}>
                <Select
                  loading={original.isFetching}
                  options={original.data?.lines
                    .filter((line) => !lines.some((item) => item.adjustsLineId === line.id))
                    .map((line) => ({
                      value: line.id,
                      label: `${line.serviceNameSnapshot} · ${formatDate(line.segmentFrom)} · ${formatNumber(line.amount)} ${sheet.currency}`,
                    }))}
                />
              </Form.Item>
              <Form.Item
                name="quantity"
                label="Sản lượng điều chỉnh (số dương)"
                rules={[{ required: true, type: "number", min: 0.001 }]}
              >
                <InputNumber min={0.001} precision={3} />
              </Form.Item>
            </>
          )}
          {operation === "request-correction" && (
            <Alert
              type="info"
              showIcon
              title="Ghi rõ sản lượng hoặc đơn giá bị sai và căn cứ đối chiếu. Liên hệ bộ phận phụ trách để chỉnh sửa; thao tác này chỉ lưu nội dung sai lệch, chưa gửi thông báo. Sau khi chỉnh sửa, hãy tính lại bảng thanh toán rồi đối soát."
            />
          )}
          {operation === "recalculate" && (
            <>
              <Alert
                type="warning"
                showIcon
                title="Đây là kết quả tính thử, chưa thay đổi bảng thanh toán. Chỉ lưu khi bạn bấm Xác nhận; sau đó cần đối soát lại bảng."
              />
              {recalculation.isError && <ProblemAlert error={recalculation.error} />}
              <Table
                size="small"
                loading={recalculation.isFetching}
                pagination={false}
                rowKey={(row) => `${row.serviceCode}:${row.segmentFrom}`}
                dataSource={recalculation.data?.volumes ?? []}
                columns={[
                  {
                    title: "Dịch vụ / từ ngày",
                    render: (_, row) => `${row.serviceCode} · ${formatDate(row.segmentFrom)}`,
                  },
                  { title: "SL mới", dataIndex: "quantity" },
                  { title: "Tiền mới trước thuế", render: (_, row) => formatNumber(row.amount) },
                ]}
              />
              <p>
                Tổng hiện tại:{" "}
                <strong>
                  {formatNumber(sheet.grandTotal)} {sheet.currency}
                </strong>
              </p>
              <p>
                Tổng dự kiến:{" "}
                <strong>
                  {recalculation.data
                    ? formatNumber(
                        recalculation.data.volumes.reduce(
                          (sum, row) => sum + row.amount + row.taxAmount,
                          0,
                        ),
                      )
                    : "—"}{" "}
                  {sheet.currency}
                </strong>
              </p>
            </>
          )}
          {operation === "reconcile" && (
            <p>
              Bạn đã đối chiếu sản lượng, đơn giá, thuế và tổng tiền với hồ sơ liên quan? Xác nhận
              để hoàn tất đối soát và chuyển sang bước trình duyệt.
            </p>
          )}
          {operation === "submit" && (
            <p>
              Gửi vào quy trình phê duyệt đã cấu hình. Trong khi duyệt, bảng không được chỉnh sửa
              trực tiếp.
            </p>
          )}
          {operation === "issue" && (
            <p>Phát hành bảng đã ký hoàn tất. Chứng từ và các dòng phí được giữ nguyên.</p>
          )}
        </Form>
      </Modal>
    </>
  );
}
