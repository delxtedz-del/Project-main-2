# BENEFIT_SYNC_PLAN.md — แผนสถาปัตยกรรมและ Todo List ระบบเชื่อมข้อมูลสวัสดิการแบบ Local (Single Source of Truth)

> **วัตถุประสงค์ของไฟล์นี้:** ใช้เป็นแผนหลักและ Todo List อย่างละเอียดสำหรับติดตามงานข้าม Session / ป้องกัน Lost in the Middle เมื่อทำข้อไหนเสร็จให้เติม **`(ทำแล้ว)`** ท้ายหัวข้อนั้นทันที

---

## 0. สรุปสถาปัตยกรรม & เหตุผลที่ออกแบบแบบนี้

### ทำไมไม่ใช้แค่ Hook/Context ใน `app/layout.tsx`?
- `app/layout.tsx` เป็น **Server Component** (export `metadata`) ไม่สามารถเรียก React Hook (`useState`/`useEffect`) โดยตรงได้
- หากเอา state ก้อนใหญ่ไปห่อใน Context กลางที่ `AppShell.tsx` จะเกิดปัญหา:
  1. เมื่อข้อมูลก้อนหนึ่งเปลี่ยน คอมโพเนนต์ลูกที่ subscribe Context จะ re-render โดยไม่จำเป็น
  2. Context ไม่ซิงก์ข้ามแท็บเบราว์เซอร์ (เช่น แท็บ 1 เปิด HR, แท็บ 2 เปิด Employee)
- **วิธีที่ดีกว่าที่ใช้ในแผนนี้: External Store + `useSyncExternalStore` + Custom Hooks (`hooks/useBenefitsStore.ts`)**
  - เก็บ logic อ่าน/เขียน `localStorage` ทั้งหมดไว้ที่ **Store กลางจุดเดียว** (`data/benefitStore.ts` เชื่อมต่อกับ `data/benefit.ts`)
  - เวลามีการเขียนข้อมูล Store จะยิง `window.dispatchEvent(new CustomEvent("edbms-benefit-store-updated"))` และฟัง `window.addEventListener("storage")` ด้วย
  - ทำให้ซิงก์ได้ทั้ง **ในแท็บเดียวกัน (เปลี่ยนหน้า/สลับ Role)** และ **ข้ามแท็บเบราว์เซอร์**
  - ไม่ต้องแก้ไข `app/layout.tsx` หรือห่อ Provider เพิ่มใน `AppShell.tsx`
  - รองรับ Next.js SSR/Hydration โดยไม่มี hydration mismatch (`getServerSnapshot`)
  - **พร้อมเปลี่ยนไปต่อ Database/API ในอนาคต:** แก้เฉพาะฟังก์ชันใน `data/benefitStore.ts` ไฟล์เดียว UI ทุกหน้าไม่ต้องรื้อ

### `localStorage` Keys & Schema Version
- `edbms-store-schema-version` = `"2"` (ควบคุมเวอร์ชันเพื่อ auto-migrate ข้อมูลเก่าใน browser ไม่ให้พังเวลาเพิ่มฟิลด์ใหม่)
- `edbms-benefit-policies` = `BenefitPolicyConfig[]` (นโยบายสวัสดิการทั้ง 11 รายการจริง + รายการที่ HR เพิ่มใหม่)
- `edbms-benefits-claims` = `Benefits[]` (คำขอเบิกสวัสดิการทั้งหมดของทุกพนักงาน รวม seed `benefitsData` + ที่ยื่นใหม่ + สถานะล่าสุดจาก HR/Finance)
- `benefitQuota_<empCode>_<fiscalYear>` = `YearlyEmployeeQuotaRecord` (sync อัตโนมัติทุกครั้งที่ claims หรือ policies เปลี่ยน)

