import { Button } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";

import { Can } from "@/features/auth";
import { PlaceholderPage } from "@/shared/components/page/PlaceholderPage";

export function ContractListPage() {
  return (
    <PlaceholderPage
      title="Hợp đồng"
      subtitle="Hợp đồng và phụ lục theo trạng thái duyệt."
      feature="F04"
      extra={
        <Can permission="Contract.Create">
          <Link to="/contracts/new">
            <Button type="primary" icon={<PlusOutlined />}>
              Tạo hợp đồng
            </Button>
          </Link>
        </Can>
      }
    />
  );
}
