"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { checkLogin } from "@/utils/login";
import {
  CheckCircle2,
  Users,
  CalendarDays,
  RotateCw,
  LayoutGrid,
} from "lucide-react";
import { Clock } from "@/components/Clock";
import { NotificationBell } from "@/components/notification-bell";
import { ClaimHistorySection } from "@/components/claim/ClaimHistorySection";
import { isApprovedOrPaidStatus } from "@/data/benefit";
import { useBenefitClaims } from "@/hooks/useBenefitsStore";

export default function DashboardHrPage() {
  const router = useRouter();
  const { claims } = useBenefitClaims();

  useEffect(() => checkLogin(router, "/dashboardhr"), [router]);

  // คำนวณข้อมูลสถิติของ 4 การ์ดด้านบนแบบไดนามิกตามสถานะจริงจาก Store กลาง
  const regularEmployeesCount = 112;
  const contractEmployeesCount = 12;
  const internEmployeesCount = 4;

  const pendingCount = claims.filter(
    (b) => b.status === "pending_hr" || b.status === "pending_document"
  ).length;
  const approvedClaims = claims.filter((b) => isApprovedOrPaidStatus(b.status));
  const approvedCount = approvedClaims.length;
  const approvedTotalAmount = approvedClaims.reduce(
    (sum, b) => sum + (b.approvedAmount || b.amountRequested || 0),
    0
  );

  return (
    <div className="mx-auto min-h-screen w-full max-w-360 p-4 sm:p-6 md:p-10">
      {/* 1. ส่วนหัว: หัวข้อหน้า และ วันที่/กระดิ่งแจ้งเตือน */}
      <div className="mb-5 sm:mb-6 flex w-full flex-col justify-between gap-3 sm:gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex h-9 items-center gap-2">
            <h1 className="text-xl sm:text-2xl leading-9 font-medium tracking-[0.031em] text-[#0b1e1b]">
              ภาพรวม
            </h1>
            <LayoutGrid className="size-4 text-zinc-900" />
          </div>
          <p className="mt-0.5 text-sm sm:text-base font-light tracking-tight text-[#0b1e1b]">
            คำขอเบิกทั้งหมดในระบบ ({claims.length} รายการ) - ค้นหาได้จากชื่อ
            ตำแหน่ง รหัสพนักงาน หรือสวัสดิการ
          </p>
        </div>

        {/* วันที่ และ กระดิ่งแจ้งเตือน */}
        <div className="flex h-9 items-center gap-3 self-start text-[#0b1e1b] sm:self-auto">
          <Clock className="flex items-center text-sm sm:text-base leading-9 font-medium tracking-wide text-zinc-900" />
          <NotificationBell />
        </div>
      </div>

      {/* 2. สรุป 4 การ์ดสำคัญ (อัปเดตตามสถานะจริง) */}
      <div className="mb-6 sm:mb-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 md:gap-5 lg:grid-cols-4">
        {/* การ์ด 1: รอตรวจสอบและอนุมัติ */}
        <div className="flex flex-col justify-between rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[0_4px_16px_rgba(0,0,0,0.02)] md:p-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-600">
              รอตรวจสอบและอนุมัติ
            </span>
            <div className="flex size-6 items-center justify-center text-zinc-400">
              <RotateCw className="size-4" />
            </div>
          </div>
          <div>
            <div className="mb-1 text-2xl font-bold text-zinc-900 md:text-3xl">
              {pendingCount} รายการ
            </div>
            <p className="text-[11px] font-medium text-orange-500">
              ต้องดำเนินการก่อนวันที่ 5 ต.ค.
            </p>
          </div>
        </div>

        {/* การ์ด 2: อนุมัติแล้วในงวดนี้ */}
        <div className="flex flex-col justify-between rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[0_4px_16px_rgba(0,0,0,0.02)] md:p-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-600">
              อนุมัติแล้วในงวดนี้
            </span>
            <div className="flex size-6 items-center justify-center text-zinc-400">
              <CheckCircle2 className="size-4" />
            </div>
          </div>
          <div>
            <div className="mb-1 text-2xl font-bold text-zinc-900 md:text-3xl">
              ฿{approvedTotalAmount.toLocaleString("th-TH")}
            </div>
            <p className="text-[11px] font-normal text-zinc-400">
              รวม {approvedCount} รายการสำหรับรอบจ่ายนี้
            </p>
          </div>
        </div>

        {/* การ์ด 3: พนักงานทั้งหมด */}
        <div className="flex flex-col justify-between rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[0_4px_16px_rgba(0,0,0,0.02)] md:p-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-600">
              พนักงานทั้งหมด
            </span>
            <div className="flex size-6 items-center justify-center text-zinc-400">
              <Users className="size-4" />
            </div>
          </div>
          <div>
            <div className="mb-1 text-2xl font-bold text-zinc-900 md:text-3xl">
              128 คน
            </div>
            <p className="text-[11px] font-medium text-teal-800">
              ประจำ {regularEmployeesCount} | สัญญาจ้าง {contractEmployeesCount} |
              ฝึกงาน {internEmployeesCount}
            </p>
          </div>
        </div>

        {/* การ์ด 4: รอบโอนจ่ายเงินถัดไป */}
        <div className="flex flex-col justify-between rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[0_4px_16px_rgba(0,0,0,0.02)] md:p-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-600">
              รอบโอนจ่ายเงินถัดไป
            </span>
            <div className="flex size-6 items-center justify-center text-zinc-400">
              <CalendarDays className="size-4" />
            </div>
          </div>
          <div>
            <div className="mb-1 text-2xl font-bold text-zinc-900 md:text-3xl">
              24 ต.ค. 2026
            </div>
            <p className="text-[11px] font-normal text-zinc-400">
              *เลื่อนขึ้นจาก 25 (วันอาทิตย์)
            </p>
          </div>
        </div>
      </div>

      {/* 3. แถบค้นหา ตัวกรอง จำนวนต่อหน้า และตารางข้อมูลหลัก */}
      <ClaimHistorySection
        claims={claims}
        title="รายการคำขอเบิกสวัสดิการ"
        variant="hr"
        emptyMessage="ไม่พบข้อมูลคำขอที่ตรงกับเงื่อนไข"
      />
    </div>
  );
}
