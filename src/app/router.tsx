import type { ReactNode } from "react";
import { createBrowserRouter, Navigate, type RouteObject } from "react-router-dom";

import { AppLayout } from "@/app/layout/AppLayout";
import { RootLayout } from "@/app/layout/RootLayout";
import { NotFoundPage } from "@/pages/NotFoundPage";
import {
  AccountPage,
  AuthCallbackPage,
  LoginPage,
  RequireAuth,
  RequirePermission,
} from "@/features/auth";
import { InboxPage } from "@/features/inbox";
import { CustomerListPage } from "@/features/customers";
import { ContractDetailPage, ContractListPage, CreateContractPage } from "@/features/contracts";
import { ReviewPage } from "@/features/review";
import { PriceListPage } from "@/features/pricing";
import { VolumePeriodPage } from "@/features/volume";
import { PaymentSheetDetailPage, PaymentSheetListPage } from "@/features/billing";
import { AuditTimelinePage } from "@/features/audit";
import { DelegationPage } from "@/features/delegation";
import {
  DepartmentPage,
  DocumentTypePage,
  RolePage,
  UserManagementPage,
  WorkflowDesignerPage,
} from "@/features/admin";

function guarded(anyOf: string[], element: ReactNode) {
  return <RequirePermission anyOf={anyOf}>{element}</RequirePermission>;
}

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/auth/callback", element: <AuthCallbackPage /> },
      {
        element: <RequireAuth />,
        children: [
          {
            path: "/",
            element: <AppLayout />,
            children: [
              { index: true, element: <InboxPage /> },
              { path: "account", element: <AccountPage /> },
              { path: "delegations", element: guarded(["Delegation.Manage"], <DelegationPage />) },
              {
                path: "customers",
                children: [
                  { index: true, element: guarded(["Customer.Read"], <CustomerListPage />) },
                ],
              },
              {
                path: "contracts",
                children: [
                  { index: true, element: guarded(["Contract.Read"], <ContractListPage />) },
                  { path: "new", element: guarded(["Contract.Create"], <CreateContractPage />) },
                  { path: ":id", element: guarded(["Contract.Read"], <ContractDetailPage />) },
                ],
              },
              { path: "review/:documentType/:documentId", element: <ReviewPage /> },
              { path: "pricing", element: guarded(["PriceList.Read"], <PriceListPage />) },
              { path: "volume", element: guarded(["Volume.Read"], <VolumePeriodPage />) },
              {
                path: "billing",
                children: [
                  {
                    index: true,
                    element: guarded(["PaymentSheet.Read"], <PaymentSheetListPage />),
                  },
                  {
                    path: ":id",
                    element: guarded(["PaymentSheet.Read"], <PaymentSheetDetailPage />),
                  },
                ],
              },
              {
                path: "audit/:documentType/:documentId",
                element: guarded(["Audit.Read", "Audit.ReadAll"], <AuditTimelinePage />),
              },
              {
                path: "admin",
                children: [
                  { index: true, element: <Navigate to="users" replace /> },
                  { path: "users", element: guarded(["User.Admin"], <UserManagementPage />) },
                  { path: "departments", element: guarded(["User.Admin"], <DepartmentPage />) },
                  { path: "roles", element: guarded(["Role.Admin"], <RolePage />) },
                  {
                    path: "document-types",
                    element: guarded(["DocumentType.Admin"], <DocumentTypePage />),
                  },
                  {
                    path: "workflows",
                    element: guarded(["Workflow.Admin"], <WorkflowDesignerPage />),
                  },
                ],
              },
              { path: "404", element: <NotFoundPage /> },
              { path: "*", element: <Navigate to="/404" replace /> },
            ],
          },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
