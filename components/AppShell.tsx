"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import Clock from "@/components/Clock";
import { NotificationBell } from "@/components/notification-bell";
import AdminProvider from "@/components/AdminProvider";
import ApprovalProvider from "@/components/manager/ApprovalProvider";
import {
  canAccessPath,
  getCredential,
  getDefaultPathByRole,
} from "@/utils/login";

const IT_MANAGER_ROUTES = new Set([
  "/it",
  "/access",
  "/logs",
  "/approvals",
  "/benefitsit",
  "/budget",
]);

const FINANCE_ROUTES = new Set([
  "/finance",
  "/transfers",
  "/requests",
  "/pay-cycles",
  "/reports",
  "/benefits",
]);

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  const isAuthPage =
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/forgot-password" ||
    pathname?.startsWith("/register");

  useEffect(() => {
    if (isAuthPage) {
      setIsAuthorized(false);
      return;
    }

    const credential = getCredential();
    if (!credential) {
      setIsAuthorized(false);
      router.replace("/login");
      router.refresh();
      return;
    }

    if (pathname && !canAccessPath(credential.role, pathname)) {
      setIsAuthorized(false);
      router.replace(getDefaultPathByRole(credential.role));
      router.refresh();
      return;
    }

    setIsAuthorized(true);
  }, [isAuthPage, pathname, router]);

  if (isAuthPage) {
    return <div className="min-h-screen w-full">{children}</div>;
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen w-full bg-[#FBFBFC]">
        <div className="hidden" aria-hidden="true">
          {children}
        </div>
      </div>
    );
  }

  const isItOrManager = pathname ? IT_MANAGER_ROUTES.has(pathname) : false;
  const isFinance = pathname ? FINANCE_ROUTES.has(pathname) : false;

  let content: React.ReactNode = children;

  if (isItOrManager) {
    content = (
      <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 md:p-8 min-w-0 font-line-seed-sans-th">
        <Header />
        {children}
      </div>
    );
  } else if (isFinance) {
    content = (
      <div className="min-h-full w-full p-4 sm:p-6 md:p-8 font-line-seed-sans-th flex flex-col gap-5 sm:gap-6">
        {/* Top Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-gray-200">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500 mb-1">
              <span>ฝ่ายบัญชีและการเงิน</span>
              <span>•</span>
              <span className="text-emerald-700 font-medium">
                Accounting & Finance
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900 tracking-tight">
              ระบบบริหารการเงินและสวัสดิการ
            </h1>
          </div>

          {/* Clock & Notification Bell */}
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <Clock />
            <NotificationBell />
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    );
  }

  return (
    <ApprovalProvider>
      <AdminProvider>
        <div className="flex h-dvh w-full overflow-hidden bg-[#FBFBFC]">
          <Sidebar />
          <main className="flex-1 min-w-0 h-full overflow-y-auto pt-14 lg:pt-0 scrollbar-gutter-stable">
            {content}
          </main>
        </div>
      </AdminProvider>
    </ApprovalProvider>
  );
}