### หมวดหมู่สวัสดิการกลาง (`BENEFIT_DASHBOARD_GROUPS` — 4 หมวดหลัก ใช้ร่วมกันทั้ง Employee Dashboard, HR Policy Modal, Manager และ Finance)
1. `medical` — **"ด้านการรักษาพยาบาลและสุขภาพพนักงาน"**: `BEN-02`, `BEN-10`, `BEN-09`
2. `family` — **"ด้านครอบครัวและเงินช่วยเหลือ"**: `BEN-01` *(สวัสดิการน้ำท่วม — ตามที่ผู้ใช้กำหนด)*, `BEN-03`, `BEN-06`, `BEN-07`
3. `learning` — **"ด้านการเรียนรู้และพัฒนาทักษะ"**: `BEN-04`, `BEN-05`
4. `lifestyle` — **"ด้านไลฟ์สไตล์และเทคโนโลยี"**: `BEN-08`, `BEN-11`

### กฎการคำนวณวงเงินร่วมระหว่าง ฝ่ายการเงิน (Finance) และ ผู้บริหาร (Manager)
- สร้างตัวคำนวณกลาง `getBudgetUsageSummary(claims, policies, fiscalYear)` ใน `data/benefitStore.ts`:
  - **วงเงินก้อนใหญ่ประจำปี (`totalBudget`)**: อ้างอิง `yearBudget[fiscalYear]` (3,000,000 บาท สำหรับปี 2569)
  - **วงเงินย่อยรายหมวดหมู่ (`groupSummaries`)**: แบ่งตาม 4 หมวดหลัก + ย่อยรายสวัสดิการ (`BEN-xx`)
  - **การตัดยอดจริง (`paidAmount`)**: เมื่อการเงินเปลี่ยนสถานะคำขอเป็น `status === "success"` (จ่ายแล้ว) → ยอดเงิน (`approvedAmount || amountRequested`) จะถูกหักออกจาก:
    1. วงเงินคงเหลือรายสวัสดิการ (`BEN-xx`)
    2. วงเงินคงเหลือของหมวดหมู่นั้น (เช่น หมวด `"ด้านครอบครัวและเงินช่วยเหลือ"`)
    3. วงเงินก้อนใหญ่ภาพรวม (`totalRemaining`)
  - **ยอดรอดำเนินการจ่าย (`approvedPendingPayAmount`)**: คำขอที่ HR อนุมัติแล้ว (`status === "approved"`) รอการเงินกดโอนจ่าย — แสดงคู่กันได้เพื่อให้ทั้ง Manager และ Finance เห็นภาพเดียวกันทุกบาท

---

## Phase 1: Central Data Model, Local Store & Reactive Hooks

- [x] **1.1 ปรับโครงสร้าง Unified Policy & ข้อมูลจริง 11 รายการใน `data/benefit.ts` (ทำแล้ว)**
  - **ไฟล์ที่เกี่ยวข้อง:** `data/benefit.ts`
  - **ตัวแปร/Type ที่เพิ่มหรือปรับ:**
    - `export type ClaimAsMode = "self" | "family" | "employee";`
    - `export type BenefitDashboardGroupId = "medical" | "family" | "learning" | "lifestyle";`
    - `export const BENEFIT_DASHBOARD_GROUPS` — อาร์เรย์ 4 หมวดหลัก (`id`, `title`, `defaultBudgetLimit`) โดยจัด `BEN-01` ไว้ใน `"family"` (`ด้านครอบครัวและเงินช่วยเหลือ`)
    - ขยาย `BenefitPolicy` และ `BenefitPolicyConfig` ให้เชื่อมโยงเป็นโครงสร้างเดียวกัน (Unified):
      - ฟิลด์คำนวณโควต้า: `id`, `name`, `maxAmount: number | number[] | null`, `amountUnit: "per_time" | "per_year" | "lifetime"`, `maxCount: number | null`, `countUnit: "per_year" | "lifetime" | "unlimited"`, `subLimits?: { label: string; maxAmount: number }[]`
      - ฟิลด์การตั้งค่า HR: `code`, `category` (ชื่อหมวดหมู่ 4 หมวด), `dashboardGroup: BenefitDashboardGroupId`, `subtitle`, `maxPerTimeText`, `limitPerTime`, `eligibleGroup`, `requiredDocs` (string คั่นด้วย comma), `requiredDocsList: string[]`, `attachmentLabel?: string`, `claimAs` (string สรุป), `allowedClaimAs: ClaimAsMode[]`, `formType`, `duration: "range" | "permanent"`, `startDate?: string`, `endDate?: string`, `description?: string`, `quotaType`, `maxPerTimeAmount`, `maxTimesPerYear`, `maxPerYearAmount`, `budgetLimit: number` (วงเงินงบประมาณประจำปีของสวัสดิการนี้สำหรับ Finance/Manager), `active: boolean`
    - แทนที่ `initialBenefitPolicies` (ของเดิมที่เป็น mock ซ้ำ 3 ตัว `CLM-0001..0003`) ด้วยข้อมูลจริงครบทั้ง **11 รายการ (`BEN-01` – `BEN-11`)** ที่มีค่า `maxAmount`, `maxCount`, `subLimits`, `requiredDocsList`, `allowedClaimAs`, `dashboardGroup`, `active: true` ครบถ้วนตรงตามระบบจริง
    - เพิ่ม helper `formatPolicySummaryFields(policy)` เพื่อ sync ข้อความแสดงผลบนการ์ด (`subtitle`, `maxPerTimeText`, `limitPerTime`, `claimAs`) จากค่าตัวเลขจริงอัตโนมัติเวลา HR แก้ไข

