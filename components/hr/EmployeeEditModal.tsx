"use client";

import React, { useMemo, useState } from "react";
import { X, Upload, Plus, Trash2 } from "lucide-react";
import {
  ChildMember,
  EmpFamily,
  FamilySpecialStatus,
  GenderType,
  LifeStatus,
  ParentMember,
  PartnerMember,
} from "@/data/employees";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/tailgrids/core/avatar";
import {
  FilterOption,
  SearchableCheckboxFilter,
} from "@/components/claim/SearchableCheckboxFilter";
import type { EmployeeDetailData } from "@/components/hr/EmployeeDetailView";

type FamilyTabKey = keyof EmpFamily;

const FAMILY_TABS: { key: FamilyTabKey; label: string; addLabel: string }[] = [
  { key: "father", label: "บิดา", addLabel: "เพิ่มข้อมูลบิดา" },
  { key: "mother", label: "มารดา", addLabel: "เพิ่มข้อมูลมารดา" },
  { key: "partner", label: "คู่สมรส", addLabel: "เพิ่มข้อมูลคู่สมรส" },
  { key: "children", label: "บุตร", addLabel: "เพิ่มข้อมูลบุตร" },
];

const GENDER_OPTIONS: FilterOption<GenderType>[] = [
  { value: "male", label: "ชาย" },
  { value: "female", label: "หญิง" },
  { value: "lgbtq+", label: "LGBTQ+" },
  { value: "other", label: "อื่นๆ" },
];

const MARITAL_STATUS_OPTIONS: FilterOption<"single" | "married">[] = [
  { value: "single", label: "โสด" },
  { value: "married", label: "สมรส" },
];

const LIFE_STATUS_OPTIONS: FilterOption<LifeStatus>[] = [
  { value: "alive", label: "ยังมีชีวิตอยู่" },
  { value: "deceased", label: "เสียชีวิตแล้ว" },
];

const PARTNER_STATUS_OPTIONS: FilterOption<FamilySpecialStatus>[] = [
  { value: "normal", label: "ปกติ" },
  { value: "engaged", label: "หมั้น" },
  { value: "separated", label: "แยกกันอยู่" },
  { value: "divorced", label: "หย่าร้าง" },
  { value: "deceased", label: "เสียชีวิตแล้ว" },
];

function cloneEmpFamily(family?: EmpFamily | null): EmpFamily {
  return {
    father: (family?.father ?? []).map((m) => ({ ...m })),
    mother: (family?.mother ?? []).map((m) => ({ ...m })),
    partner: (family?.partner ?? []).map((m) => ({ ...m })),
    children: (family?.children ?? []).map((m) => ({ ...m })),
  };
}

export interface EmployeeEditModalProps {
  isOpen: boolean;
  mode?: "hr" | "employee";
  initialData?: EmployeeDetailData | null;
  defaultEmpCode?: string;
  onClose: () => void;
  onSave: (employeeData: Partial<EmployeeDetailData>) => void;
}

interface EmployeeEditFormState {
  id: string;
  empCode: string;
  name: string;
  nickname: string;
  birthDate: string;
  gender: GenderType;
  isSingle: boolean;
  phone: string;
  email: string;
  address: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  bankName: string;
  bankAccount: string;
  position: string;
  department: string;
  employmentType: string;
  status: string;
  startDate: string;
  tenure: string;
  salary: string;
  systemRole: string;
  skillsString: string;
  notes: string;
  avatarUrl: string;
  empFamily: EmpFamily;
}

