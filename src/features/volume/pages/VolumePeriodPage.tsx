import { useState } from "react";
import {
  App,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Divider,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
  Space,
  Spin,
  Table,
  Tag,
  Typography,
} from "antd";
import { PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { type Dayjs } from "dayjs";

import { usePermission } from "@/features/auth";
import { DateTimeText } from "@/shared/components/data/DateText";
import { PageHeader } from "@/shared/components/page/PageHeader";
import { errorCodeOf, errorMessage } from "@/shared/lib/problem";

import {
  useBatchVolumeRecords,
  useCreateVolumePeriod,
  useLockVolumePeriod,
  useReopenVolumePeriod,
  useVolumePeriod,
} from "../hooks/useVolume";
import type { RecordRequest } from "../api/volume";

interface PeriodForm {
  contractId: string;
  customerId: string;
  dates: [Dayjs, Dayjs];
}

interface RecordForm {
  serviceCode: string;
  occurredOn: Dayjs;
  quantity: number;
  uom: string;
  source: "MANUAL" | "IMPORT" | "API";
  reference?: string;
  note?: string;
}

const statusLabels = { OPEN: "Đang mở", LOCKED: "Đã khóa", REOPENED: "Đã mở lại" };

export function VolumePeriodPage() {
  const [params] = useSearchParams();
  const routeParams = useParams();
  const id = routeParams.periodId ?? params.get("periodId") ?? undefined;
  return id ? <VolumePeriodDetail periodId={id} /> : <CreatePeriod />;
}

function CreatePeriod() {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const create = useCreateVolumePeriod();
  const [form] = Form.useForm<PeriodForm>();
  const submit = async (values: PeriodForm) => {
    try {
      const period = await create.mutateAsync({
        contractId: values.contractId,
        customerId: values.customerId,
        periodFrom: values.dates[0].format("YYYY-MM-DD"),
        periodTo: values.dates[1].format("YYYY-MM-DD"),
      });
      message.success("Đã tạo kỳ sản lượng.");
      navigate(`/volume?periodId=${encodeURIComponent(period.id)}`);
    } catch (error) {
      message.error(errorMessage(error));
    }
  };
  return (
    <>
      <PageHeader title="Sản lượng" subtitle="Tạo kỳ sản lượng và quản lý dữ liệu chốt kỳ." />
      <Card title="Tạo kỳ sản lượng" style={{ maxWidth: 720 }}>
        <Form form={form} layout="vertical" onFinish={submit}>
          <Form.Item name="contractId" label="Mã hợp đồng" rules={[{ required: true }]}>
            <Input placeholder="UUID hợp đồng" />
          </Form.Item>
          <Form.Item name="customerId" label="Mã khách hàng" rules={[{ required: true }]}>
            <Input placeholder="UUID khách hàng" />
          </Form.Item>
          <Form.Item
            name="dates"
            label="Khoảng thời gian"
            rules={[{ required: true, message: "Chọn khoảng thời gian" }]}
          >
            <DatePicker.RangePicker style={{ width: "100%" }} />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={create.isPending}>
            Tạo kỳ
          </Button>
        </Form>
      </Card>
    </>
  );
}

function VolumePeriodDetail({ periodId }: { periodId: string }) {
  const { message, modal } = App.useApp();
  const period = useVolumePeriod(periodId);
  const canRecord = usePermission("Volume.Record");
  const canLock = usePermission("Volume.Lock");
  const canReopen = usePermission("Volume.ReopenPeriod");
  const batch = useBatchVolumeRecords(periodId);
  const lock = useLockVolumePeriod(periodId);
  const reopen = useReopenVolumePeriod(periodId);
  const [recordForm] = Form.useForm<RecordForm>();
  const [reasonOpen, setReasonOpen] = useState(false);

  if (period.isLoading) return <Spin />;
  if (period.isError || !period.data) {
    return <Card type="inner" title="Không tải được kỳ sản lượng">{errorMessage(period.error)}</Card>;
  }
  const data = period.data;
  const editable = data.status !== "LOCKED";
  const records = data.records ?? [];

  const submitRecord = async (values: RecordForm) => {
    const input: RecordRequest = {
      ...values,
      occurredOn: values.occurredOn.format("YYYY-MM-DD"),
      status: "PENDING_RECONCILE",
    };
    try {
      const result = await batch.mutateAsync([input]);
      message.success(`Đã lưu: thêm ${result.inserted}, cập nhật ${result.updated}.`);
      recordForm.resetFields();
    } catch (error) {
      message.error(errorMessage(error));
    }
  };

  const doLock = () =>
    modal.confirm({
      title: "Khóa kỳ sản lượng?",
      content: "Sau khi khóa, dữ liệu trong kỳ sẽ không thể chỉnh sửa. Backend sẽ kiểm tra các dòng chưa đối soát.",
      okText: "Khóa kỳ",
      cancelText: "Hủy",
      onOk: async () => {
        try {
          await lock.mutateAsync();
          message.success("Đã khóa kỳ sản lượng.");
        } catch (error) {
          message.error(errorMessage(error));
        }
      },
    });

  const doReopen = async (reason: string) => {
    try {
      await reopen.mutateAsync(reason);
      setReasonOpen(false);
      message.success("Đã mở lại kỳ sản lượng.");
    } catch (error) {
      message.error(errorMessage(error));
    }
  };

  return (
    <>
      <PageHeader
        title="Chi tiết kỳ sản lượng"
        subtitle={`${data.periodFrom} – ${data.periodTo}`}
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={() => void period.refetch()}>
              Tải lại
            </Button>
            <Link to={`/audit/VOLUME_PERIOD/${encodeURIComponent(data.id)}`}>
              <Button>Xem audit</Button>
            </Link>
            {data.status === "LOCKED" && canReopen && (
              <Button onClick={() => setReasonOpen(true)} loading={reopen.isPending}>
                Mở lại kỳ
              </Button>
            )}
            {editable && canLock && (
              <Button type="primary" onClick={doLock} loading={lock.isPending}>
                Khóa kỳ
              </Button>
            )}
          </Space>
        }
      />
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={9}>
          <Card title="Thông tin kỳ">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Hợp đồng">{data.contractId}</Descriptions.Item>
              <Descriptions.Item label="Khách hàng">{data.customerId}</Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag color={data.status === "LOCKED" ? "green" : "blue"}>{statusLabels[data.status]}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Lock sequence">{data.lockSeq}</Descriptions.Item>
              <Descriptions.Item label="Pending">
                {data.pendingCount ?? records.filter((record) => record.status === "PENDING_RECONCILE").length}
              </Descriptions.Item>
              {data.lockedAt && <Descriptions.Item label="Khóa lúc"><DateTimeText value={data.lockedAt} /></Descriptions.Item>}
            </Descriptions>
            {data.holds && data.holds.length > 0 && (
              <>
                <Divider />
                <Typography.Text strong>Billing Hold đang hoạt động</Typography.Text>
                {data.holds.filter((hold) => !hold.releasedAt).map((hold) => (
                  <Typography.Paragraph key={hold.sheetId} style={{ marginBottom: 0 }}>
                    Sheet {hold.sheetId} · lockSeq {hold.lockSeq}
                  </Typography.Paragraph>
                ))}
              </>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={15}>
          <Card title="Bản ghi sản lượng">
            {records.length === 0 ? (
              <Empty description="Chưa có bản ghi" />
            ) : (
              <Table
                rowKey="id"
                size="small"
                dataSource={records}
                pagination={{ pageSize: 10 }}
                columns={[
                  { title: "Dịch vụ", dataIndex: "serviceCode" },
                  { title: "Ngày", dataIndex: "occurredOn" },
                  { title: "SL", dataIndex: "quantity" },
                  { title: "UOM", dataIndex: "uom" },
                  { title: "Nguồn", dataIndex: "source" },
                  { title: "Trạng thái", dataIndex: "status" },
                ]}
              />
            )}
          </Card>
        </Col>
      </Row>
      {canRecord && editable && (
        <Card title="Thêm bản ghi" style={{ marginTop: 16 }}>
          <Form form={recordForm} layout="vertical" onFinish={submitRecord}>
            <Row gutter={12}>
              <Col xs={24} md={8}><Form.Item name="serviceCode" label="Mã dịch vụ" rules={[{ required: true }]}><Input /></Form.Item></Col>
              <Col xs={24} md={8}><Form.Item name="occurredOn" label="Ngày phát sinh" rules={[{ required: true }]}><DatePicker style={{ width: "100%" }} /></Form.Item></Col>
              <Col xs={24} md={8}><Form.Item name="quantity" label="Số lượng" rules={[{ required: true, type: "number", min: 0.001 }]}><InputNumber style={{ width: "100%" }} min={0.001} precision={3} /></Form.Item></Col>
              <Col xs={24} md={8}><Form.Item name="uom" label="UOM" rules={[{ required: true }]}><Input placeholder="CONT20, TON..." /></Form.Item></Col>
              <Col xs={24} md={8}><Form.Item name="source" label="Nguồn" initialValue="MANUAL"><Select options={["MANUAL", "IMPORT", "API"].map((value) => ({ value, label: value }))} /></Form.Item></Col>
              <Col xs={24} md={8}><Form.Item name="reference" label="Số tham chiếu"><Input /></Form.Item></Col>
              <Col xs={24}><Form.Item name="note" label="Ghi chú"><Input.TextArea rows={2} /></Form.Item></Col>
            </Row>
            <Button type="primary" htmlType="submit" icon={<PlusOutlined />} loading={batch.isPending}>Lưu bản ghi</Button>
          </Form>
        </Card>
      )}
      <Modal
        open={reasonOpen}
        title="Lý do mở lại kỳ"
        okText="Mở lại"
        cancelText="Hủy"
        okButtonProps={{ loading: reopen.isPending }}
        onCancel={() => setReasonOpen(false)}
        onOk={() => {
          const reason = (document.querySelector("#volume-reopen-reason") as HTMLTextAreaElement | null)?.value.trim() ?? "";
          if (reason.length < 10) {
            message.error("Lý do phải có ít nhất 10 ký tự.");
            return;
          }
          void doReopen(reason);
        }}
      >
        <Input.TextArea id="volume-reopen-reason" rows={4} placeholder="Nhập lý do nghiệp vụ..." />
        {errorCodeOf(reopen.error) === "VOL_PERIOD_HELD_BY_BILLING" && (
          <Typography.Text type="danger">Kỳ đang bị Billing Hold nên không thể mở lại.</Typography.Text>
        )}
      </Modal>
    </>
  );
}