- [x] **1.2 สร้าง Central Store ใน `data/benefitStore.ts` และเชื่อมต่อย้อนกลับกับ `data/benefit.ts` (ทำแล้ว)**
  - **ไฟล์ที่เกี่ยวข้อง:** `data/benefitStore.ts` (ไฟล์ใหม่), `data/benefit.ts`, `data/benefitQuota.ts`
  - **ฟังก์ชัน & ตัวแปรหลักใน `data/benefitStore.ts`:**
    - `STORE_SCHEMA_VERSION = "2"`
    - `POLICIES_STORAGE_KEY = "edbms-benefit-policies"`
    - `CLAIMS_STORAGE_KEY = "edbms-benefits-claims"`
    - `STORE_UPDATED_EVENT = "edbms-benefit-store-updated"`
    - `notifyBenefitStoreUpdated()` — ยิง CustomEvent แจ้ง hook ทุกตัวในหน้าเดียวกัน
    - `subscribeBenefitStore(listener)` — subscribe ทั้ง CustomEvent ในแท็บเดียวและ `storage` event ข้ามแท็บ
    - `getLiveBenefitPolicies(): BenefitPolicyConfig[]` — โหลดจาก `localStorage` พร้อม migration จากข้อมูลเก่า (`CLM-0001`) เป็น 11 รายการจริงอัตโนมัติ + cache reference สำหรับ `useSyncExternalStore`
    - `saveBenefitPolicies(policies: BenefitPolicyConfig[])`
    - `upsertBenefitPolicy(policy: BenefitPolicyConfig)`
    - `toggleBenefitPolicyActive(policyId: string)`
    - `deleteBenefitPolicy(policyId: string)`
    - `isPolicyCurrentlyActive(policy: BenefitPolicyConfig, now?: Date): boolean` — เช็กทั้ง `policy.active === true` และช่วงวันที่หาก `duration === "range"`
    - `getLiveBenefitsData(): Benefits[]` — รวมข้อมูลจาก `CLAIMS_STORAGE_KEY` (รองรับ migrate ข้อมูลเก่าจาก `edbms-benefits` / `benefitsAddedData` / `benefitsCancelledIds` ในครั้งแรกเพื่อไม่ให้ข้อมูลเดิมหาย) + cache reference สำหรับ `useSyncExternalStore`
    - `saveBenefitsClaims(claims: Benefits[])`
    - `addBenefitClaim(claim: Benefits): Benefits[]`
    - `updateBenefitClaim(claimId: string, updater: (prev: Benefits) => Benefits): Benefits[]` — ใช้ได้ทั้ง HR อนุมัติ/ปฏิเสธ/Undo และ Finance กดจ่ายเงิน (`status: "success"`)
    - `cancelBenefitClaim(claimId: string, empCode?: string): Benefits[]` — ยกเลิกคำขอ (และมี `restoreBenefitClaim(claim, index)` สำหรับ Undo)
    - `invalidateQuotaCaches()` — เคลียร์ cache `benefitQuota_*` อัตโนมัติทุกครั้งที่ claims หรือ policies เปลี่ยน
    - `getBudgetUsageSummary(claims: Benefits[], policies: BenefitPolicyConfig[], fiscalYear?: string)` — คำนวณยอดใช้ไป & คงเหลือทั้งก้อนใหญ่ (`totalBudget`, `paidTotal`, `approvedPendingPayTotal`, `remainingTotal`), รายหมวด 4 หมวด (`groups`), และรายสวัสดิการ (`byBenefitId`) ให้ Manager และ Finance ใช้สูตรเดียวกัน 100%
  - **เชื่อมกับ `data/benefit.ts` และ `data/benefitQuota.ts`:** ให้ `fetchBenefits()`, `benefitsSort()`, `fetchBenefitsPolicy()` และ default policies ของ `benefitQuota.ts` เรียกผ่าน Store กลางทั้งหมด

