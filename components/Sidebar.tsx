"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Dialog, Modal } from "react-aria-components";
import { Backdrop } from "@/components/tailgrids/core/overlay";
import { doLogout } from "@/utils/login";
import { employees } from "@/data/employees";
import {
  LayoutDashboard,
  User,
  UserMinus,
  HandHeart,
  FileSearchCorner,
  History,
  Wallet,
  LogOut,
  Menu,
  X,
} from "lucide-react";

type IconProps = { className?: string };

function BankEuroIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3 20h18" />
      <path d="M5 17h14" />
      <path d="M3 9l9-5 9 5" />
      <path d="M5 9v8" />
      <path d="M19 9v8" />
      <path d="M14 11.2a2.5 2.5 0 1 0 0 3.6" />
      <path d="M10.5 13h3" />
    </svg>
  );
}

function WalletDollarIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v2" />
      <path d="M3 5v6" />
      <path d="M15 19h4a2 2 0 0 0 2-2v-2h-4a1 1 0 0 1 0-2h4v-2" />
      <circle cx="8" cy="16" r="5" />
      <path d="M9.5 14.3a1.5 1.5 0 0 0-1.5-.8c-.8 0-1.5.5-1.5 1.2s.7 1.1 1.5 1.3 1.5.5 1.5 1.3-.7 1.2-1.5 1.2a1.5 1.5 0 0 1-1.5-.8" />
      <path d="M8 12.8v6.4" />
    </svg>
  );
}

function FilePercentIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h6" />
      <path d="M14 2v6h6" />
      <path d="M20 8v4" />
      <path d="M8 12h4" />
      <path d="M8 16h3" />
      <path d="M15 20l5-5" />
      <circle cx="15.5" cy="15.5" r="0.75" fill="currentColor" stroke="none" />
      <circle cx="19.5" cy="19.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

function CurrencyTrendIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="8.5" r="5.5" />
      <path d="M10 6.5h4" />
      <path d="M10 8.5h4" />
      <path d="M12 6.5c1.1 0 1.8.8 1.8 1.8s-.7 1.7-1.8 1.7h-1.5l2.5 2.5" />
      <path d="M4 20l5.5-3.5 3.5 2 6.5-4" />
      <path d="M16.5 14.5h3v3" />
    </svg>
  );
}

type MenuCategory = "HR" | "FIN" | "EMP" | "MD" | "IT";

interface MenuItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  matchHrefs?: string[];
  category: MenuCategory;
}

const menuItems: MenuItem[] = [
  // ฝ่ายบุคคล
  { name: "ภาพรวม", href: "/dashboardhr", icon: LayoutDashboard, matchHrefs: ["/dashboardhr"], category: "HR" },
  { name: "พนักงาน", href: "/employees", icon: User, matchHrefs: ["/employees"], category: "HR" },
  { name: "พนักงานเก่า", href: "/oldemployee", icon: UserMinus, matchHrefs: ["/oldemployee"], category: "HR" },
  { name: "จัดการสวัสดิการ", href: "/benefitshr", icon: HandHeart, matchHrefs: ["/benefitshr"], category: "HR" },
  // ฝ่ายการเงิน
  { name: "การเงินและบัญชี", href: "/finance", icon: BankEuroIcon, matchHrefs: ["/finance"], category: "FIN" },
  { name: "รายการโอนเงิน", href: "/transfers", icon: Wallet, matchHrefs: ["/transfers"], category: "FIN" },
  { name: "คำขอจ่ายเงิน", href: "/requests", icon: WalletDollarIcon, matchHrefs: ["/requests"], category: "FIN" },
  { name: "รอบการจ่ายเงิน", href: "/pay-cycles", icon: FilePercentIcon, matchHrefs: ["/pay-cycles"], category: "FIN" },
  { name: "รายงาน", href: "/reports", icon: CurrencyTrendIcon, matchHrefs: ["/reports"], category: "FIN" },
  // ฝ่ายพนักงาน
  { name: "ภาพรวมพนักงาน", href: "/dashboard", icon: LayoutDashboard, matchHrefs: ["/dashboard"], category: "EMP" },
  { name: "การเบิกสวัสดิการ", href: "/claim", icon: FileSearchCorner, matchHrefs: ["/claim"], category: "EMP" },
  { name: "ประวัติการเบิกสวัสดิการ", href: "/historyclaim", icon: History, matchHrefs: ["/historyclaim"], category: "EMP" },
  { name: "ข้อมูลส่วนตัว", href: "/profile", icon: User, matchHrefs: ["/profile"], category: "EMP" },
  // ฝ่ายหัวหน้า
  { name: "ภาพรวมงบประมาณ", href: "/benefitsit", icon: LayoutDashboard, matchHrefs: ["/benefitsit"], category: "MD"},
  { name: "พิจารณาและอนุมัติ", href: "/approvals", icon: User, matchHrefs: ["/approvals"], category: "MD"},
  // ฝ่าย IT
  { name: "ภาพรวม", href: "/it", icon: LayoutDashboard, matchHrefs: ["/it"], category: "IT"},
  { name: "จัดการสิทธิ์", href: "/access", icon: User, matchHrefs: ["/access"], category: "IT"},
  { name: "บันทึกการใช้งาน", href: "/logs", icon: History, matchHrefs: ["/logs"], category: "IT"},
];