function buildInitialFormState(
  initialData: EmployeeDetailData | null | undefined,
  defaultEmpCode: string
): EmployeeEditFormState {
  if (!initialData) {
    return {
      id: "",
      empCode: defaultEmpCode,
      name: "",
      nickname: "",
      birthDate: "",
      gender: "male",
      isSingle: true,
      phone: "",
      email: "",
      address: "",
      emergencyContactName: "",
      emergencyContactPhone: "",
      bankName: "",
      bankAccount: "",
      position: "เจ้าหน้าที่บริการลูกค้า",
      department: "ฝ่ายบริการลูกค้า",
      employmentType: "ประจำ",
      status: "active",
      startDate: "",
      tenure: "ทำงานมา 0 ปี 1 เดือน",
      salary: "30000",
      systemRole: "พนักงานประจำ",
      skillsString: "",
      notes: "",
      avatarUrl: "",
      empFamily: cloneEmpFamily(null),
    };
  }

  return {
    id: initialData.id || "",
    empCode: initialData.empCode || defaultEmpCode,
    name: initialData.name || "",
    nickname: initialData.nickname || "",
    birthDate: initialData.birthDate || "",
    gender: initialData.gender || "male",
    isSingle: initialData.isSingle ?? true,
    phone: initialData.phone || "",
    email: initialData.email || "",
    address: initialData.address || "",
    emergencyContactName:
      initialData.emergencyContactName || initialData.emergencyContact || "",
    emergencyContactPhone: initialData.emergencyContactPhone || "",
    bankName: initialData.bankName || "",
    bankAccount: initialData.bankAccount || "",
    position: initialData.position || "",
    department: initialData.department || "",
    employmentType: initialData.employmentType || "ประจำ",
    status: initialData.status || "active",
    startDate: initialData.startDate || "",
    tenure: initialData.tenure || "",
    salary:
      typeof initialData.salary === "number" ? String(initialData.salary) : "",
    systemRole: initialData.systemRole || "",
    skillsString: initialData.skills ? initialData.skills.join(", ") : "",
    notes: initialData.notes || "",
    avatarUrl: initialData.avatarUrl || "",
    empFamily: cloneEmpFamily(initialData.empFamily),
  };
}