- [x] **1.3 สร้าง Reactive Hooks กลาง `hooks/useBenefitsStore.ts` (ทำแล้ว)**
  - **ไฟล์ที่เกี่ยวข้อง:** `hooks/useBenefitsStore.ts` (ไฟล์ใหม่)
  - **Hooks ที่ export:**
    - `useBenefitPolicies()` → คืน `{ policies, activePolicies, inactivePolicies, currentlyAvailablePolicies, togglePolicyActive, upsertPolicy, deletePolicy, replaceAllPolicies }`
    - `useBenefitClaims(empCode?: string)` → คืน `{ claims, allClaims, addClaim, updateClaim, removeClaim, restoreClaim, replaceAllClaims }` (ถ้าส่ง `empCode` จะกรองเฉพาะของพนักงานคนนั้นให้อัตโนมัติ)
    - `useBudgetSummary(fiscalYear?: string)` → คืนผลจาก `getBudgetUsageSummary(...)` สำหรับให้หน้า Finance & Manager เรียกใช้โดยตรง

---

## Phase 2: HR Benefit Management Components & Sync (`benefitshr`, `dashboardhr`)

- [x] **2.1 แยกการ์ดสวัสดิการเป็น Component `components/hr/BenefitPolicyCard.tsx` (ทำแล้ว)**
  - **ไฟล์ที่เกี่ยวข้อง:** `components/hr/BenefitPolicyCard.tsx` (ไฟล์ใหม่)
  - **หน้าที่:** แสดงการ์ดสวัสดิการ 1 ใบ (ใช้ร่วมกันทั้งโซน "เปิดใช้งาน" และ "ปิดใช้งาน" ไม่ต้องเขียน JSX ซ้ำ 2 รอบเหมือนเดิม)
  - **Props:** `{ policy: BenefitPolicyConfig; onToggleActive: (id: string) => void; onEdit: (policy: BenefitPolicyConfig) => void }`
  - แสดงรหัสสวัสดิการ (`BEN-01`..), ชื่อ, หมวดหมู่, เงื่อนไขวงเงิน, สิทธิ์การเบิก (`ตนเอง / ครอบครัว / พนักงาน`), เอกสารจำเป็น, สวิตช์เปิด-ปิด และปุ่มแก้ไข

