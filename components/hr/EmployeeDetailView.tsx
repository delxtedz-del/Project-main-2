"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Mail,
  Phone,
  Calendar,
  Camera,
  Plus,
  CheckCircle2,
} from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/tailgrids/core/avatar";
import { Skeleton } from "@/components/tailgrids/core/skeleton";
import {
  ClaimActionToastQueue,
  ClaimToastItem,
} from "@/components/claim/ClaimActionToast";
import { EmployeeEditModal } from "@/components/hr/EmployeeEditModal";
import {
  DEPARTMENT_HEAD_LEVEL,
  EmpFamily,
  EmployeeProject,
  GenderType,
  employees,
  fetchEmployeeByCode,
} from "@/data/employees";
import { users } from "@/data/Login";

export interface EmployeeDetailData {
  id: string;
  empCode: string;
  name: string;
  nickname?: string;
  birthDate?: string;
  gender?: GenderType;
  isSingle?: boolean;
  phone: string;
  email: string;
  address?: string;
  position: string;
  department: string;
  employmentType?: string;
  status: string;
  startDate?: string;
  skills?: string[];
  notes?: string;
  tenure: string;
  salary?: number;
  bankName?: string;
  bankAccount?: string;
  systemRole?: string;
  systemRoleLevel?: number;
  projects?: EmployeeProject[];
  avatarUrl?: string;
  resignedDate?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContact?: string;
  empFamily?: EmpFamily;
}

export interface EmployeeDetailViewProps {
  /** ส่งข้อมูลพนักงานเข้ามาโดยตรง (ถ้าไม่ส่ง จะดึง user.empCode จาก localStorage แล้ว fetch จาก data/employees.ts) */
  employee?: EmployeeDetailData | null;
  /** กำหนด empCode เอง (ถ้าไม่ส่ง จะอ่านจาก localStorage) */
  empCode?: string;
  /** โหมดการแสดงผลของปุ่มใน Modal แก้ไข: hr = บันทึกข้อมูล, employee = ยื่นแก้ไข */
  mode?: "hr" | "employee";
  /** เงื่อนไขพนักงานเก่า: true = แสดงป้าย "ออกแล้ว 22 ตุลาคม 2568" แบบเทนารี (? ... : null) */
  isOldEmployee?: boolean;
  /** Callback เสริมเมื่อกดปุ่มแก้ไข (หากไม่ส่ง จะเปิด EmployeeEditModal ภายในอัตโนมัติ) */
  onEditClick?: () => void;
  /** Callback เมื่อมีการอัปเดตข้อมูลภายใน component (เช่น เปลี่ยนรูป, แก้ไขข้อมูล หรือ เพิ่มโปรเจกต์) */
  onUpdateEmployee?: (updated: EmployeeDetailData) => void;
}

function getEmpCodeFromLocalStorage(): string | null {
  if (typeof window === "undefined") return null;

  const storageKeys = ["credential", "currentUser", "user"];
  for (const key of storageKeys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as { empCode?: string; empcode?: string };
      const code = parsed?.empCode || parsed?.empcode;
      if (code && typeof code === "string") {
        return code;
      }
    } catch {
      // ignore invalid JSON
    }
  }
  return null;
}

async function fetchEmployeeWithRetry(empCode: string, retries = 3) {
  let lastError: unknown;
  for (let i = 0; i < retries; i++) {
    try {
      return await fetchEmployeeByCode(empCode);
    } catch (err) {
      lastError = err;
      if (err === "ไม่พบข้อมูลพนักงาน") {
        throw err;
      }
    }
  }
  throw lastError;
}

interface HierarchyNode {
  name: string;
  position: string;
  isHighlighted?: boolean;
  badge?: string;
}