export type SidebarVariant = "auto" | "hr" | "fin" | "employee" | "it" | "md";

export interface SidebarProps {
  variant?: SidebarVariant;
  user?: {
    name?: string;
    role?: string;
    avatarUrl?: string;
  };
  onLogout?: () => void;
}

export default function Sidebar({ variant = "auto", user, onLogout }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isHamburgerHidden, setIsHamburgerHidden] = useState(false);
  const [dotCount, setDotCount] = useState(1);
  const scrollIdleTimerRef = useRef<number | null>(null);
  const isTouchingRef = useRef<boolean>(false);
  const lastScrollTopRef = useRef<number>(0);
  const [storedUser, setStoredUser] = useState<{
    empCode?: string;
    name?: string;
    role?: string;
    avatarUrl?: string;
  } | null>(null);

  useEffect(() => {
    setIsMobileOpen(false);
    setIsHamburgerHidden(false);
  }, [pathname]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsMobileOpen(false);
        setIsHamburgerHidden(false);
      }
    };
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  // ซ่อนปุ่ม Hamburger ไปซ้ายจอขณะเลื่อนหน้าจอบนมือถือ:
  // - ถ้าจิ้มจอค้างไว้ ปุ่มจะยังไม่เด้งออกมา 0.75 วินาทีแล้วค่อยสไลด์กลับออกมา
  useEffect(() => {
    const SHOW_DELAY_MS = 750;

    const clearIdleTimer = () => {
      if (scrollIdleTimerRef.current !== null) {
        window.clearTimeout(scrollIdleTimerRef.current);
        scrollIdleTimerRef.current = null;
      }
    };

    if (isMobileOpen) {
      clearIdleTimer();
      isTouchingRef.current = false;
      setIsHamburgerHidden(false);
      return;
    }

    const isPageScrollTarget = (target: EventTarget | null) =>
      target === document ||
      target === window ||
      (target instanceof HTMLElement && target.tagName === "MAIN");

    const getScrollTop = (target: EventTarget | null) => {
      if (target instanceof HTMLElement) return target.scrollTop;
      return window.scrollY || document.documentElement.scrollTop || 0;
    };

    const scheduleShowHamburger = () => {
      clearIdleTimer();
      if (isTouchingRef.current) return;
      scrollIdleTimerRef.current = window.setTimeout(() => {
        if (!isTouchingRef.current) {
          setIsHamburgerHidden(false);
        }
        scrollIdleTimerRef.current = null;
      }, SHOW_DELAY_MS);
    };

    const handleScroll = (e: Event) => {
      if (!isPageScrollTarget(e.target)) return;
      const currentTop = getScrollTop(e.target);
      if (Math.abs(currentTop - lastScrollTopRef.current) < 2) return;
      lastScrollTopRef.current = currentTop;

      setIsHamburgerHidden(true);
      clearIdleTimer();
      // ถ้านิ้วไม่ได้แตะจอค้างไว้ (เช่น เลื่อนด้วยแรงเฉื่อยหรือลูกกลิ้งเมาส์) ให้นับถอยหลัง 1.5 วิ
      if (!isTouchingRef.current) {
        scheduleShowHamburger();
      }
    };

    const handleScrollEnd = (e: Event) => {
      if (!isPageScrollTarget(e.target)) return;
      if (!isTouchingRef.current) {
        scheduleShowHamburger();
      }
    };

    const handleTouchStart = () => {
      isTouchingRef.current = true;
      // จิ้มจอค้างไว้ → ยกเลิกตัวนับเวลา ไม่ให้ปุ่มเด้งออกมาก่อน
      clearIdleTimer();
    };

    const handleTouchEnd = () => {
      isTouchingRef.current = false;
      // เลิกจิ้มจอแล้ว → รอ 1.5 วิ (ถ้ามีแรงเฉื่อยเลื่อนต่อ handleScroll จะรีเซ็ตเวลาให้ใหม่)
      scheduleShowHamburger();
    };

    document.addEventListener("scroll", handleScroll, {
      capture: true,
      passive: true,
    });
    document.addEventListener("scrollend", handleScrollEnd, {
      capture: true,
      passive: true,
    });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("touchcancel", handleTouchEnd, { passive: true });
    window.addEventListener("pointerdown", handleTouchStart, { passive: true });
    window.addEventListener("pointerup", handleTouchEnd, { passive: true });
    window.addEventListener("pointercancel", handleTouchEnd, { passive: true });

    return () => {
      clearIdleTimer();
      isTouchingRef.current = false;
      document.removeEventListener("scroll", handleScroll, { capture: true });
      document.removeEventListener("scrollend", handleScrollEnd, {
        capture: true,
      });
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchEnd);
      window.removeEventListener("pointerdown", handleTouchStart);
      window.removeEventListener("pointerup", handleTouchEnd);
      window.removeEventListener("pointercancel", handleTouchEnd);
    };
  }, [isMobileOpen]);

  useEffect(() => {
    if (!isLoggingOut) return;

    const interval = setInterval(() => {
      setDotCount((prev) => (prev % 3) + 1);
    }, 400);

    return () => clearInterval(interval);
  }, [isLoggingOut]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("credential");
      if (raw) {
        const parsed = JSON.parse(raw);
        const empCode = parsed?.empCode;
        const matchedEmployee = empCode
          ? employees.find((emp) => emp.empCode === empCode)
          : undefined;

        setStoredUser({
          empCode,
          name: matchedEmployee?.name,
          role: parsed?.role,
          avatarUrl: matchedEmployee?.avatarUrl,
        });
      } else {
        setStoredUser(null);
      }
    } catch {
      setStoredUser(null);
    }
  }, [pathname]);

  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  const normalizedRole = (user?.role || storedUser?.role || "EMP")
    .trim()
    .toUpperCase();

  const currentUser = {
    name: user?.name || storedUser?.name || storedUser?.empCode || "นาย ปฏิพัทธ์ สร้างตั้น",
    role: normalizedRole,
    avatarUrl:
      user?.avatarUrl ||
      storedUser?.avatarUrl ||
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
  };

  const renderMenuItem = (item: MenuItem) => {
    const Icon = item.icon;
    const isActive = item.matchHrefs
      ? item.matchHrefs.includes(pathname)
      : pathname === item.href;

    return (
      <Link
        key={`${item.category}-${item.name}`}
        href={item.href}
        onClick={() => setIsMobileOpen(false)}
        className={`w-full h-11 px-4 flex items-center justify-between rounded-[20px] transition-all text-base shrink-0 ${
          isActive
            ? "bg-zinc-900/5 text-zinc-900 font-medium"
            : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-900/5 font-normal"
        }`}
      >
        <span>{item.name}</span>
        <Icon
          className={`size-4.5 shrink-0 ${
            isActive ? "text-zinc-900" : "text-zinc-500"
          }`}
        />
      </Link>
    );
  };

  const roleSectionCategory: MenuCategory | null =
    currentUser.role === "HR"
      ? "HR"
      : currentUser.role === "FIN"
        ? "FIN"
        : currentUser.role === "IT"
          ? "IT"
          : currentUser.role === "MD"
            ? "MD"
            : null;

  const roleMenuItems = roleSectionCategory
    ? menuItems.filter((item) => item.category === roleSectionCategory)
    : [];
  const empMenuItems = menuItems.filter((item) => item.category === "EMP");

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setDotCount(1);
    setIsLoggingOut(true);

    if (onLogout) {
      try {
        await onLogout();
      } finally {
        setIsLoggingOut(false);
      }
    } else {
      await doLogout(router, "/login");
    }
  };

  const renderSidebarContent = (showCloseButton: boolean) => (
    <>
      {/* ส่วนบน: โลโก้ และ รายการเมนูหลักด้านบน */}
      <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
        {/* Logo EDBMS */}
        <div className="flex items-center justify-between gap-3 mb-8 lg:mb-10 px-1">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="size-11 flex items-center justify-center shrink-0 rounded-xl shadow-[-1px_1px_2px_0px_rgba(0,0,0,0.15)] bg-emerald-50 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/EDBMS_Logo.jpg"
                alt="EDBMS Logo"
                className="size-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline tracking-wide">
                <span className="text-2xl font-extrabold text-teal-800">
                  EDB
                </span>
                <span className="text-2xl font-extrabold text-zinc-900">
                  M
                </span>
                <span className="text-2xl font-extrabold text-zinc-900">
                  S
                </span>
              </div>
              <p className="text-sm font-normal text-teal-900/80 -mt-0.5 truncate">
                ระบบจัดการพนักงาน
              </p>
            </div>
          </div>

          {showCloseButton && (
            <button
              type="button"
              onClick={() => setIsMobileOpen(false)}
              aria-label="ปิดเมนู"
              className="size-9 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-600 hover:text-zinc-900 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <X className="size-5" />
            </button>
          )}
        </div>

        {/* รายการเมนูหลักด้านบน */}
        <nav className="flex flex-col gap-2">
          {roleMenuItems.map(renderMenuItem)}
          {roleMenuItems.length > 0 && (
            <div className="my-2 mx-4 h-px bg-zinc-200 shrink-0" />
          )}
          {empMenuItems.map(renderMenuItem)}
        </nav>
      </div>

      {/* ส่วนล่าง: โปรไฟล์ผู้ใช้ตาม Figma */}
      <div className="mt-4 w-full h-20 shrink-0 bg-neutral-100 rounded-[19.56px] px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentUser.avatarUrl}
            alt={currentUser.name}
            className="size-9 rounded-[5px] object-cover shrink-0 bg-zinc-300"
          />
          <div className="min-w-0">
            <p className="text-sm font-medium text-zinc-900 truncate leading-5">
              {currentUser.name}
            </p>
            <p className="text-xs font-normal text-zinc-900/60 leading-4 truncate">
              {currentUser.role}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          title="ออกจากระบบ"
          className="text-zinc-500 hover:text-zinc-900 p-1.5 transition-colors cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* ปุ่ม Hamburger กลมๆ ลอยซ้ายบน สำหรับหน้าจอเล็กกว่า lg */}
      <button
        type="button"
        onClick={() => setIsMobileOpen(true)}
        aria-label="เปิดเมนูนำทาง"
        aria-expanded={isMobileOpen}
        className={`fixed top-4 left-4 z-30 lg:hidden size-11 rounded-full bg-white/95 backdrop-blur-sm border border-zinc-200/80 shadow-[0_4px_14px_rgba(0,0,0,0.08)] flex items-center justify-center text-teal-900 hover:bg-emerald-50 active:scale-95 will-change-transform transition-transform duration-300 ease-in-out cursor-pointer ${
          isMobileOpen || isHamburgerHidden
            ? "-translate-x-[calc(100%+1.5rem)] pointer-events-none"
            : "translate-x-0"
        }`}
      >
        <Menu className="size-5" />
      </button>

      {/* Desktop Sidebar (แสดงถาวรตั้งแต่ lg ขึ้นไป) */}
      <aside className="hidden lg:flex w-80 h-dvh font-line-seed-sans-th shrink-0 bg-white rounded-tr-3xl rounded-br-3xl shadow-[10px_-3px_24.8px_0px_rgba(0,0,0,0.03)] flex-col justify-between p-7 select-none relative z-20">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Sidebar Drawer (85% กว้างสูงสุด 320px + Tailgrids Backdrop Overlay) */}
      <Backdrop
        isOpen={isMobileOpen}
        onOpenChange={setIsMobileOpen}
        isDismissable={true}
        className="lg:hidden z-50 bg-black/50 backdrop-blur-xs transition-opacity duration-200 data-[entering]:opacity-0 data-[exiting]:opacity-0"
      >
        <Modal className="fixed inset-y-0 left-0 z-50 w-[85vw] max-w-80 h-dvh outline-none transition-transform duration-300 ease-out data-[entering]:-translate-x-full data-[exiting]:-translate-x-full">
          <Dialog
            aria-label="เมนูนำทาง"
            className="w-full h-full font-line-seed-sans-th bg-white rounded-tr-3xl rounded-br-3xl shadow-2xl flex flex-col justify-between p-6 select-none outline-none"
          >
            {renderSidebarContent(true)}
          </Dialog>
        </Modal>
      </Backdrop>

      {/* Logout Loading Overlay */}
      <Backdrop
        isOpen={isLoggingOut}
        isDismissable={false}
        isKeyboardDismissDisabled={true}
        className="z-9999 bg-white/80 backdrop-blur-md flex items-center justify-center p-4"
      >
        <Modal className="outline-none">
          <Dialog
            aria-label="กำลังออกจากระบบ..."
            className="flex flex-col items-center justify-center gap-4 font-line-seed-sans-th select-none outline-none"
          >
            <div className="size-11 rounded-full border-[3.5px] border-teal-800/20 border-t-teal-800 animate-spin" />
            <p className="text-base font-medium text-zinc-800 flex items-center">
              <span>กำลังออกจากระบบ</span>
              <span className="inline-block w-4 text-left" aria-hidden="true">
                {".".repeat(dotCount)}
              </span>
            </p>
          </Dialog>
        </Modal>
      </Backdrop>
    </>
  );
}

export function ITSidebar(props: SidebarProps) {
  return <Sidebar variant="it" {...props} />;
}

export function EmployeeSidebar(props: SidebarProps) {
  return <Sidebar variant="employee" {...props} />;
}

export function HRSidebar(props: SidebarProps) {
  return <Sidebar variant="hr" {...props} />;
}