- [x] **2.2 แยกและอัปเกรด Modal กำหนด/แก้ไขสวัสดิการเป็น `components/hr/BenefitPolicyModal.tsx` (ทำแล้ว)**
  - **ไฟล์ที่เกี่ยวข้อง:** `components/hr/BenefitPolicyModal.tsx` (ไฟล์ใหม่)
  - **การปรับปรุงตามรูปที่ 2 และความต้องการข้อ 3:**
    - เลือก **ประเภท/หมวดหมู่สวัสดิการ** ตรงกับ 4 หมวดหลักในระบบ (`BENEFIT_DASHBOARD_GROUPS`) เพื่อให้การ์ดใหม่/ที่แก้ไขไปขึ้นถูกหมวดในหน้า Employee Dashboard
    - **"เบิกในฐานะ *"** เปลี่ยนจาก `<select>` เป็น **Checkbox ติ๊กเปิด/ปิดได้ 3 แบบ**:
      - `[x] ตนเอง` (`"self"`)
      - `[x] ครอบครัว` (`"family"`)
      - `[x] เบิกแทนพนักงาน (หัวหน้างาน)` (`"employee"`)
      - Validation: ต้องติ๊กอย่างน้อย 1 ตัวเลือก
    - **เอกสารที่ต้องใช้**: แก้ไขได้และแยกเป็นรายการเอกสารจริง (คั่นด้วย `,`) เพื่อส่งไปแสดงในหน้าฟอร์มเบิก
    - **ระยะเวลาสวัสดิการ**: เลือก `ถาวร` หรือ `ช่วงเวลา (startDate - endDate)`
    - **วงเงินสวัสดิการ & เงื่อนไขวงเงิน**:
      - `รูปแบบการตัดสิทธิ์` (`ต่อครั้ง` / `ต่อปี` / `ตลอดอายุงาน`)
      - ช่องกรอกตัวเลขจริง: `วงเงินสูงสุด` (`maxAmount` เป็นตัวเลขหรือระดับหลายค่า), `จำนวนครั้งสูงสุด` (`maxCount` หรือไม่จำกัด), `งบประมาณประจำปี (budgetLimit)`
      - ปุ่ม **`+ เพิ่มเงื่อนไข`** ใช้งานได้จริงสำหรับเพิ่ม/ลบ `subLimits` (เช่น IPD/OPD, ป.โท/ป.เอก)
    - มี Modal ยืนยันซ้อนเหมือนเดิม: ยืนยันบันทึก, ยืนยันลบ (พิมพ์คำว่า "ยืนยัน" หรือชื่อสวัสดิการ), และแจ้งเตือนเมื่อปิดโดยยังไม่บันทึก (`isDirty`)

- [x] **2.3 เชื่อม `app/(human_resouce)/benefitshr/page.tsx`, `app/(human_resouce)/dashboardhr/page.tsx` และ `components/claim/ClaimDetailDrawer.tsx` เข้า Store กลาง (ทำแล้ว)**
  - **ไฟล์ที่เกี่ยวข้อง:** `app/(human_resouce)/benefitshr/page.tsx`, `app/(human_resouce)/dashboardhr/page.tsx`, `components/claim/ClaimDetailDrawer.tsx`
  - ลบ state `localStorage` แยก (`edbms-benefits`, `edbms-benefit-policies`) ออกจากทั้งสองหน้า
  - เปลี่ยนมาใช้ `useBenefitClaims()` และ `useBenefitPolicies()`
  - ใน `benefitshr/page.tsx` และ `ClaimDetailDrawer.tsx`:
    - แท็บ "ตรวจสอบ" แสดงคำขอทั้ง `pending_hr` และ `pending_document` เพื่อให้ HR เห็นและอนุมัติ/ปฏิเสธคำขอที่พนักงานเพิ่งยื่นได้ทันที
    - ปุ่มอนุมัติ / ปฏิเสธ / Undo เรียก `updateClaim(...)` ลง Store กลาง → อัปเดต `dashboardhr`, `dashboard`, `historyclaim` ทันที
    - แท็บ "แก้ไขสวัสดิการ" ใช้ `<BenefitPolicyCard />` และ `<BenefitPolicyModal />`
  - ใน `dashboardhr/page.tsx`:
    - การ์ดสรุปตัวเลข (`รอตรวจสอบและอนุมัติ`, `อนุมัติแล้วในงวดนี้`) และตาราง `ClaimHistorySection` ดึงจาก `useBenefitClaims()` สดๆ

---

## Phase 3: Employee Pages Sync (`dashboard`, `claim`, `historyclaim`)

