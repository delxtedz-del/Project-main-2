"use client";

import React, { useState, useEffect } from "react";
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
import { benefitsData, Benefits } from "@/data/benefit";

const STORAGE_KEY = "edbms-benefits";

export default function DashboardHrPage() {
  const router = useRouter();
  const [claims, setClaims] = useState<Benefits[]>(benefitsData as Benefits[]);

  useEffect(() => checkLogin(router, "/dashboardhr"), [router]);
  const [hydrated, setHydrated] = useState(false);

  // โหลดข้อมูลจาก localStorage เพื่อให้การเปลี่ยนสถานะคงอยู่จริง
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Benefits[];
        window.requestAnimationFrame(() => {
          setClaims(parsed);
        });
      }
    } catch {
      /* ignore */
    }
    window.requestAnimationFrame(() => {
      setHydrated(true);
    });
  }, []);

  // บันทึกลง localStorage เมื่อ claims มีการเปลี่ยนแปลง
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(claims));
    } catch {
      /* ignore */
    }
  }, [claims, hydrated]);

  // คำนวณข้อมูลสถิติของ 4 การ์ดด้านบนแบบไดนามิกตามสถานะจริง
  const regularEmployeesCount = 112;
  const contractEmployeesCount = 12;
  const internEmployeesCount = 4;

  const pendingCount = claims.filter((b) => b.status === "pending_hr").length;
  const approvedClaims = claims.filter((b) => b.status === "approved");
  const approvedCount = approvedClaims.length;
  const approvedTotalAmount = approvedClaims.reduce(
    (sum, b) => sum + (b.amountRequested || 0),
    0
  );

  return (
    <div className="w-full p-8 md:p-10 max-w-[1440px] mx-auto min-h-screen">
      {/* 1. ส่วนหัว: หัวข้อหน้า และ วันที่/กระดิ่งแจ้งเตือน */}
      <div className="w-full flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 h-9">
            <h1 className="text-2xl font-medium leading-9 tracking-[0.031em] text-[#0b1e1b]">
              ภาพรวม
            </h1>
            <LayoutGrid className="size-4 text-zinc-900" />
          </div>
          <p className="text-base font-light tracking-tight text-[#0b1e1b] mt-0.5">
            รายชื่อทุกคนในระบบ ({claims.length} คน) - ค้นหาได้จากชื่อ ตำแหน่ง รหัสพนักงาน หรืออีเมล
          </p>
        </div>

        {/* วันที่ และ กระดิ่งแจ้งเตือน */}
        <div className="flex items-center gap-3 h-9 self-end sm:self-auto text-[#0b1e1b]">
          <Clock className="text-base font-medium leading-9 tracking-wide text-zinc-900 flex items-center" />
          <NotificationBell />
        </div>
      </div>

      {/* 2. สรุป 4 การ์ดสำคัญ (อัปเดตตามสถานะจริง) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 mb-8">
        {/* การ์ด 1: รอตรวจสอบและอนุมัติ */}
        <div className="bg-white rounded-3xl p-5 md:p-6 border border-zinc-200/80 shadow-[0_4px_16px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-zinc-600">
              รอตรวจสอบและอนุมัติ
            </span>
            <div className="size-6 flex items-center justify-center text-zinc-400">
              <RotateCw className="size-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-bold text-zinc-900 mb-1">
              {pendingCount} รายการ
            </div>
            <p className="text-[11px] font-medium text-orange-500">
              ต้องดำเนินการก่อนวันที่ 5 ต.ค.
            </p>
          </div>
        </div>

        {/* การ์ด 2: อนุมัติแล้วในงวดนี้ */}
        <div className="bg-white rounded-3xl p-5 md:p-6 border border-zinc-200/80 shadow-[0_4px_16px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-zinc-600">
              อนุมัติแล้วในงวดนี้
            </span>
            <div className="size-6 flex items-center justify-center text-zinc-400">
              <CheckCircle2 className="size-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-bold text-zinc-900 mb-1">
              ฿{approvedTotalAmount.toLocaleString("th-TH")}
            </div>
            <p className="text-[11px] text-zinc-400 font-normal">
              รวม {approvedCount} รายการสำหรับรอบจ่ายนี้
            </p>
          </div>
        </div>

        {/* การ์ด 3: พนักงานทั้งหมด */}
        <div className="bg-white rounded-3xl p-5 md:p-6 border border-zinc-200/80 shadow-[0_4px_16px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-zinc-600">
              พนักงานทั้งหมด
            </span>
            <div className="size-6 flex items-center justify-center text-zinc-400">
              <Users className="size-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-bold text-zinc-900 mb-1">
              128 คน
            </div>
            <p className="text-[11px] font-medium text-teal-800">
              ประจำ {regularEmployeesCount} | สัญญาจ้าง {contractEmployeesCount} | ฝึกงาน {internEmployeesCount}
            </p>
          </div>
        </div>

        {/* การ์ด 4: รอบโอนจ่ายเงินถัดไป */}
        <div className="bg-white rounded-3xl p-5 md:p-6 border border-zinc-200/80 shadow-[0_4px_16px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-zinc-600">
              รอบโอนจ่ายเงินถัดไป
            </span>
            <div className="size-6 flex items-center justify-center text-zinc-400">
              <CalendarDays className="size-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-bold text-zinc-900 mb-1">
              24 ต.ค. 2026
            </div>
            <p className="text-[11px] text-zinc-400 font-normal">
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