export function EmployeeEditModal({
  isOpen,
  mode = "hr",
  initialData,
  defaultEmpCode = "HR-001",
  onClose,
  onSave,
}: EmployeeEditModalProps) {
  const initialSnapshot = useMemo(
    () => buildInitialFormState(initialData, defaultEmpCode),
    [initialData, defaultEmpCode]
  );

  const [formData, setFormData] = useState<EmployeeEditFormState>(
    () => initialSnapshot
  );
  const [activeFamilyTab, setActiveFamilyTab] =
    useState<FamilyTabKey>("father");

  const hasChanges = useMemo(() => {
    const keys = Object.keys(initialSnapshot) as (keyof EmployeeEditFormState)[];
    return keys.some((key) => {
      if (key === "empFamily") {
        return (
          JSON.stringify(formData.empFamily) !==
          JSON.stringify(initialSnapshot.empFamily)
        );
      }
      return formData[key] !== initialSnapshot[key];
    });
  }, [formData, initialSnapshot]);

  const handleAddFamilyMember = (group: FamilyTabKey) => {
    const newId = `${group}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setFormData((prev) => {
      if (group === "partner") {
        const nextPartner: PartnerMember = {
          id: newId,
          name: "",
          gender: "female",
          birthDate: "",
          isLegallyMarried: true,
          specialStatus: "normal",
        };
        return {
          ...prev,
          empFamily: {
            ...prev.empFamily,
            partner: [...prev.empFamily.partner, nextPartner],
          },
        };
      }
      if (group === "children") {
        const nextChild: ChildMember = {
          id: newId,
          name: "",
          gender: "male",
          birthDate: "",
          isBiological: true,
          isLegallyAdopted: false,
          lifeStatus: "alive",
        };
        return {
          ...prev,
          empFamily: {
            ...prev.empFamily,
            children: [...prev.empFamily.children, nextChild],
          },
        };
      }
      const nextParent: ParentMember = {
        id: newId,
        name: "",
        gender: group === "mother" ? "female" : "male",
        birthDate: "",
        isBiological: true,
        lifeStatus: "alive",
      };
      return {
        ...prev,
        empFamily: {
          ...prev.empFamily,
          [group]: [...prev.empFamily[group], nextParent],
        },
      };
    });
  };

  const handleRemoveFamilyMember = (group: FamilyTabKey, index: number) => {
    setFormData((prev) => ({
      ...prev,
      empFamily: {
        ...prev.empFamily,
        [group]: prev.empFamily[group].filter((_, idx) => idx !== index),
      },
    }));
  };

  const handleUpdateParent = (
    group: "father" | "mother",
    index: number,
    patch: Partial<ParentMember>
  ) => {
    setFormData((prev) => ({
      ...prev,
      empFamily: {
        ...prev.empFamily,
        [group]: prev.empFamily[group].map((member, idx) =>
          idx === index ? { ...member, ...patch } : member
        ),
      },
    }));
  };

  const handleUpdateChild = (index: number, patch: Partial<ChildMember>) => {
    setFormData((prev) => ({
      ...prev,
      empFamily: {
        ...prev.empFamily,
        children: prev.empFamily.children.map((member, idx) =>
          idx === index ? { ...member, ...patch } : member
        ),
      },
    }));
  };

  const handleUpdatePartner = (
    index: number,
    patch: Partial<PartnerMember>
  ) => {
    setFormData((prev) => ({
      ...prev,
      empFamily: {
        ...prev.empFamily,
        partner: prev.empFamily.partner.map((member, idx) =>
          idx === index ? { ...member, ...patch } : member
        ),
      },
    }));
  };

  if (!isOpen) return null;

  const isEmployeeMode = mode === "employee";
  const isSubmitDisabled =
    !formData.name.trim() || (isEmployeeMode && !hasChanges);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitDisabled) return;

    const skillsArray = formData.skillsString
      ? formData.skillsString
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const parsedSalary = Number(formData.salary.replace(/[^\d.]/g, ""));

    onSave({
      id: formData.id || undefined,
      empCode: formData.empCode.trim(),
      name: formData.name.trim(),
      nickname: formData.nickname.trim() || "-",
      birthDate: formData.birthDate.trim(),
      gender: formData.gender,
      isSingle: formData.isSingle,
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      address: formData.address.trim(),
      emergencyContactName: formData.emergencyContactName.trim(),
      emergencyContactPhone: formData.emergencyContactPhone.trim(),
      bankName: formData.bankName.trim(),
      bankAccount: formData.bankAccount.trim(),
      position: formData.position.trim(),
      department: formData.department.trim(),
      employmentType: formData.employmentType.trim(),
      status: formData.status.trim(),
      startDate: formData.startDate.trim(),
      tenure: formData.tenure.trim(),
      salary:
        formData.salary.trim() && !Number.isNaN(parsedSalary)
          ? parsedSalary
          : initialData?.salary,
      systemRole: formData.systemRole.trim(),
      skills: skillsArray,
      notes: formData.notes.trim(),
      avatarUrl: formData.avatarUrl,
      empFamily: formData.empFamily,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-3xl sm:rounded-4xl w-full max-w-2xl p-5 sm:p-7 md:p-8 relative max-h-[92dvh] flex flex-col shadow-2xl">
        {/* หัวข้อและปุ่มปิด X ด้านบนขวา */}
        <div className="flex items-start justify-between pb-3">
          <div>
            <h2 className="text-base font-bold text-zinc-900">
              {isEmployeeMode ? "แก้ไขข้อมูลส่วนตัว" : "รายชื่อบุคลากร"}
            </h2>
            <p className="text-xs text-zinc-900 font-medium mt-1">
              {isEmployeeMode
                ? "อัปเดตข้อมูลของคุณ — กรุณาแก้ไขข้อมูลอย่างน้อย 1 รายการเพื่อยื่นแก้ไข"
                : "อัปเดตข้อมูลพนักงาน — การเปลี่ยนแปลงจะปรากฏให้เห็นทั่วทั้งสารบบ"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="text-zinc-500 hover:text-zinc-800 p-1 rounded-full hover:bg-zinc-100 transition cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* ฟอร์มแก้ไขข้อมูลตามฟิลด์จริงของพนักงาน */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 overflow-y-auto pr-2 mt-2"
        >
          {/* ส่วนอัปโหลดรูปโปรไฟล์ */}
          <div className="flex items-center gap-4 p-3 bg-zinc-50/70 rounded-2xl border border-zinc-200/80">
            <Avatar
              size="lg"
              className="shrink-0 border border-zinc-200 bg-white"
            >
              <AvatarImage src={formData.avatarUrl} alt="Preview" />
              <AvatarFallback className="rounded-2xl text-sm font-medium text-zinc-500 bg-zinc-100">
                {formData.nickname || formData.name.slice(0, 2) || "รูป"}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-zinc-900 mb-1">
                รูปโปรไฟล์พนักงาน
              </p>
              <div className="flex items-center gap-2">
                <label className="px-3.5 py-1.5 bg-white border border-zinc-200 text-zinc-700 rounded-xl text-xs font-medium hover:bg-zinc-100 cursor-pointer transition flex items-center gap-1.5 shadow-2xs">
                  <Upload className="size-3.5 text-zinc-600" />
                  <span>
                    {formData.avatarUrl
                      ? "เปลี่ยนรูป..."
                      : "เลือกรูปจากเครื่อง..."}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          if (ev.target?.result) {
                            setFormData((prev) => ({
                              ...prev,
                              avatarUrl: ev.target!.result as string,
                            }));
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </label>

                {formData.avatarUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, avatarUrl: "" }))
                    }
                    className="text-xs text-red-500 hover:text-red-700 cursor-pointer underline ml-2"
                  >
                    ลบรูป
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* กลุ่ม: ข้อมูลส่วนตัว */}
          <div>
            <h3 className="text-xs font-medium text-zinc-900 mb-3">
              ข้อมูลส่วนตัว
            </h3>

            {/* ชื่อ-นามสกุล (เต็มแถว) */}
            <div className="mb-3.5">
              <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                ชื่อ-นามสกุล <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="เช่น นาย ปฏิพัทธ์ สร้างตั้น"
                className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
              />
            </div>

            {/* ชื่อเล่น และ รหัสพนักงาน */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  ชื่อเล่น
                </label>
                <input
                  type="text"
                  value={formData.nickname}
                  onChange={(e) =>
                    setFormData({ ...formData, nickname: e.target.value })
                  }
                  placeholder="เช่น เปอร์"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  รหัสพนักงาน
                </label>
                <input
                  type="text"
                  value={formData.empCode}
                  disabled={isEmployeeMode}
                  onChange={(e) =>
                    setFormData({ ...formData, empCode: e.target.value })
                  }
                  placeholder="CS-001"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] disabled:bg-zinc-50 disabled:text-zinc-500 transition"
                />
              </div>
            </div>

            {/* วันเกิด และ โทรศัพท์ */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  วันเกิด
                </label>
                <input
                  type="text"
                  value={formData.birthDate}
                  onChange={(e) =>
                    setFormData({ ...formData, birthDate: e.target.value })
                  }
                  placeholder="เช่น 16/07/2539"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  โทรศัพท์
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  placeholder="เช่น 088-749-2125"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
                />
              </div>
            </div>

            {/* เพศ และ สถานภาพ */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  เพศ
                </label>
                <SearchableCheckboxFilter<GenderType>
                  options={GENDER_OPTIONS}
                  selectedValues={[formData.gender]}
                  onChange={(next) => {
                    if (next[0]) setFormData({ ...formData, gender: next[0] });
                  }}
                  selectionMode="single"
                  indicatorVariant="radio"
                  clearable={false}
                  searchable={false}
                  placeholder="เลือกเพศ"
                  sectionTitle="เพศ"
                  ariaLabel="เพศ"
                  popoverClassName="z-[70]"
                  dialogClassName="w-56"
                  className="h-10 rounded-2xl border-zinc-200 px-4 text-xs font-normal shadow-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  สถานภาพ
                </label>
                <SearchableCheckboxFilter<"single" | "married">
                  options={MARITAL_STATUS_OPTIONS}
                  selectedValues={[formData.isSingle ? "single" : "married"]}
                  onChange={(next) => {
                    if (next[0]) {
                      setFormData({
                        ...formData,
                        isSingle: next[0] === "single",
                      });
                    }
                  }}
                  selectionMode="single"
                  indicatorVariant="radio"
                  clearable={false}
                  searchable={false}
                  placeholder="เลือกสถานภาพ"
                  sectionTitle="สถานภาพ"
                  ariaLabel="สถานภาพ"
                  popoverClassName="z-[70]"
                  dialogClassName="w-56"
                  className="h-10 rounded-2xl border-zinc-200 px-4 text-xs font-normal shadow-none"
                />
              </div>
            </div>

            {/* อีเมล และ ที่อยู่ */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  อีเมล
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="cs1@thaibmamail.com"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  ที่อยู่
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  placeholder="เช่น 123/45 ถนนสุขุมวิท กทม."
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
                />
              </div>
            </div>

            {/* ผู้ติดต่อในกรณีฉุกเฉิน และ โทรศัพท์ฉุกเฉิน */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  ผู้ติดต่อในกรณีฉุกเฉิน
                </label>
                <input
                  type="text"
                  value={formData.emergencyContactName}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      emergencyContactName: e.target.value,
                    })
                  }
                  placeholder="เช่น สมใจ สร้างตั้น"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  โทรศัพท์ฉุกเฉิน
                </label>
                <input
                  type="text"
                  value={formData.emergencyContactPhone}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      emergencyContactPhone: e.target.value,
                    })
                  }
                  placeholder="เช่น 089-876-5432"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
                />
              </div>
            </div>
          </div>

          {/* กลุ่ม: ข้อมูลบัญชีธนาคาร */}
          <div>
            <h3 className="text-xs font-medium text-zinc-900 mb-3">
              ข้อมูลบัญชีธนาคาร
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  ชื่อธนาคาร
                </label>
                <input
                  type="text"
                  value={formData.bankName}
                  onChange={(e) =>
                    setFormData({ ...formData, bankName: e.target.value })
                  }
                  placeholder="เช่น ธนาคารกสิกรไทย"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  เลขบัญชีธนาคาร
                </label>
                <input
                  type="text"
                  value={formData.bankAccount}
                  onChange={(e) =>
                    setFormData({ ...formData, bankAccount: e.target.value })
                  }
                  placeholder="เช่น 137-7-14129-8"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
                />
              </div>
            </div>
          </div>

          {/* กลุ่ม: การจ้างงาน */}
          <div>
            <h3 className="text-xs font-medium text-zinc-900 mb-3">
              การจ้างงาน
            </h3>

            {/* ตำแหน่ง และ แผนก */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  ตำแหน่ง
                </label>
                <input
                  type="text"
                  value={formData.position}
                  onChange={(e) =>
                    setFormData({ ...formData, position: e.target.value })
                  }
                  placeholder="เช่น เจ้าหน้าที่บริการลูกค้า"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  แผนก
                </label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) =>
                    setFormData({ ...formData, department: e.target.value })
                  }
                  placeholder="เช่น ฝ่ายบริการลูกค้า"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
                />
              </div>
            </div>

            {/* ประเภทการจ้างงาน และ สถานะ */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  ประเภทการจ้างงาน
                </label>
                <input
                  type="text"
                  value={formData.employmentType}
                  onChange={(e) =>
                    setFormData({ ...formData, employmentType: e.target.value })
                  }
                  placeholder="เช่น ประจำ, สัญญาจ้าง, ฝึกงาน"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  สถานะ
                </label>
                <input
                  type="text"
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                  placeholder="เช่น active"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
                />
              </div>
            </div>

            {/* วันที่เริ่มต้น และ อายุงาน */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  วันที่เริ่มต้นทำงาน
                </label>
                <input
                  type="text"
                  value={formData.startDate}
                  onChange={(e) =>
                    setFormData({ ...formData, startDate: e.target.value })
                  }
                  placeholder="เช่น 01/09/2569"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  อายุงาน
                </label>
                <input
                  type="text"
                  value={formData.tenure}
                  onChange={(e) =>
                    setFormData({ ...formData, tenure: e.target.value })
                  }
                  placeholder="เช่น ทำงานมา 2 ปี 2 เดือน"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
                />
              </div>
            </div>

            {/* บทบาทในระบบ และ เงินเดือน */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  บทบาทในระบบ
                </label>
                <input
                  type="text"
                  value={formData.systemRole}
                  disabled={isEmployeeMode}
                  onChange={(e) =>
                    setFormData({ ...formData, systemRole: e.target.value })
                  }
                  placeholder="เช่น พนักงานประจำ"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] disabled:bg-zinc-50 disabled:text-zinc-500 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                  เงินเดือน (บาท)
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.salary}
                  disabled={isEmployeeMode}
                  onChange={(e) =>
                    setFormData({ ...formData, salary: e.target.value })
                  }
                  placeholder="เช่น 30000"
                  className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] disabled:bg-zinc-50 disabled:text-zinc-500 transition"
                />
              </div>
            </div>

            {/* ทักษะ */}
            <div>
              <label className="block text-xs font-medium text-zinc-900 mb-1.5">
                ทักษะ (คั่นด้วยเครื่องหมายจุลภาค ,)
              </label>
              <input
                type="text"
                value={formData.skillsString}
                onChange={(e) =>
                  setFormData({ ...formData, skillsString: e.target.value })
                }
                placeholder="เช่น Communication, Teamwork, CRM"
                className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
              />
            </div>
          </div>

          {/* กลุ่ม: ข้อมูลครอบครัว */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-xs font-medium text-zinc-900">
                ข้อมูลครอบครัว
              </h3>
              <button
                type="button"
                onClick={() => handleAddFamilyMember(activeFamilyTab)}
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-[11px] font-medium text-[#105647] hover:bg-emerald-100/80 transition cursor-pointer"
              >
                <Plus className="size-3.5" />
                {
                  FAMILY_TABS.find((t) => t.key === activeFamilyTab)
                    ?.addLabel
                }
              </button>
            </div>

            {/* แท็บเลือกกลุ่มครอบครัว: บิดา | มารดา | คู่สมรส | บุตร */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {FAMILY_TABS.map((tab) => {
                const count = formData.empFamily[tab.key].length;
                const isActive = activeFamilyTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveFamilyTab(tab.key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs transition cursor-pointer ${
                      isActive
                        ? "bg-[#d1f2dc] text-[#105647] font-medium"
                        : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70"
                    }`}
                  >
                    {tab.label} ({count})
                  </button>
                );
              })}
            </div>

            {/* รายการสมาชิกในกลุ่มครอบครัวที่เลือก */}
            {formData.empFamily[activeFamilyTab].length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 py-5 text-center text-xs text-zinc-400">
                ยังไม่มีข้อมูล
                {FAMILY_TABS.find((t) => t.key === activeFamilyTab)?.label} —
                กดปุ่มเพิ่มด้านบนเพื่อเพิ่มข้อมูล
              </div>
            ) : (
              <div className="space-y-3">
                {activeFamilyTab === "partner"
                  ? formData.empFamily.partner.map((member, idx) => (
                      <div
                        key={member.id || idx}
                        className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-zinc-800">
                            คู่สมรส #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveFamilyMember("partner", idx)
                            }
                            aria-label="ลบคู่สมรส"
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          >
                            <Trash2 className="size-3.5" /> ลบ
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                              ชื่อ-นามสกุล
                            </label>
                            <input
                              type="text"
                              value={member.name}
                              onChange={(e) =>
                                handleUpdatePartner(idx, {
                                  name: e.target.value,
                                })
                              }
                              placeholder="ระบุชื่อ-นามสกุลคู่สมรส"
                              className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2 text-xs text-zinc-800 outline-none focus:border-[#105647]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                              วันเกิด
                            </label>
                            <input
                              type="text"
                              value={member.birthDate}
                              onChange={(e) =>
                                handleUpdatePartner(idx, {
                                  birthDate: e.target.value,
                                })
                              }
                              placeholder="เช่น 12/04/2538"
                              className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2 text-xs text-zinc-800 outline-none focus:border-[#105647]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                              เพศ
                            </label>
                            <SearchableCheckboxFilter<GenderType>
                              options={GENDER_OPTIONS}
                              selectedValues={[member.gender]}
                              onChange={(next) => {
                                if (next[0]) {
                                  handleUpdatePartner(idx, { gender: next[0] });
                                }
                              }}
                              selectionMode="single"
                              indicatorVariant="radio"
                              clearable={false}
                              searchable={false}
                              placeholder="เลือกเพศ"
                              sectionTitle="เพศ"
                              ariaLabel="เพศคู่สมรส"
                              popoverClassName="z-[70]"
                              dialogClassName="w-52"
                              className="h-9 rounded-xl border-zinc-200 px-3.5 text-xs font-normal shadow-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                              สถานะ
                            </label>
                            <SearchableCheckboxFilter<FamilySpecialStatus>
                              options={PARTNER_STATUS_OPTIONS}
                              selectedValues={[member.specialStatus]}
                              onChange={(next) => {
                                if (next[0]) {
                                  handleUpdatePartner(idx, {
                                    specialStatus: next[0],
                                  });
                                }
                              }}
                              selectionMode="single"
                              indicatorVariant="radio"
                              clearable={false}
                              searchable={false}
                              placeholder="เลือกสถานะ"
                              sectionTitle="สถานะ"
                              ariaLabel="สถานะคู่สมรส"
                              popoverClassName="z-[70]"
                              dialogClassName="w-52"
                              className="h-9 rounded-xl border-zinc-200 px-3.5 text-xs font-normal shadow-none"
                            />
                          </div>
                        </div>

                        <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={member.isLegallyMarried}
                            onChange={(e) =>
                              handleUpdatePartner(idx, {
                                isLegallyMarried: e.target.checked,
                              })
                            }
                            className="size-3.5 accent-[#105647]"
                          />
                          <span>จดทะเบียนสมรสตามกฎหมาย</span>
                        </label>
                      </div>
                    ))
                  : activeFamilyTab === "children"
                    ? formData.empFamily.children.map((member, idx) => (
                        <div
                          key={member.id || idx}
                          className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-zinc-800">
                              บุตร #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveFamilyMember("children", idx)
                              }
                              aria-label="ลบบุตร"
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            >
                              <Trash2 className="size-3.5" /> ลบ
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                                ชื่อ-นามสกุล
                              </label>
                              <input
                                type="text"
                                value={member.name}
                                onChange={(e) =>
                                  handleUpdateChild(idx, {
                                    name: e.target.value,
                                  })
                                }
                                placeholder="ระบุชื่อ-นามสกุลบุตร"
                                className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2 text-xs text-zinc-800 outline-none focus:border-[#105647]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                                วันเกิด
                              </label>
                              <input
                                type="text"
                                value={member.birthDate}
                                onChange={(e) =>
                                  handleUpdateChild(idx, {
                                    birthDate: e.target.value,
                                  })
                                }
                                placeholder="เช่น 15/05/2564"
                                className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2 text-xs text-zinc-800 outline-none focus:border-[#105647]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                                เพศ
                              </label>
                              <SearchableCheckboxFilter<GenderType>
                                options={GENDER_OPTIONS}
                                selectedValues={[member.gender]}
                                onChange={(next) => {
                                  if (next[0]) {
                                    handleUpdateChild(idx, { gender: next[0] });
                                  }
                                }}
                                selectionMode="single"
                                indicatorVariant="radio"
                                clearable={false}
                                searchable={false}
                                placeholder="เลือกเพศ"
                                sectionTitle="เพศ"
                                ariaLabel="เพศบุตร"
                                popoverClassName="z-[70]"
                                dialogClassName="w-52"
                                className="h-9 rounded-xl border-zinc-200 px-3.5 text-xs font-normal shadow-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                                สถานะ
                              </label>
                              <SearchableCheckboxFilter<LifeStatus>
                                options={LIFE_STATUS_OPTIONS}
                                selectedValues={[member.lifeStatus]}
                                onChange={(next) => {
                                  if (next[0]) {
                                    handleUpdateChild(idx, {
                                      lifeStatus: next[0],
                                    });
                                  }
                                }}
                                selectionMode="single"
                                indicatorVariant="radio"
                                clearable={false}
                                searchable={false}
                                placeholder="เลือกสถานะ"
                                sectionTitle="สถานะ"
                                ariaLabel="สถานะบุตร"
                                popoverClassName="z-[70]"
                                dialogClassName="w-52"
                                className="h-9 rounded-xl border-zinc-200 px-3.5 text-xs font-normal shadow-none"
                              />
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-4">
                            <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={member.isBiological}
                                onChange={(e) =>
                                  handleUpdateChild(idx, {
                                    isBiological: e.target.checked,
                                  })
                                }
                                className="size-3.5 accent-[#105647]"
                              />
                              <span>สายเลือดแท้จริง</span>
                            </label>
                            <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={member.isLegallyAdopted}
                                onChange={(e) =>
                                  handleUpdateChild(idx, {
                                    isLegallyAdopted: e.target.checked,
                                  })
                                }
                                className="size-3.5 accent-[#105647]"
                              />
                              <span>รับรองบุตรบุญธรรมตามกฎหมาย</span>
                            </label>
                          </div>
                        </div>
                      ))
                    : formData.empFamily[activeFamilyTab].map((member, idx) => {
                        const groupLabel =
                          FAMILY_TABS.find((t) => t.key === activeFamilyTab)
                            ?.label ?? "";
                        return (
                          <div
                            key={member.id || idx}
                            className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-zinc-800">
                                {groupLabel} #{idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveFamilyMember(activeFamilyTab, idx)
                                }
                                aria-label={`ลบ${groupLabel}`}
                                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                              >
                                <Trash2 className="size-3.5" /> ลบ
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                                  ชื่อ-นามสกุล
                                </label>
                                <input
                                  type="text"
                                  value={member.name}
                                  onChange={(e) =>
                                    handleUpdateParent(activeFamilyTab, idx, {
                                      name: e.target.value,
                                    })
                                  }
                                  placeholder={`ระบุชื่อ-นามสกุล${groupLabel}`}
                                  className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2 text-xs text-zinc-800 outline-none focus:border-[#105647]"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                                  วันเกิด
                                </label>
                                <input
                                  type="text"
                                  value={member.birthDate}
                                  onChange={(e) =>
                                    handleUpdateParent(activeFamilyTab, idx, {
                                      birthDate: e.target.value,
                                    })
                                  }
                                  placeholder="เช่น 15/08/2510"
                                  className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2 text-xs text-zinc-800 outline-none focus:border-[#105647]"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                                  เพศ
                                </label>
                                <SearchableCheckboxFilter<GenderType>
                                  options={GENDER_OPTIONS}
                                  selectedValues={[member.gender]}
                                  onChange={(next) => {
                                    if (next[0]) {
                                      handleUpdateParent(activeFamilyTab, idx, {
                                        gender: next[0],
                                      });
                                    }
                                  }}
                                  selectionMode="single"
                                  indicatorVariant="radio"
                                  clearable={false}
                                  searchable={false}
                                  placeholder="เลือกเพศ"
                                  sectionTitle="เพศ"
                                  ariaLabel={`เพศ${groupLabel}`}
                                  popoverClassName="z-[70]"
                                  dialogClassName="w-52"
                                  className="h-9 rounded-xl border-zinc-200 px-3.5 text-xs font-normal shadow-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-medium text-zinc-700 mb-1">
                                  สถานะ
                                </label>
                                <SearchableCheckboxFilter<LifeStatus>
                                  options={LIFE_STATUS_OPTIONS}
                                  selectedValues={[member.lifeStatus]}
                                  onChange={(next) => {
                                    if (next[0]) {
                                      handleUpdateParent(activeFamilyTab, idx, {
                                        lifeStatus: next[0],
                                      });
                                    }
                                  }}
                                  selectionMode="single"
                                  indicatorVariant="radio"
                                  clearable={false}
                                  searchable={false}
                                  placeholder="เลือกสถานะ"
                                  sectionTitle="สถานะ"
                                  ariaLabel={`สถานะ${groupLabel}`}
                                  popoverClassName="z-[70]"
                                  dialogClassName="w-52"
                                  className="h-9 rounded-xl border-zinc-200 px-3.5 text-xs font-normal shadow-none"
                                />
                              </div>
                            </div>

                            <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={member.isBiological}
                                onChange={(e) =>
                                  handleUpdateParent(activeFamilyTab, idx, {
                                    isBiological: e.target.checked,
                                  })
                                }
                                className="size-3.5 accent-[#105647]"
                              />
                              <span>สายเลือดแท้จริง</span>
                            </label>
                          </div>
                        );
                      })}
              </div>
            )}
          </div>

          {/* กลุ่ม: หมายเหตุ */}
          <div>
            <h3 className="text-xs font-medium text-zinc-900 mb-2">หมายเหตุ</h3>
            <textarea
              rows={3}
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              placeholder="กรอกข้อมูลเพิ่มเติมหรือหมายเหตุเกี่ยวกับพนักงาน..."
              className="w-full bg-white border border-zinc-200 rounded-2xl px-4 py-2.5 text-xs text-zinc-800 outline-none focus:border-[#105647] transition"
            />
          </div>

          {/* ปุ่มด้านล่าง: HR = ยกเลิก/บันทึกข้อมูล | พนักงาน = ยกเลิก/ยื่นแก้ไข (ต้องแก้ก่อนจึงจะกดได้) */}
          <div className="pt-4 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 border-t border-zinc-100">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-2.5 border border-zinc-200 text-zinc-700 text-xs rounded-2xl hover:bg-zinc-100 transition cursor-pointer font-medium"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="w-full sm:w-auto px-6 py-2.5 bg-[#105647] hover:bg-teal-950 text-white text-xs rounded-2xl font-medium transition cursor-pointer shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isEmployeeMode ? "ยื่นแก้ไข" : "บันทึกข้อมูล"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EmployeeEditModal;