- [x] **3.1 อัปเดต `app/(employee)/dashboard/page.tsx` ให้รับ Policy (`active`) & Claims จาก Store กลาง (ทำแล้ว)**
  - **ไฟล์ที่เกี่ยวข้อง:** `app/(employee)/dashboard/page.tsx`
  - เปลี่ยนมาใช้ `useBenefitPolicies()` และ `useBenefitClaims(currentUser.empCode)`
  - จัดกลุ่มการ์ดวงเงินคงเหลือตาม `BENEFIT_DASHBOARD_GROUPS` (4 หมวด รวม `BEN-01` ใน `"ด้านครอบครัวและเงินช่วยเหลือ"`)
  - กรองแสดงเฉพาะสวัสดิการที่ `isPolicyCurrentlyActive(policy)` เป็น `true` (HR ปิด → หายทันที, หมวดว่าง → ซ่อนทั้งหมวด, HR เพิ่มใหม่ → ขึ้นหมวดนั้นอัตโนมัติ)
  - ตาราง "รายการรอเบิก" แสดงสถานะล่าสุดทันที

- [x] **3.2 อัปเดต `app/(employee)/claim/page.tsx` ให้ขับเคลื่อนด้วย Policy ที่ HR ตั้งค่า (ทำแล้ว)**
  - **ไฟล์ที่เกี่ยวข้อง:** `app/(employee)/claim/page.tsx`
  - ใช้ `useBenefitPolicies()` (กรองเฉพาะ `currentlyAvailablePolicies`) และ `useBenefitClaims()`
  - **Dropdown เลือกประเภทสวัสดิการ:** แสดงเฉพาะสวัสดิการที่ HR เปิดใช้งานอยู่
  - **เบิกในฐานะ (`allowedClaimAs`):** ขับเคลื่อนจาก `selectedPolicy.allowedClaimAs` ที่ HR ติ๊กเปิด/ปิดไว้ทั้ง 3 แบบ (`self`, `family`, `employee`) พร้อม auto-select ค่าเริ่มต้นที่ถูกต้องเมื่อเปลี่ยนสวัสดิการ
  - **เอกสารที่ต้องใช้ / ลิมิตวงเงิน / คำอธิบาย:** อ่านจาก `selectedPolicy.requiredDocsList`, `selectedPolicy.attachmentLabel`, `selectedPolicy.maxAmount`, `selectedPolicy.subLimits` จาก Store กลาง
  - **การยื่นเบิก & ยกเลิก:** เรียก `addClaim` / `removeClaim` ลง Store กลาง → ขึ้นทันทีทั้งใน `historyclaim`, `dashboard`, `dashboardhr`, และ `benefitshr`

- [x] **3.3 อัปเดต `app/(employee)/historyclaim/page.tsx` ให้ใช้ Store กลาง (ทำแล้ว)**
  - **ไฟล์ที่เกี่ยวข้อง:** `app/(employee)/historyclaim/page.tsx`
  - เปลี่ยนมาใช้ `useBenefitClaims(currentUser.empCode)` แทนการ merge หลาย `localStorage` keys เอง
  - ปุ่มยกเลิกรายการ + Undo เรียก `removeClaim` / `restoreClaim` บน Store กลาง → สะท้อนไปหน้า HR และคืนโควต้าทันที

---

## Phase 4: Finance & Manager Budget Sync

- [x] **4.1 เชื่อม `data/finance.ts` และ `app/(finance)/requests/page.tsx` กับ Store กลาง (ทำแล้ว)**
  - กรองรายการสวัสดิการผ่าน `isFinanceEligibleClaim()` ให้แสดงเฉพาะคำขอที่ผ่านการอนุมัติจาก HR แล้ว (`approved_hr`, `pending_fin`, `approved_fin`, `rejected_fin`, `success`) — ไม่นำ `pending_document`, `pending_hr`, `rejected_hr` มาปน
  - เปลี่ยน `app/(finance)/requests/page.tsx` และ `app/(finance)/benefits/page.tsx` มาใช้ `useBenefitClaims()` เพื่อให้ซิงก์แบบเรียลไทม์ทั้งในแท็บเดียวกันและข้ามแท็บ
  - เมื่อการเงินกดเปลี่ยนสถานะเป็น **"จ่ายแล้ว"**: เรียก `updatePaymentRequestStatus(...)` → `updateBenefitClaim(...)` ตั้งค่า `status: "success"` และ `disbursement: todayThaiDate` (พร้อมปุ่ม Undo คืนสถานะและคืนยอดงบอัตโนมัติ)
    - พนักงานและ HR จะเห็นสถานะเปลี่ยนเป็น "เบิกสำเร็จ" (`success`) ทันที