function getDeptPrefixFromEmployee(employee: EmployeeDetailData): string {
  const codePrefix = employee.empCode.split("-")[0]?.toUpperCase();
  if (codePrefix === "DEV") return "IT";
  if (
    codePrefix &&
    (codePrefix === "EXE" || codePrefix in DEPARTMENT_HEAD_LEVEL)
  ) {
    return codePrefix;
  }

  const dept = employee.department || "";
  if (dept.includes("บริการลูกค้า")) return "CS";
  if (dept.includes("ขาย")) return "SAL";
  if (dept.includes("การเงิน") || dept.includes("บัญชี")) return "FIN";
  if (dept.includes("ตรวจสอบ")) return "AUD";
  if (dept.includes("บุคคล")) return "HR";
  if (dept.includes("เทคโนโลยี") || dept.includes("ไอที")) return "IT";
  if (dept.includes("บริหาร")) return "EXE";
  return "CS";
}

function pickEmployeeByLevel(
  level: number,
  deptPrefix?: string
): { name: string; position: string } | null {
  const matchedUsers = users.filter((u) => {
    if (u.level !== level) return false;
    if (!deptPrefix) return true;
    const prefix = u.empCode.split("-")[0]?.toUpperCase();
    if (deptPrefix === "IT") return prefix === "IT" || prefix === "DEV";
    return prefix === deptPrefix;
  });

  const resolvedCandidates = matchedUsers
    .map((u) => employees.find((e) => e.empCode === u.empCode))
    .filter((e): e is NonNullable<typeof e> => Boolean(e));

  if (resolvedCandidates.length === 0) return null;
  const chosen = resolvedCandidates[0];

  return { name: chosen.name, position: chosen.position };
}

function buildHierarchyNodes(employee: EmployeeDetailData): HierarchyNode[] {
  const loginUser = users.find((u) => u.empCode === employee.empCode);
  const level = loginUser?.level ?? employee.systemRoleLevel;
  const deptPrefix = getDeptPrefixFromEmployee(employee);
  const selfNode: HierarchyNode = {
    name: employee.name,
    position: employee.position,
  };

  // ผู้บริหาร level 18: สีเขียวคือตัวเขาเอง ส่วนข้างล่างคือ level 17 (มีแค่ 2 จุด)
  if (level === 18) {
    const level17 = pickEmployeeByLevel(17);
    const nodes: HierarchyNode[] = [
      { ...selfNode, isHighlighted: true, badge: "ผู้บริหารสูงสุด" },
    ];
    if (level17) nodes.push(level17);
    return nodes;
  }

  // ผู้บริหาร level 17: มีหัวหน้าคือ level 18 และข้างบนไม่มีอีก (มีแค่ 2 จุด)
  if (level === 17) {
    const level18 = pickEmployeeByLevel(18);
    const nodes: HierarchyNode[] = [];
    if (level18) {
      nodes.push({ ...level18, isHighlighted: true, badge: "หัวหน้าสายตรง" });
    }
    nodes.push(selfNode);
    return nodes;
  }

  const headLevel = DEPARTMENT_HEAD_LEVEL[deptPrefix];
  const isDeptHead =
    headLevel !== undefined &&
    level !== undefined &&
    (Array.isArray(headLevel) ? headLevel.includes(level) : level === headLevel);

  // หัวหน้าแผนกที่ไม่ใช่ผู้บริหาร: ด้านบนจะเป็น level 18 และ 17 ไล่ลงมาตามลำดับ
  if (isDeptHead) {
    const level18 = pickEmployeeByLevel(18);
    const level17 = pickEmployeeByLevel(17);
    const nodes: HierarchyNode[] = [];
    if (level18) nodes.push(level18);
    if (level17) {
      nodes.push({ ...level17, isHighlighted: true, badge: "หัวหน้าสายตรง" });
    }
    nodes.push(selfNode);
    return nodes;
  }

  // พนักงานทั่วไป: บนสุดเป็น level 17, กลางเป็นหัวหน้าแผนก, ล่างเป็นตัวพนักงานเอง
  const level17 = pickEmployeeByLevel(17);
  const resolvedHeadLevel = Array.isArray(headLevel) ? headLevel[0] : headLevel;
  const deptHead =
    resolvedHeadLevel !== undefined
      ? pickEmployeeByLevel(resolvedHeadLevel, deptPrefix)
      : null;
  const nodes: HierarchyNode[] = [];
  if (level17) nodes.push(level17);
  if (deptHead) {
    nodes.push({ ...deptHead, isHighlighted: true, badge: "หัวหน้าสายตรง" });
  }
  nodes.push(selfNode);
  return nodes;
}

