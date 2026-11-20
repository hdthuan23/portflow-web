import { Button } from "antd";
import { Link } from "react-router-dom";
import { Can } from "@/features/auth";
import { PlaceholderPage } from "@/shared/components/page/PlaceholderPage";

export function PaymentSheetListPage() {
  return <PlaceholderPage title="Thanh toán" subtitle="Lập bảng thanh toán từ hợp đồng và kỳ."
    extra={<Can permission="PaymentSheet.Create"><Link to="/billing/new"><Button type="primary">Lập bảng</Button></Link></Can>} />;
}