- [x] **4.2 Popup รายละเอียดคำขอใน `app/(finance)/requests/page.tsx` (ทำแล้ว)**
  - คงรูปแบบ Popup (`ClaimDetailDrawer` โหมด `finance`) ตามข้อกำหนดจากบทสนทนา Update Finance Tables And Statuses ครบถ้วน (9 หัวข้อ: ชื่อ, แผนก, ชื่อธนาคาร, เลขบัญชี, ประเภท, ยอดเงิน, ยื่นในฐานะ, วันที่ตามใบเสร็จ, เอกสารประกอบ — ซ่อนตำแหน่ง/เบอร์โทร/คำอธิบาย)
  - อนุมัติ / ไม่อนุมัติใน Popup (เปลี่ยนเป็น `approved_fin` / `rejected_fin`) และกดเปลี่ยน `approved_fin` → `จ่ายแล้ว` (`success`) ผ่าน `ClaimStatusSelector` ในตารางพร้อม Toast `เลิกทำ` ที่ซิงก์ตัดยอดงบและสถานะทุกบทบาททันที
- [x] **4.3 เชื่อมยอดวงเงินร่วมกันระหว่าง Finance และ Manager (`components/manager/FundCards.tsx` + หน้า Finance) (ทำแล้ว)**
  - ใช้ `useBudgetSummary("2569")` ตัวเดียวกันทั้งฝั่ง Finance (`components/finance/FinanceBudgetOverview.tsx` บน `/requests`, `/benefits`, `/finance`) และฝั่ง Manager (`components/manager/FundCards.tsx`, `components/manager/ApprovalProvider.tsx`, `app/(Manager)/benefitsit/page.tsx`)
  - อัปเกรด `components/manager/ApprovalProvider.tsx` ให้ซิงก์ผ่าน `useBenefitClaims()` และ `updateClaim(...)` บน Store กลางแทน legacy key เดิม
  - รวม **`BEN-01` (สวัสดิการน้ำท่วม)** เข้าหมวด `"ด้านครอบครัวและเงินช่วยเหลือ"` ใน `FundCards.tsx` โดยดึงข้อมูลสดจาก `budgetSummary.groups` (รองรับสวัสดิการที่ HR เพิ่ม/แก้ไขใหม่ทั้งหมดอัตโนมัติ)
  - เมื่อการเงินกดเปลี่ยนสถานะเป็น "จ่ายแล้ว" (`status: "success"`):
    - ยอดในสวัสดิการนั้น (`BEN-xx`) ลดลงจริง
    - ยอดในหมวดย่อย (เช่น หมวดครอบครัว) ลดลงจริง
    - ยอดก้อนใหญ่ภาพรวม (งบ 3,000,000 บาท) ลดลงจริง และแสดงตัวเลขตรงกันทั้งฝั่งการเงินและผู้บริหาร

---

## บันทึกการตรวจสอบ (Verification Log)
- [x] TypeScript check (`.\node_modules\.bin\tsc.cmd --noEmit`) — ผ่าน 0 errors ทั้งโปรเจกต์ (ทำแล้ว)
- [x] ESLint check (`.\node_modules\.bin\eslint.cmd`) — ผ่าน 0 errors / 0 warnings ทุกไฟล์ที่สร้าง/แก้ไขใน Phase 1–4 (ทำแล้ว)
- [x] อัปเดตสถานะ `(ทำแล้ว)` ใน `BENEFIT_SYNC_PLAN.md` ครบทุกข้อของ Phase 1–4 (ทำแล้ว)