export function EmployeeDetailView({
  employee: externalEmployee,
  empCode: propEmpCode,
  mode,
  isOldEmployee,
  onEditClick,
  onUpdateEmployee,
}: EmployeeDetailViewProps) {
  const effectiveMode: "hr" | "employee" =
    mode ?? (externalEmployee ? "hr" : "employee");

  const [fetchedEmployee, setFetchedEmployee] =
    useState<EmployeeDetailData | null>(null);
  const [loading, setLoading] = useState<boolean>(!externalEmployee);
  const [error, setError] = useState<string | null>(null);
  const [activeDetailTab, setActiveDetailTab] = useState<"personal" | "career">(
    "personal"
  );
  const [newProjectTitle, setNewProjectTitle] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [toastQueue, setToastQueue] = useState<ClaimToastItem[]>([]);

  const enqueueToast = useCallback((item: Omit<ClaimToastItem, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToastQueue((prev) => [...prev, { ...item, id }]);
  }, []);

  const handleDequeueToast = useCallback((id: string) => {
    setToastQueue((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    if (externalEmployee) {
      const rafId = window.requestAnimationFrame(() => {
        setLoading(false);
        setError(null);
      });
      return () => window.cancelAnimationFrame(rafId);
    }

    let active = true;
    const targetEmpCode = propEmpCode || getEmpCodeFromLocalStorage();

    if (!targetEmpCode) {
      const rafId = window.requestAnimationFrame(() => {
        setLoading(false);
        setError("ไม่พบรหัสพนักงาน (empCode) ใน localStorage");
      });
      return () => window.cancelAnimationFrame(rafId);
    }

    const rafId = window.requestAnimationFrame(() => {
      setLoading(true);
      setError(null);
    });

    fetchEmployeeWithRetry(targetEmpCode)
      .then((data) => {
        if (!active) return;
        setFetchedEmployee(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          typeof err === "string" ? err : "ไม่สามารถดึงข้อมูลพนักงานได้"
        );
        setLoading(false);
      });

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
    };
  }, [externalEmployee, propEmpCode]);

  const employee = externalEmployee ?? fetchedEmployee;

  const hierarchyNodes = useMemo(
    () => (employee ? buildHierarchyNodes(employee) : []),
    [employee]
  );

  if (loading) {
    return (
      <div aria-busy="true" aria-label="กำลังโหลดข้อมูลพนักงาน">
        {/* Top Card Skeleton */}
        <div className="bg-white rounded-3xl border border-zinc-200/80 p-6 md:p-8 mb-6 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-5">
              <Skeleton className="size-16 rounded-2xl shrink-0" />
              <div className="space-y-2.5">
                <Skeleton className="h-6 w-44" />
                <Skeleton className="h-3 w-32" />
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-6 w-28" />
                </div>
              </div>
            </div>
            <div className="self-start md:self-auto">
              <Skeleton className="h-8 w-16 rounded-xl" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-zinc-100">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="p-2 rounded-2xl bg-zinc-50/50 border border-zinc-100 space-y-2"
              >
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-3.5 w-36 ml-5.5" />
              </div>
            ))}
          </div>
        </div>

        {/* Bottom 3-Column Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Skeleton className="h-7 w-28" />
              <Skeleton className="h-7 w-24" />
            </div>
            <div className="bg-white rounded-3xl border border-zinc-200/80 p-6 shadow-sm flex-1">
              <div className="grid grid-cols-2 gap-y-6 gap-x-6">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div key={idx} className="space-y-2">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-3.5 w-28" />
                    <div className="w-full max-w-36 h-px bg-gray-400/5 mt-4" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 flex flex-col">
            <div className="bg-white rounded-3xl border border-zinc-200/80 p-6 shadow-sm min-h-75 flex-1 flex flex-col justify-between">
              <div>
                <Skeleton className="h-4 w-36 mb-6" />
                <div className="relative pl-6 border-l border-zinc-200 ml-2.5 my-6 space-y-6">
                  {[0, 1, 2].map((item) => (
                    <div key={item} className="relative space-y-2">
                      <div className="absolute -left-7.5 top-1.5 size-3 rounded-full bg-zinc-200" />
                      <Skeleton className="h-3.5 w-28" />
                      <Skeleton className="h-3 w-36" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="pt-4 border-t border-zinc-100/80">
                <Skeleton className="h-3.5 w-16" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col">
            <div className="bg-white rounded-3xl border border-zinc-200/80 p-6 shadow-sm flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-5 w-14" />
                </div>
                <div className="flex items-center gap-2 mb-5">
                  <Skeleton className="h-9 w-full rounded-2xl" />
                  <Skeleton className="size-9 rounded-xl shrink-0" />
                </div>
                <div className="space-y-2.5">
                  <Skeleton className="h-3.5 w-16" />
                  <Skeleton className="h-3 w-44" />
                  <Skeleton className="h-3 w-36" />
                </div>
                <div className="w-full h-px bg-zinc-100 my-4" />
                <div className="space-y-2.5">
                  <Skeleton className="h-3.5 w-16" />
                  <Skeleton className="h-3 w-40" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 mt-6">
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="bg-white rounded-3xl border border-zinc-200/80 p-12 text-center text-zinc-500">
        <p className="text-sm font-medium text-zinc-800">
          {error || "ไม่พบข้อมูลพนักงาน"}
        </p>
      </div>
    );
  }

  const showOldEmployeeStatus =
    isOldEmployee ??
    (employee.status === "resigned" || Boolean(employee.resignedDate));

  const updateEmployeeState = (updated: EmployeeDetailData) => {
    if (!externalEmployee) {
      setFetchedEmployee(updated);
    }
    onUpdateEmployee?.(updated);
  };

  const handleOpenEdit = () => {
    if (onEditClick) {
      onEditClick();
    } else {
      setIsEditModalOpen(true);
    }
  };

  const handleSaveFromEditModal = (
    updatedFields: Partial<EmployeeDetailData>
  ) => {
    const merged: EmployeeDetailData = {
      ...employee,
      ...updatedFields,
      id: employee.id,
    };
    updateEmployeeState(merged);
    enqueueToast({
      message:
        effectiveMode === "employee"
          ? "ยื่นคำขอแก้ไขข้อมูลส่วนตัวเรียบร้อยแล้ว"
          : "บันทึกข้อมูลพนักงานเรียบร้อยแล้ว",
      duration: 4500,
    });
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectTitle.trim()) return;
    const newProj: EmployeeProject = {
      id: `proj-${Date.now()}`,
      name: newProjectTitle.trim(),
      completed: false,
    };
    const updatedProjects = [...(employee.projects || []), newProj];
    updateEmployeeState({ ...employee, projects: updatedProjects });
    setNewProjectTitle("");
  };

  return (
    <>
      {/* Top Card: การ์ดโปรไฟล์หลักด้านบน */}
      <div className="bg-white rounded-3xl border border-zinc-200/80 p-4 sm:p-6 md:p-8 mb-5 sm:mb-6 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0">
            <div className="relative group shrink-0">
              <Avatar size="xl" className="border border-zinc-200">
                <AvatarImage src={employee.avatarUrl} alt={employee.name} />
                <AvatarFallback className="rounded-2xl text-xl font-medium text-zinc-600 bg-zinc-100">
                  {employee.nickname && employee.nickname !== "-"
                    ? employee.nickname
                    : employee.name.slice(0, 2)}
                </AvatarFallback>
              </Avatar>

              {/* ปุ่มเปลี่ยนรูปโปรไฟล์ */}
              <label
                title="คลิกเพื่อเปลี่ยนรูปโปรไฟล์"
                className="absolute inset-0 rounded-2xl bg-black/45 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-30"
              >
                <Camera className="size-5 mb-0.5" />
                <span className="text-[10px] font-medium">เปลี่ยนรูป</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        const newUrl = ev.target?.result as string;
                        if (newUrl) {
                          updateEmployeeState({
                            ...employee,
                            avatarUrl: newUrl,
                          });
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </label>
            </div>

            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-medium text-[#0b1e1b] wrap-break-word">
                {employee.name}
              </h2>
              <p className="text-xs text-zinc-400 font-normal mt-0.5">
                {employee.empCode}
                {employee.systemRole ? ` • ${employee.systemRole}` : ""}
              </p>

              <div className="flex flex-wrap items-center gap-2 mt-3">
                <span className="px-3.5 py-1 bg-zinc-100 text-[#0b1e1b] text-xs rounded-full font-thin">
                  {employee.department}
                </span>
                <span className="px-3.5 py-1 bg-zinc-100 text-[#0b1e1b] text-xs rounded-full font-thin">
                  {employee.position}
                </span>
                {showOldEmployeeStatus ? (
                  <span className="px-3.5 py-1 bg-[#ffebe8] text-[#e04536] border border-[#f8c2bc] text-xs rounded-full font-thin">
                    ออกแล้ว {employee.resignedDate || "22 ตุลาคม 2568"}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          {/* ปุ่มแก้ไข (แสดงทั้งฝั่ง HR และฝั่งพนักงาน) */}
          <div className="self-start md:self-auto">
            <button
              type="button"
              onClick={handleOpenEdit}
              className="px-5 py-1.5 border border-zinc-200 text-zinc-700 hover:text-zinc-900 text-xs rounded-xl hover:bg-zinc-100 transition cursor-pointer font-normal"
            >
              แก้ไข
            </button>
          </div>
        </div>

        {/* 3 กล่องย่อยสรุปข้อมูล: อีเมล, เบอร์โทร, อายุงาน */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-zinc-100">
          <div className="p-2 rounded-2xl bg-zinc-50/50 border border-zinc-100 min-w-0">
            <div className="flex items-center gap-1.5 mb-1">
              <Mail className="size-4 text-zinc-700 shrink-0" />
              <p className="text-[11px] text-[#0b1e1b] font-thin">อีเมล</p>
            </div>
            <p className="text-xs font-thin text-zinc-800 truncate pl-5.5">
              {employee.email}
            </p>
          </div>

          <div className="p-2 rounded-2xl bg-zinc-50/50 border border-zinc-100 min-w-0">
            <div className="flex items-center gap-1.5 mb-1">
              <Phone className="size-4 text-zinc-700 shrink-0" />
              <p className="text-[11px] text-[#0b1e1b] font-thin">เบอร์โทร</p>
            </div>
            <p className="text-xs font-thin text-zinc-800 truncate pl-5.5">
              {employee.phone}
            </p>
          </div>

          <div className="p-2 rounded-2xl bg-zinc-50/50 border border-zinc-100 min-w-0">
            <div className="flex items-center gap-1.5 mb-1">
              <Calendar className="size-4 text-zinc-700 shrink-0" />
              <p className="text-[11px] text-[#0b1e1b] font-thin">อายุงาน</p>
            </div>
            <p className="text-xs font-thin text-zinc-800 truncate pl-5.5">
              {employee.tenure}
            </p>
          </div>
        </div>
      </div>

      {/* 3 คอลัมน์ด้านล่าง: ข้อมูลส่วนบุคคล | ลำดับการบริหาร | โปรเจกต์ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* คอลัมน์ 1: ข้อมูลส่วนบุคคล / ประวัติวิชาชีพ */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="flex items-center justify-center gap-2 mb-3">
            <button
              type="button"
              onClick={() => setActiveDetailTab("personal")}
              className={`px-4 py-1.5 rounded-full text-xs transition cursor-pointer ${
                activeDetailTab === "personal"
                  ? "bg-[#d1f2dc] text-[#105647] font-thin"
                  : "text-zinc-400 hover:text-zinc-600"
              }`}
            >
              ข้อมูลส่วนบุคคล
            </button>
            <button
              type="button"
              onClick={() => setActiveDetailTab("career")}
              className={`px-4 py-1.5 rounded-full text-xs transition cursor-pointer ${
                activeDetailTab === "career"
                  ? "bg-[#d1f2dc] text-[#105647] font-thin"
                  : "text-zinc-400 hover:text-zinc-600"
              }`}
            >
              ประวัติวิชาชีพ
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-zinc-200/80 p-4 sm:p-6 shadow-sm flex-1 flex flex-col justify-between">
            {activeDetailTab === "personal" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 sm:gap-y-5 gap-x-6">
                <div>
                  <p className="text-xs font-medium text-zinc-900">
                    ชื่อ-นามสกุล
                  </p>
                  <div className="text-xs font-thin text-[#0b1e1b] mt-1">
                    {employee.name}
                    <div className="w-full max-w-36 h-px bg-gray-400/5 mt-4" />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-900">ชื่อเล่น</p>
                  <div className="text-xs font-thin text-[#0b1e1b] mt-1">
                    {employee.nickname || "-"}
                    <div className="w-full max-w-36 h-px bg-gray-400/5 mt-4" />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-900">
                    รหัสพนักงาน
                  </p>
                  <div className="text-xs font-thin text-[#0b1e1b] mt-1">
                    {employee.empCode}
                    <div className="w-full max-w-36 h-px bg-gray-400/5 mt-4" />
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-zinc-900">
                    วันเกิด
                  </div>
                  <div className="text-xs font-thin text-[#0b1e1b] mt-1">
                    {employee.birthDate || "-"}
                    <div className="w-full max-w-36 h-px bg-gray-400/5 mt-4" />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-900">เบอร์โทร</p>
                  <div className="text-xs font-thin text-[#0b1e1b] mt-1">
                    {employee.phone}
                    <div className="w-full max-w-36 h-px bg-gray-400/5 mt-4" />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-900">อีเมล</p>
                  <div className="text-xs font-thin text-[#0b1e1b] mt-1 truncate">
                    {employee.email}
                    <div className="w-full max-w-36 h-px bg-gray-400/5 mt-4" />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-900">ที่อยู่</p>
                  <div className="text-xs font-thin text-[#0b1e1b] mt-1 leading-relaxed">
                    {employee.address || "-"}
                    <div className="w-full max-w-36 h-px bg-gray-400/5 mt-4" />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-900">
                    ติดต่อฉุกเฉิน
                  </p>
                  <div className="text-xs font-thin text-[#0b1e1b] mt-1">
                    {employee.emergencyContactName &&
                    employee.emergencyContactName !== "-"
                      ? `${employee.emergencyContactName} ${
                          employee.emergencyContactPhone
                            ? `(${employee.emergencyContactPhone})`
                            : ""
                        }`
                      : employee.emergencyContact || "-"}
                    <div className="w-full max-w-36 h-px bg-gray-400/5 mt-4" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 sm:gap-y-5 gap-x-6">
                <div>
                  <p className="text-xs font-medium text-zinc-900">ตำแหน่ง</p>
                  <div className="text-xs font-thin text-[#0b1e1b] mt-1">
                    {employee.position || "-"}
                    <div className="w-full max-w-36 h-px bg-gray-400/5 mt-4" />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-900">แผนก</p>
                  <div className="text-xs font-thin text-[#0b1e1b] mt-1">
                    {employee.department || "-"}
                    <div className="w-full max-w-36 h-px bg-gray-400/5 mt-4" />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-900">
                    ประเภทจ้างงาน
                  </p>
                  <div className="text-xs font-thin text-[#0b1e1b] mt-1">
                    {employee.employmentType || "ประจำ"}
                    <div className="w-full max-w-36 h-px bg-gray-400/5 mt-4" />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-900">
                    วันที่เริ่มต้นทำงาน
                  </p>
                  <div className="text-xs font-thin text-[#0b1e1b] mt-1">
                    {employee.startDate || "-"}
                    <div className="w-full max-w-36 h-px bg-gray-400/5 mt-4" />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-900">อายุงาน</p>
                  <div className="text-xs font-thin text-[#0b1e1b] mt-1">
                    {employee.tenure || "-"}
                    <div className="w-full max-w-36 h-px bg-gray-400/5 mt-4" />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-900">สถานะ</p>
                  <div className="text-xs font-thin text-[#0b1e1b] mt-1">
                    {showOldEmployeeStatus
                      ? `ออกแล้ว (${employee.resignedDate || "22 ตุลาคม 2568"})`
                      : employee.status === "active"
                        ? "ออนไลน์"
                        : employee.status || "ปกติ"}
                    <div className="w-full max-w-36 h-px bg-gray-400/5 mt-4" />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-900">ทักษะ</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {employee.skills && employee.skills.length > 0 ? (
                      employee.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="px-3.5 py-1 bg-zinc-100 text-[#0b1e1b] text-xs rounded-full font-thin"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs font-thin text-zinc-400">
                        ไม่มีข้อมูลทักษะ
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* คอลัมน์ 2: ลำดับการบริหาร (hierarchy) */}
        <div className="lg:col-span-3 flex flex-col">
          <div className="bg-white rounded-3xl border border-zinc-200/80 p-6 shadow-sm min-h-75 flex-1 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-medium text-zinc-900 mb-6">
                ลำดับการบริหาร{" "}
                <span className="font-thin text-zinc-400 text-xs">
                  (hierarchy)
                </span>
              </h3>

              <div className="relative pl-6 border-l border-zinc-200 ml-2.5 my-6 space-y-6">
                {hierarchyNodes.map((node, index) =>
                  node.isHighlighted ? (
                    <div key={index} className="relative">
                      <div className="absolute -left-7.5 top-4.5 size-3 rounded-full bg-emerald-500" />
                      <div className="bg-[#ebf8f0] border border-[#d1f2dc] rounded-2xl px-3.5 py-2.5">
                        {node.badge ? (
                          <div className="flex justify-end -mt-1 -mr-1.5 mb-1">
                            <span className="text-[6px] font-medium bg-white border border-zinc-100 text-zinc-800 px-2.5 py-0.5 rounded-full shadow-2xs truncate">
                              {node.badge}
                            </span>
                          </div>
                        ) : null}
                        <div>
                          <p className="text-xs font-medium text-zinc-900 truncate">
                            {node.name}
                          </p>
                          <p className="text-[11px] text-[#105647] font-medium mt-0.5 truncate">
                            {node.position}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div key={index} className="relative">
                      <div className="absolute -left-7.5 top-1.5 size-3 rounded-full bg-zinc-300" />
                      <p className="text-xs font-medium text-zinc-900">
                        {node.name}
                      </p>
                      <p className="text-[11px] text-zinc-400 font-thin mt-0.5">
                        {node.position}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-100/80">
              <button
                type="button"
                className="text-xs text-zinc-900 hover:text-zinc-600 font-medium text-left cursor-pointer transition"
              >
                ดูเพิ่มเติม
              </button>
            </div>
          </div>
        </div>

        {/* คอลัมน์ 3: โปรเจกต์ */}
        <div className="lg:col-span-4 flex flex-col">
          <div className="bg-white rounded-3xl border border-zinc-200/80 p-6 shadow-sm flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-sm font-medium text-zinc-900">โปรเจกต์</h3>
                <span className="px-2.5 py-0.5 bg-zinc-100 text-zinc-500 text-[11px] rounded-full">
                  {employee.projects?.length || 0} งาน
                </span>
              </div>

              <form
                onSubmit={handleAddProject}
                className="flex items-center gap-2 mb-5"
              >
                <input
                  type="text"
                  value={newProjectTitle}
                  onChange={(e) => setNewProjectTitle(e.target.value)}
                  placeholder="งาน / ชื่อ โปรเจกต์"
                  className="font-medium w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2 text-xs text-zinc-700 placeholder-zinc-400 outline-none focus:ring-1 focus:ring-teal-850 transition"
                />
                <button
                  type="submit"
                  className="font-medium size-9 bg-[#105647] hover:bg-teal-950 text-white rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition"
                >
                  <Plus className="size-4" />
                </button>
              </form>

              <div>
                <p className="text-xs font-medium text-zinc-900 mb-1.5">
                  กำลังดู
                </p>
                {(employee.projects?.filter((p) => !p.completed) || [])
                  .length > 0 ? (
                  <ul className="space-y-1.5">
                    {employee.projects
                      ?.filter((p) => !p.completed)
                      .map((p) => (
                        <li
                          key={p.id}
                          className="text-xs text-zinc-600 flex items-center gap-2"
                        >
                          <span className="size-1.5 rounded-full bg-amber-500 shrink-0" />
                          <span className="truncate">{p.name}</span>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <p className="font-thin text-xs text-zinc-400">
                    ไม่มีงานที่กำลังดำเนินการอยู่
                  </p>
                )}
              </div>

              <div className="w-full h-px bg-zinc-100 my-4" />

              <div>
                <p className="text-xs font-medium text-zinc-900 mb-1.5">
                  เสร็จแล้ว
                </p>
                {(employee.projects?.filter((p) => p.completed) || []).length >
                0 ? (
                  <ul className="space-y-1.5">
                    {employee.projects
                      ?.filter((p) => p.completed)
                      .map((p) => (
                        <li
                          key={p.id}
                          className="text-xs text-zinc-600 flex items-center gap-2"
                        >
                          <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate line-through text-zinc-400 font-thin">
                            {p.name}
                          </span>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <p className="text-xs text-zinc-400 font-thin">
                    ยังไม่มีงานที่เสร็จสมบูรณ์
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-zinc-400 font-thin pt-4 mt-6">
              <span>กด Enter เพื่อเพิ่มรายการงาน</span>
              <span className="text-zinc-500 hover:text-zinc-700 cursor-pointer">
                + ดึงอย่างง่าย
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Modal แก้ไขข้อมูลพนักงาน (HR: บันทึกข้อมูล | พนักงาน: ยื่นแก้ไข) */}
      {isEditModalOpen && (
        <EmployeeEditModal
          key={`${employee.id}-${employee.empCode}-${effectiveMode}`}
          isOpen={isEditModalOpen}
          mode={effectiveMode}
          initialData={employee}
          defaultEmpCode={employee.empCode}
          onClose={() => setIsEditModalOpen(false)}
          onSave={handleSaveFromEditModal}
        />
      )}

      {/* Toast แจ้งเตือนหลังบันทึก/ยื่นแก้ไข */}
      <ClaimActionToastQueue
        queue={toastQueue}
        onDequeue={handleDequeueToast}
      />
    </>
  );
}
