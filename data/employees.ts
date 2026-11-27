import { EmployeeCardItem } from "@/data/hr";
import { Employee as CardEmployee } from "@/components/EmployeeCard";

export type EmploymentType = "ฝึกงาน" | "สัญญาจ้าง" | "ประจำ";

export type EmployeeStatus = "active" | "probation" | "resigned" | string;

export interface EmployeeProject {
  id: string;
  name: string;
  completed: boolean;
}

export type GenderType = "male" | "female" | "lgbtq+" | "other";

export type FamilySpecialStatus =
  | "normal"
  | "deceased"
  | "divorced"
  | "engaged"
  | "separated";

export interface ParentMember {
  id: string;
  name: string;
  gender: GenderType;
  birthDate: string;
  isBiological: boolean;
  isLegallyAdopted: boolean;
  specialStatus: FamilySpecialStatus;
}

export interface PartnerMember {
  id: string;
  name: string;
  gender: GenderType;
  birthDate: string;
  isLegallyMarried: boolean;
  specialStatus: FamilySpecialStatus;
}

export interface ChildMember {
  id: string;
  name: string;
  gender: GenderType;
  birthDate: string;
  isBiological: boolean;
  isLegallyAdopted: boolean;
  specialStatus: FamilySpecialStatus;
}

export interface EmpFamily {
  father: ParentMember[];
  mother: ParentMember[];
  partner: PartnerMember[];
  children: ChildMember[];
}

export interface Employee extends EmployeeCardItem {
  employmentType: EmploymentType;
  status: EmployeeStatus;
  systemRole: string;
  systemRoleLevel: number;
  projects: EmployeeProject[];
  avatarUrl?: string;
  resignedDate?: string;
  isSingle: boolean;
  gender: GenderType;
  empFamily: EmpFamily;
  bankName: string;
  bankAccount: string;
}

export interface ExtendedEmployee extends EmployeeCardItem {
  avatarUrl?: string;
  resignedDate?: string;
  systemRole?: string;
  systemRoleLevel?: number;
  isSingle?: boolean;
  gender?: GenderType;
  empFamily?: EmpFamily;
  bankName?: string;
  bankAccount?: string;
}

export const DEPARTMENT_HEAD_LEVEL: Record<string, number | number[]> = {
  CS: 4,
  SAL: 4,
  FIN: 8,
  AUD: 12,
  HR: 16,
  MD: [17, 18],
  IT: 22,
  DEV: 22,
};

export const employees: Employee[] = [
  {
    id: "1",
    empCode: "CS-001",
    name: "นาย ปฏิพัทธ์ สร้างตั้น",
    nickname: "เปอร์",
    birthDate: "16/07/2539",
    phone: "088-749-2125",
    email: "cs1@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    emergencyContactName: "สมใจ สร้างตั้น",
    emergencyContactPhone: "089-876-5432",
    position: "นักศึกษาฝึกงานบริการลูกค้า",
    department: "ฝ่ายบริการลูกค้า",
    employmentType: "ฝึกงาน",
    status: "active",
    startDate: "01/09/2569",
    skills: ["Communication", "Teamwork"],
    notes: "มีทักษะการเจรจาสื่อสารดีเด่น ได้รับรางวัล Best Service ประจำไตรมาส",
    tenure: "ทำงานมา 2 เดือน",
    salary: 12000,
    bankName: "ธนาคารกสิกรไทย",
    bankAccount: "137-7-14129-8",
    systemRole: "พนักงานฝึกงาน",
    systemRoleLevel: 1,
    avatarUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: true,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "CS-001-F1",
          "name": "นาย สมพงษ์ สร้างตั้น",
          "gender": "male",
          "birthDate": "16/07/2511",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "CS-001-M1",
          "name": "นาง สมใจ สร้างตั้น",
          "gender": "female",
          "birthDate": "16/07/2513",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [],
      "children": []
    },
  },
  {
    id: "2",
    empCode: "CS-002",
    name: "นางสาว จอร์จ ซาร่า",
    nickname: "จอร์จ",
    birthDate: "28/10/2529",
    phone: "085-745-8470",
    email: "cs2@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    emergencyContactName: "วิชัย รัตนากร",
    emergencyContactPhone: "081-998-7766",
    position: "เจ้าหน้าที่บริการลูกค้า (สัญญาจ้าง)",
    department: "ฝ่ายบริการลูกค้า",
    employmentType: "สัญญาจ้าง",
    status: "active",
    startDate: "01/05/2569",
    skills: ["Communication", "Teamwork"],
    notes: "ดูแลภาพรวมการพัฒนาฟีเจอร์หลักของระบบ EDBMS",
    tenure: "ทำงานมา 6 เดือน",
    salary: 20000,
    bankName: "ธนาคารไทยพาณิชย์",
    bankAccount: "174-4-18258-1",
    systemRole: "พนักงานสัญญาจ้าง",
    systemRoleLevel: 2,
    avatarUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: false,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "CS-002-F1",
          "name": "นาย วิชัย ซาร่า",
          "gender": "male",
          "birthDate": "28/10/2501",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "CS-002-M1",
          "name": "นาง สุภาพร ซาร่า",
          "gender": "female",
          "birthDate": "28/10/2503",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "CS-002-P1",
          "name": "นาย ไพโรจน์ ซาร่า",
          "gender": "male",
          "birthDate": "28/10/2527",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "CS-002-C1",
          "name": "ด.ช. ภูมิ ซาร่า",
          "gender": "male",
          "birthDate": "28/10/2556",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "3",
    empCode: "CS-003",
    name: "นาย สมชาย ใจดี",
    nickname: "ชาย",
    birthDate: "17/12/2522",
    phone: "083-351-4170",
    email: "cs3@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    emergencyContactName: "สุภาพร วงศ์สุวรรณ",
    emergencyContactPhone: "086-543-2109",
    position: "เจ้าหน้าที่บริการลูกค้า",
    department: "ฝ่ายบริการลูกค้า",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2565",
    skills: ["Communication", "Teamwork"],
    notes: "หัวหน้าทีมพัฒนา Front-end และสถาปัตยกรรมระบบ",
    tenure: "ทำงานมา 4 ปี",
    salary: 28000,
    bankName: "ธนาคารกรุงเทพ",
    bankAccount: "211-1-22387-4",
    systemRole: "พนักงานประจำ",
    systemRoleLevel: 3,
    avatarUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: false,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "CS-003-F1",
          "name": "นาย ประเสริฐ ใจดี",
          "gender": "male",
          "birthDate": "17/12/2494",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "deceased"
        }
      ],
      "mother": [
        {
          "id": "CS-003-M1",
          "name": "นาง นฤมล ใจดี",
          "gender": "female",
          "birthDate": "17/12/2496",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "CS-003-P1",
          "name": "นาง ปราณี ใจดี",
          "gender": "female",
          "birthDate": "17/12/2524",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "CS-003-C1",
          "name": "ด.ช. ธันวา ใจดี",
          "gender": "male",
          "birthDate": "17/12/2549",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        },
        {
          "id": "CS-003-C2",
          "name": "ด.ญ. พลอย ใจดี",
          "gender": "female",
          "birthDate": "17/12/2552",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "4",
    empCode: "SAL-004",
    name: "นางสาว วนิดา รักเรียน",
    nickname: "นิด",
    birthDate: "25/10/2531",
    phone: "081-954-4508",
    email: "sal1@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    emergencyContactName: "ประเสริฐ ศรีสวัสดิ์",
    emergencyContactPhone: "089-112-3344",
    position: "นักศึกษาฝึกงานฝ่ายขาย",
    department: "ฝ่ายขาย",
    employmentType: "ฝึกงาน",
    status: "active",
    startDate: "01/09/2569",
    skills: ["Communication", "Teamwork"],
    notes: "รับผิดชอบ Design System และหน้าตาผู้ใช้งานทั้งหมด",
    tenure: "ทำงานมา 2 เดือน",
    salary: 12000,
    bankName: "ธนาคารกรุงไทย",
    bankAccount: "248-8-26516-7",
    systemRole: "พนักงานฝึกงาน",
    systemRoleLevel: 1,
    avatarUrl:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: true,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "SAL-004-F1",
          "name": "นาย สุรชัย รักเรียน",
          "gender": "male",
          "birthDate": "25/10/2503",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "SAL-004-M1",
          "name": "นาง วรรณา รักเรียน",
          "gender": "female",
          "birthDate": "25/10/2505",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "SAL-004-P1",
          "name": "นาย อนุชา เจริญสุข",
          "gender": "male",
          "birthDate": "25/10/2529",
          "isLegallyMarried": false,
          "specialStatus": "engaged"
        }
      ],
      "children": []
    },
  },
  {
    id: "5",
    empCode: "CS-005",
    name: "นาย กิตติพงษ์ ยงยืน",
    nickname: "กิต",
    birthDate: "04/01/2530",
    phone: "082-506-2786",
    email: "cs4@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    emergencyContactName: "นฤมล เจริญสุข",
    emergencyContactPhone: "087-654-3210",
    position: "เจ้าหน้าที่อาวุโส",
    department: "ฝ่ายบริการลูกค้า",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork"],
    notes: "ดูแลงานสรรหาบุคลากรและสวัสดิการพนักงาน",
    tenure: "ทำงานมา 3 ปี",
    salary: 36000,
    bankName: "ธนาคารกรุงศรีอยุธยา",
    bankAccount: "285-5-30645-0",
    systemRole: "พนักงานประจำ",
    systemRoleLevel: 3,
    avatarUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: false,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "CS-005-F1",
          "name": "นาย กมล ยงยืน",
          "gender": "male",
          "birthDate": "04/01/2502",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "CS-005-M1",
          "name": "นาง มาลี ยงยืน",
          "gender": "female",
          "birthDate": "04/01/2504",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "CS-005-P1",
          "name": "นาง ศิริพร ยงยืน",
          "gender": "female",
          "birthDate": "04/01/2532",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "CS-005-C1",
          "name": "ด.ช. ปันปัน ยงยืน",
          "gender": "male",
          "birthDate": "04/01/2557",
          "isBiological": false,
          "isLegallyAdopted": true,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "6",
    empCode: "SAL-006",
    name: "นางสาว สุภัสสรา รุ่งเรือง",
    nickname: "ส้ม",
    birthDate: "16/01/2532",
    phone: "086-303-1253",
    email: "sal2@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    emergencyContactName: "สมชาย บุญมี",
    emergencyContactPhone: "081-223-4455",
    position: "เจ้าหน้าที่ฝ่ายขาย (สัญญาจ้าง)",
    department: "ฝ่ายขาย",
    employmentType: "สัญญาจ้าง",
    status: "active",
    startDate: "01/03/2569",
    skills: ["Communication", "Teamwork"],
    notes: "เชี่ยวชาญการยิงแอดและวิเคราะห์แคมเปญออนไลน์",
    tenure: "ทำงานมา 8 เดือน",
    salary: 24000,
    bankName: "ธนาคารออมสิน",
    bankAccount: "322-2-34774-3",
    systemRole: "พนักงานสัญญาจ้าง",
    systemRoleLevel: 2,
    avatarUrl:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: true,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "SAL-006-F1",
          "name": "นาย อำนาจ รุ่งเรือง",
          "gender": "male",
          "birthDate": "16/01/2504",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "SAL-006-M1",
          "name": "นาง จินตนา รุ่งเรือง",
          "gender": "female",
          "birthDate": "16/01/2506",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [],
      "children": []
    },
  },
  {
    id: "7",
    empCode: "SAL-007",
    name: "นาย ธนพล แสงทอง",
    nickname: "พล",
    birthDate: "28/06/2531",
    phone: "083-623-5012",
    email: "sal3@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    emergencyContactName: "วรรณา กิตติพงศ์",
    emergencyContactPhone: "082-334-5566",
    position: "เจ้าหน้าที่อาวุโส",
    department: "ฝ่ายขาย",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork"],
    notes: "จัดทำ Dashboard สรุปยอดขายและพฤติกรรมลูกค้า",
    tenure: "ทำงานมา 3 ปี",
    salary: 38000,
    bankName: "ธนาคารทหารไทยธนชาต",
    bankAccount: "359-9-38903-6",
    systemRole: "พนักงานประจำ",
    systemRoleLevel: 3,
    avatarUrl:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: false,
    gender: "lgbtq+",
    empFamily: {
      "father": [
        {
          "id": "SAL-007-F1",
          "name": "นาย ไพโรจน์ แสงทอง",
          "gender": "male",
          "birthDate": "28/06/2503",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "SAL-007-M1",
          "name": "นาง รัตนา แสงทอง",
          "gender": "female",
          "birthDate": "28/06/2505",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "SAL-007-P1",
          "name": "วันเพ็ญ แสงทอง",
          "gender": "lgbtq+",
          "birthDate": "28/06/2529",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "SAL-007-C1",
          "name": "ด.ช. ข้าวปั้น แสงทอง",
          "gender": "male",
          "birthDate": "28/06/2558",
          "isBiological": false,
          "isLegallyAdopted": true,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "8",
    empCode: "CS-008",
    name: "นางสาว วิไลวรรณ สุขใจ",
    nickname: "วิ",
    birthDate: "28/04/2540",
    phone: "089-581-9807",
    email: "cs5@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    emergencyContactName: "สุรชัย พงษ์ไพบูลย์",
    emergencyContactPhone: "084-556-7788",
    position: "เจ้าหน้าที่อาวุโส",
    department: "ฝ่ายบริการลูกค้า",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork"],
    notes: "ดูแลการปิดงบรายเดือนและตรวจสอบใบแจ้งหนี้",
    tenure: "ทำงานมา 3 ปี",
    salary: 32000,
    bankName: "ธนาคารกสิกรไทย",
    bankAccount: "396-6-43032-9",
    systemRole: "พนักงานประจำ",
    systemRoleLevel: 3,
    avatarUrl:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: true,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "CS-008-F1",
          "name": "นาย สมศักดิ์ สุขใจ",
          "gender": "male",
          "birthDate": "28/04/2512",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "CS-008-M1",
          "name": "นาง ปราณี สุขใจ",
          "gender": "female",
          "birthDate": "28/04/2514",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [],
      "children": []
    },
  },
  {
    id: "9",
    empCode: "CS-009",
    name: "นาย อรรถพล มั่นคง",
    nickname: "อรรถ",
    birthDate: "27/07/2525",
    phone: "081-239-3543",
    email: "cs6@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    emergencyContactName: "กมล อัครเดช",
    emergencyContactPhone: "085-667-8899",
    position: "หัวหน้าแผนกบริการลูกค้า",
    department: "ฝ่ายบริการลูกค้า",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork", "Leadership"],
    notes: "ดูแลคุณภาพซอฟต์แวร์ก่อนปล่อยขึ้นระบบจริง",
    tenure: "ทำงานมา 6 ปี",
    salary: 52000,
    bankName: "ธนาคารไทยพาณิชย์",
    bankAccount: "433-3-47161-2",
    systemRole: "หัวหน้าพนักงาน",
    systemRoleLevel: 4,
    avatarUrl:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&auto=format&fit=crop&q=80",
    projects: [{ id: "p09", name: "Project 09", completed: true }],
    isSingle: false,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "CS-009-F1",
          "name": "นาย อนุชา มั่นคง",
          "gender": "male",
          "birthDate": "27/07/2497",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "CS-009-M1",
          "name": "นาง สมศรี มั่นคง",
          "gender": "female",
          "birthDate": "27/07/2499",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "CS-009-P1",
          "name": "นาง กัลยา มั่นคง",
          "gender": "female",
          "birthDate": "27/07/2527",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "CS-009-C1",
          "name": "ด.ช. ภูมิ มั่นคง",
          "gender": "male",
          "birthDate": "27/07/2552",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        },
        {
          "id": "CS-009-C2",
          "name": "ด.ญ. น้ำหวาน มั่นคง",
          "gender": "female",
          "birthDate": "27/07/2555",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "10",
    empCode: "CS-010",
    name: "นางสาว รัตนา พรหมมินทร์",
    nickname: "รัตน์",
    birthDate: "13/04/2538",
    phone: "082-499-4864",
    email: "cs7@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    emergencyContactName: "อำนาจ แสงทอง",
    emergencyContactPhone: "086-778-9900",
    position: "ผู้จัดการฝ่ายบริการลูกค้า",
    department: "ฝ่ายบริการลูกค้า",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork", "Leadership"],
    notes: "ประสานงานจัดทำใบเสนอราคาและติดตามสัญญาคู่ค้า",
    tenure: "ทำงานมา 8 ปี",
    salary: 72000,
    bankName: "ธนาคารกรุงเทพ",
    bankAccount: "470-0-51290-5",
    systemRole: "หัวหน้าพนักงาน",
    systemRoleLevel: 4,
    avatarUrl:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=120&auto=format&fit=crop&q=80",
    projects: [{ id: "p10", name: "Project 10", completed: true }],
    isSingle: false,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "CS-010-F1",
          "name": "นาย เกรียงไกร พรหมมินทร์",
          "gender": "male",
          "birthDate": "13/04/2510",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "CS-010-M1",
          "name": "นาง ศิริพร พรหมมินทร์",
          "gender": "female",
          "birthDate": "13/04/2512",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "CS-010-P1",
          "name": "นาย สมหมาย เจริญสุข",
          "gender": "male",
          "birthDate": "13/04/2536",
          "isLegallyMarried": false,
          "specialStatus": "divorced"
        }
      ],
      "children": [
        {
          "id": "CS-010-C1",
          "name": "ด.ช. ธันวา พรหมมินทร์",
          "gender": "male",
          "birthDate": "13/04/2565",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "11",
    empCode: "SAL-011",
    name: "นาย นิกร ชัยชนะ",
    nickname: "กร",
    birthDate: "10/07/2520",
    phone: "086-880-8442",
    email: "sal4@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    emergencyContactName: "จินตนา เลิศวัฒนา",
    emergencyContactPhone: "087-889-0011",
    position: "เจ้าหน้าที่ฝ่ายขายอาวุโส",
    department: "ฝ่ายขาย",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork"],
    notes: "ผู้บริหารสายงานเทคโนโลยีและโครงสร้างพื้นฐานระบบ",
    tenure: "ทำงานมา 5 ปี",
    salary: 45000,
    bankName: "ธนาคารกรุงไทย",
    bankAccount: "507-7-55419-8",
    systemRole: "พนักงานประจำ",
    systemRoleLevel: 3,
    avatarUrl:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: false,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "SAL-011-F1",
          "name": "นาย สุเทพ ชัยชนะ",
          "gender": "male",
          "birthDate": "10/07/2492",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "SAL-011-M1",
          "name": "นาง อัมพร ชัยชนะ",
          "gender": "female",
          "birthDate": "10/07/2494",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "deceased"
        }
      ],
      "partner": [
        {
          "id": "SAL-011-P1",
          "name": "นาง พัชรี ชัยชนะ",
          "gender": "female",
          "birthDate": "10/07/2522",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "SAL-011-C1",
          "name": "ด.ช. ภีม ชัยชนะ",
          "gender": "male",
          "birthDate": "10/07/2547",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        },
        {
          "id": "SAL-011-C2",
          "name": "ด.ญ. มีนา ชัยชนะ",
          "gender": "female",
          "birthDate": "10/07/2550",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "12",
    empCode: "SAL-012",
    name: "นางสาว จุฑามาศ วิไลพร",
    nickname: "มาศ",
    birthDate: "20/04/2528",
    phone: "082-344-4808",
    email: "sal5@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    emergencyContactName: "ไพโรจน์ มณีโชติ",
    emergencyContactPhone: "088-990-1122",
    position: "เจ้าหน้าที่ฝ่ายขายอาวุโส",
    department: "ฝ่ายขาย",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork"],
    notes: "พี่เลี้ยงทีมบริการลูกค้าและดูแลเคสเร่งด่วน",
    tenure: "ทำงานมา 5 ปี",
    salary: 48000,
    bankName: "ธนาคารกรุงศรีอยุธยา",
    bankAccount: "544-4-59548-1",
    systemRole: "พนักงานประจำ",
    systemRoleLevel: 3,
    avatarUrl:
      "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: false,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "SAL-012-F1",
          "name": "นาย บุญมี วิไลพร",
          "gender": "male",
          "birthDate": "20/04/2500",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "SAL-012-M1",
          "name": "นาง วันเพ็ญ วิไลพร",
          "gender": "female",
          "birthDate": "20/04/2502",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "SAL-012-P1",
          "name": "นาย ประสิทธิ์ วิไลพร",
          "gender": "male",
          "birthDate": "20/04/2526",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "SAL-012-C1",
          "name": "ด.ช. ปันปัน วิไลพร",
          "gender": "male",
          "birthDate": "20/04/2555",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "13",
    empCode: "SAL-013",
    name: "นาย วีระศักดิ์ ศรีสุข",
    nickname: "วี",
    birthDate: "01/10/2542",
    phone: "088-223-2148",
    email: "sal6@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    emergencyContactName: "มาลี สุขสวัสดิ์",
    emergencyContactPhone: "089-001-2233",
    position: "หัวหน้าแผนกขาย",
    department: "ฝ่ายขาย",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork", "Leadership"],
    notes: "รับผิดชอบพัฒนาระบบภายในองค์กรและเชื่อมต่อ API",
    tenure: "ทำงานมา 5 ปี",
    salary: 78000,
    bankName: "ธนาคารออมสิน",
    bankAccount: "581-1-63677-4",
    systemRole: "หัวหน้าพนักงาน",
    systemRoleLevel: 4,
    avatarUrl:
      "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=120&auto=format&fit=crop&q=80",
    projects: [{ id: "p13", name: "Project 13", completed: true }],
    isSingle: true,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "SAL-013-F1",
          "name": "นาย ชาญชัย ศรีสุข",
          "gender": "male",
          "birthDate": "01/10/2514",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "SAL-013-M1",
          "name": "นาง ดารณี ศรีสุข",
          "gender": "female",
          "birthDate": "01/10/2516",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "SAL-013-P1",
          "name": "นางสาว อรุณี เจริญสุข",
          "gender": "female",
          "birthDate": "01/10/2544",
          "isLegallyMarried": false,
          "specialStatus": "engaged"
        }
      ],
      "children": []
    },
  },
  {
    id: "14",
    empCode: "SAL-014",
    name: "นางสาว นฤมล พันธุ์ไทย",
    nickname: "มล",
    birthDate: "28/02/2545",
    phone: "081-896-1562",
    email: "sal7@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    emergencyContactName: "สมศักดิ์ วัฒนากูล",
    emergencyContactPhone: "081-445-6677",
    position: "หัวหน้าแผนกขาย",
    department: "ฝ่ายขาย",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork", "Leadership"],
    notes: "ดูแลบทความบนเว็บไซต์และข่าวประชาสัมพันธ์องค์กร",
    tenure: "ทำงานมา 5 ปี",
    salary: 55000,
    bankName: "ธนาคารทหารไทยธนชาต",
    bankAccount: "618-8-67806-7",
    systemRole: "หัวหน้าพนักงาน",
    systemRoleLevel: 4,
    avatarUrl:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120&auto=format&fit=crop&q=80",
    projects: [{ id: "p14", name: "Project 14", completed: true }],
    isSingle: true,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "SAL-014-F1",
          "name": "นาย ปรีชา พันธุ์ไทย",
          "gender": "male",
          "birthDate": "28/02/2517",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "SAL-014-M1",
          "name": "นาง กัลยา พันธุ์ไทย",
          "gender": "female",
          "birthDate": "28/02/2519",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [],
      "children": []
    },
  },
  {
    id: "15",
    empCode: "HR-015",
    name: "นาย สมเกียรติ ยิ่งใหญ่",
    nickname: "เกียรติ",
    birthDate: "12/08/2541",
    phone: "086-281-4887",
    email: "hr1@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    emergencyContactName: "รัตนา ภูมิพัฒน์",
    emergencyContactPhone: "082-556-7788",
    position: "นักศึกษาฝึกงาน HR",
    department: "ฝ่ายทรัพยากรบุคคล",
    employmentType: "ฝึกงาน",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork"],
    notes: "ดูแลอุปกรณ์คอมพิวเตอร์ของพนักงานและความปลอดภัยเครือข่าย",
    tenure: "ทำงานมา 1 เดือน",
    salary: 12000,
    bankName: "ธนาคารกสิกรไทย",
    bankAccount: "655-5-71935-0",
    systemRole: "HRฝึกงาน",
    systemRoleLevel: 15,
    avatarUrl:
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: true,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "HR-015-F1",
          "name": "นาย สมหมาย ยิ่งใหญ่",
          "gender": "male",
          "birthDate": "12/08/2513",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "HR-015-M1",
          "name": "นาง ลัดดา ยิ่งใหญ่",
          "gender": "female",
          "birthDate": "12/08/2515",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [],
      "children": []
    },
  },
  {
    id: "16",
    empCode: "HR-016",
    name: "นางสาว นันทิดา สวยงาม",
    nickname: "นัน",
    birthDate: "13/01/2542",
    phone: "084-347-1858",
    email: "hr2@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "เจ้าหน้าที่ HR (สัญญาจ้าง)",
    department: "ฝ่ายทรัพยากรบุคคล",
    employmentType: "สัญญาจ้าง",
    status: "active",
    startDate: "01/05/2569",
    skills: ["Communication", "Teamwork"],
    tenure: "ทำงานมา 6 เดือน",
    salary: 22000,
    bankName: "ธนาคารไทยพาณิชย์",
    bankAccount: "692-2-76064-3",
    systemRole: "HRสัญญาจ้าง",
    systemRoleLevel: 16,
    projects: [],
    isSingle: true,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "HR-016-F1",
          "name": "นาย ธวัชชัย สวยงาม",
          "gender": "male",
          "birthDate": "13/01/2514",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "HR-016-M1",
          "name": "นาง พัชรี สวยงาม",
          "gender": "female",
          "birthDate": "13/01/2516",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [],
      "children": []
    },
  },
  {
    id: "17",
    empCode: "HR-017",
    name: "นาย ประสิทธิ์ เมตตา",
    nickname: "สิทธิ์",
    birthDate: "24/11/2527",
    phone: "087-196-9839",
    email: "hr3@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "เจ้าหน้าที่ HR",
    department: "ฝ่ายทรัพยากรบุคคล",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork"],
    tenure: "ทำงานมา 2 ปี",
    salary: 47000,
    bankName: "ธนาคารกรุงเทพ",
    bankAccount: "729-9-80193-6",
    systemRole: "HRประจำ",
    systemRoleLevel: 17,
    projects: [],
    isSingle: false,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "HR-017-F1",
          "name": "นาย ประสิทธิ์ เมตตา",
          "gender": "male",
          "birthDate": "24/11/2499",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "HR-017-M1",
          "name": "นาง สุนีย์ เมตตา",
          "gender": "female",
          "birthDate": "24/11/2501",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "HR-017-P1",
          "name": "นาง สุภาพร เมตตา",
          "gender": "female",
          "birthDate": "24/11/2529",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "HR-017-C1",
          "name": "ด.ช. ธันวา เมตตา",
          "gender": "male",
          "birthDate": "24/11/2554",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "18",
    empCode: "HR-018",
    name: "นางสาว กมลวรรณ สมฤดี",
    nickname: "กมล",
    birthDate: "28/11/2538",
    phone: "086-278-7237",
    email: "hr4@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "เจ้าหน้าที่ HR",
    department: "ฝ่ายทรัพยากรบุคคล",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork"],
    tenure: "ทำงานมา 2 ปี",
    salary: 44000,
    bankName: "ธนาคารกรุงไทย",
    bankAccount: "766-6-84322-9",
    systemRole: "HRประจำ",
    systemRoleLevel: 17,
    projects: [],
    isSingle: false,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "HR-018-F1",
          "name": "นาย มนัส สมฤดี",
          "gender": "male",
          "birthDate": "28/11/2510",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "HR-018-M1",
          "name": "นาง อรุณี สมฤดี",
          "gender": "female",
          "birthDate": "28/11/2512",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "HR-018-P1",
          "name": "นาย ประเสริฐ สมฤดี",
          "gender": "male",
          "birthDate": "28/11/2536",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "HR-018-C1",
          "name": "ด.ช. ภีม สมฤดี",
          "gender": "male",
          "birthDate": "28/11/2565",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "19",
    empCode: "HR-019",
    name: "นาย ศุภชัย วิริยะ",
    nickname: "ชัย",
    birthDate: "21/12/2543",
    phone: "082-571-6503",
    email: "hr5@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "เจ้าหน้าที่ HR",
    department: "ฝ่ายทรัพยากรบุคคล",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork"],
    tenure: "ทำงานมา 2 ปี",
    salary: 38000,
    bankName: "ธนาคารกรุงศรีอยุธยา",
    bankAccount: "803-3-88451-2",
    systemRole: "HRประจำ",
    systemRoleLevel: 17,
    projects: [],
    isSingle: true,
    gender: "lgbtq+",
    empFamily: {
      "father": [
        {
          "id": "HR-019-F1",
          "name": "นาย วิโรจน์ วิริยะ",
          "gender": "male",
          "birthDate": "21/12/2515",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "HR-019-M1",
          "name": "นาง นงนุช วิริยะ",
          "gender": "female",
          "birthDate": "21/12/2517",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "HR-019-P1",
          "name": "วรรณา เจริญสุข",
          "gender": "lgbtq+",
          "birthDate": "21/12/2541",
          "isLegallyMarried": false,
          "specialStatus": "engaged"
        }
      ],
      "children": []
    },
  },
  {
    id: "20",
    empCode: "HR-020",
    name: "นางสาว อรทัย ใจกว้าง",
    nickname: "อร",
    birthDate: "15/05/2537",
    phone: "082-762-6991",
    email: "hr6@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "ผู้จัดการฝ่ายทรัพยากรบุคคล",
    department: "ฝ่ายทรัพยากรบุคคล",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork", "Leadership"],
    tenure: "ทำงานมา 8 ปี",
    salary: 65000,
    bankName: "ธนาคารออมสิน",
    bankAccount: "840-0-92580-5",
    systemRole: "หัวหน้า HR",
    systemRoleLevel: 18,
    projects: [{ id: "p20", name: "Project 20", completed: true }],
    isSingle: false,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "HR-020-F1",
          "name": "นาย ชัยวัฒน์ ใจกว้าง",
          "gender": "male",
          "birthDate": "15/05/2509",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "HR-020-M1",
          "name": "นาง สายใจ ใจกว้าง",
          "gender": "female",
          "birthDate": "15/05/2511",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "HR-020-P1",
          "name": "นาย กมล ใจกว้าง",
          "gender": "male",
          "birthDate": "15/05/2535",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "HR-020-C1",
          "name": "ด.ช. นะโม ใจกว้าง",
          "gender": "male",
          "birthDate": "15/05/2564",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        },
        {
          "id": "HR-020-C2",
          "name": "ด.ญ. ข้าวหอม ใจกว้าง",
          "gender": "female",
          "birthDate": "15/05/2567",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "21",
    empCode: "FIN-021",
    name: "นาย นพดล รุ่งสว่าง",
    nickname: "นพ",
    birthDate: "26/03/2536",
    phone: "088-544-1491",
    email: "fin1@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "นักศึกษาฝึกงานบัญชี",
    department: "ฝ่ายการเงินและบัญชี",
    employmentType: "ฝึกงาน",
    status: "active",
    startDate: "01/10/2569",
    skills: ["Communication", "Teamwork", "Accounting"],
    tenure: "ทำงานมา 1 เดือน",
    salary: 12000,
    bankName: "ธนาคารทหารไทยธนชาต",
    bankAccount: "877-7-96709-8",
    systemRole: "การเงินและบัญชีฝึกงาน",
    systemRoleLevel: 5,
    projects: [],
    isSingle: true,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "FIN-021-F1",
          "name": "นาย สมพงษ์ รุ่งสว่าง",
          "gender": "male",
          "birthDate": "26/03/2508",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "FIN-021-M1",
          "name": "นาง สมใจ รุ่งสว่าง",
          "gender": "female",
          "birthDate": "26/03/2510",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [],
      "children": []
    },
  },
  {
    id: "22",
    empCode: "FIN-022",
    name: "นางสาว พิมพ์ลดา สุขสงวน",
    nickname: "พิมพ์",
    birthDate: "20/02/2527",
    phone: "082-779-9684",
    email: "fin2@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "เจ้าหน้าที่บัญชี",
    department: "ฝ่ายการเงินและบัญชี",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork", "Accounting"],
    tenure: "ทำงานมา 4 ปี",
    salary: 37000,
    bankName: "ธนาคารกสิกรไทย",
    bankAccount: "914-4-10839-1",
    systemRole: "การเงินและบัญชีประจำ",
    systemRoleLevel: 7,
    projects: [],
    isSingle: false,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "FIN-022-F1",
          "name": "นาย วิชัย สุขสงวน",
          "gender": "male",
          "birthDate": "20/02/2499",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "FIN-022-M1",
          "name": "นาง สุภาพร สุขสงวน",
          "gender": "female",
          "birthDate": "20/02/2501",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "FIN-022-P1",
          "name": "นาย ไพโรจน์ เจริญสุข",
          "gender": "male",
          "birthDate": "20/02/2525",
          "isLegallyMarried": true,
          "specialStatus": "separated"
        }
      ],
      "children": [
        {
          "id": "FIN-022-C1",
          "name": "ด.ช. ต้นกล้า สุขสงวน",
          "gender": "male",
          "birthDate": "20/02/2554",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "23",
    empCode: "FIN-023",
    name: "นาย เอกราช เก่งกาจ",
    nickname: "เอก",
    birthDate: "25/03/2529",
    phone: "081-795-1150",
    email: "fin3@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "ผู้จัดการฝ่ายการเงิน",
    department: "ฝ่ายการเงินและบัญชี",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork", "Leadership"],
    tenure: "ทำงานมา 6 ปี",
    salary: 74000,
    bankName: "ธนาคารไทยพาณิชย์",
    bankAccount: "951-1-14968-4",
    systemRole: "หัวหน้าการเงินและบัญชี",
    systemRoleLevel: 8,
    projects: [{ id: "p23", name: "Project 23", completed: true }],
    isSingle: false,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "FIN-023-F1",
          "name": "นาย ประเสริฐ เก่งกาจ",
          "gender": "male",
          "birthDate": "25/03/2501",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "FIN-023-M1",
          "name": "นาง นฤมล เก่งกาจ",
          "gender": "female",
          "birthDate": "25/03/2503",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "FIN-023-P1",
          "name": "นาง ปราณี เก่งกาจ",
          "gender": "female",
          "birthDate": "25/03/2531",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "FIN-023-C1",
          "name": "ด.ช. ภูมิ เก่งกาจ",
          "gender": "male",
          "birthDate": "25/03/2556",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        },
        {
          "id": "FIN-023-C2",
          "name": "ด.ญ. น้ำหวาน เก่งกาจ",
          "gender": "female",
          "birthDate": "25/03/2559",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "24",
    empCode: "EXE-024",
    name: "นางสาว สุนิสา ร่าเริง",
    nickname: "สุ",
    birthDate: "13/08/2525",
    phone: "082-141-2127",
    email: "exe1@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "ประธานเจ้าหน้าที่บริหาร (CEO)",
    department: "ฝ่ายบริหาร",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2555",
    skills: ["Communication", "Teamwork", "Leadership"],
    tenure: "ทำงานมา 10 ปี",
    salary: 180000,
    bankName: "ธนาคารกรุงเทพ",
    bankAccount: "988-8-19097-7",
    systemRole: "ผู้บริหารสูงสุด",
    systemRoleLevel: 14,
    projects: [{ id: "p24", name: "Project 24", completed: true }],
    isSingle: false,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "EXE-024-F1",
          "name": "นาย สุรชัย ร่าเริง",
          "gender": "male",
          "birthDate": "13/08/2497",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "deceased"
        }
      ],
      "mother": [
        {
          "id": "EXE-024-M1",
          "name": "นาง วรรณา ร่าเริง",
          "gender": "female",
          "birthDate": "13/08/2499",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "EXE-024-P1",
          "name": "นาย อนุชา ร่าเริง",
          "gender": "male",
          "birthDate": "13/08/2523",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "EXE-024-C1",
          "name": "ด.ช. ธันวา ร่าเริง",
          "gender": "male",
          "birthDate": "13/08/2552",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        },
        {
          "id": "EXE-024-C2",
          "name": "ด.ญ. พลอย ร่าเริง",
          "gender": "female",
          "birthDate": "13/08/2555",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "25",
    empCode: "EXE-025",
    name: "นาย วิทยา สว่างวงศ์",
    nickname: "วิทย์",
    birthDate: "17/11/2522",
    phone: "083-270-7882",
    email: "exe2@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "รองกรรมการผู้จัดการ (VP)",
    department: "ฝ่ายบริหาร",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2555",
    skills: ["Communication", "Teamwork", "Leadership"],
    tenure: "ทำงานมา 10 ปี",
    salary: 135000,
    bankName: "ธนาคารกรุงไทย",
    bankAccount: "126-5-23226-0",
    systemRole: "ผู้บริหาร",
    systemRoleLevel: 13,
    projects: [{ id: "p25", name: "Project 25", completed: true }],
    isSingle: false,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "EXE-025-F1",
          "name": "นาย กมล สว่างวงศ์",
          "gender": "male",
          "birthDate": "17/11/2494",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "EXE-025-M1",
          "name": "นาง มาลี สว่างวงศ์",
          "gender": "female",
          "birthDate": "17/11/2496",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "deceased"
        }
      ],
      "partner": [
        {
          "id": "EXE-025-P1",
          "name": "นาง ศิริพร สว่างวงศ์",
          "gender": "female",
          "birthDate": "17/11/2524",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "EXE-025-C1",
          "name": "ด.ช. ภีม สว่างวงศ์",
          "gender": "male",
          "birthDate": "17/11/2549",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        },
        {
          "id": "EXE-025-C2",
          "name": "ด.ญ. มีนา สว่างวงศ์",
          "gender": "female",
          "birthDate": "17/11/2552",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "26",
    empCode: "AUD-026",
    name: "นางสาว จิราพร อิ่มเอม",
    nickname: "จิ",
    birthDate: "06/10/2538",
    phone: "086-851-8409",
    email: "aud1@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "ผู้ตรวจสอบภายใน (สัญญาจ้าง)",
    department: "ฝ่ายตรวจสอบภายใน",
    employmentType: "สัญญาจ้าง",
    status: "active",
    startDate: "01/01/2569",
    skills: ["Communication", "Teamwork", "Auditing"],
    tenure: "ทำงานมา 10 เดือน",
    salary: 35000,
    bankName: "ธนาคารกรุงศรีอยุธยา",
    bankAccount: "163-2-27355-3",
    systemRole: "ออดิตสัญญาจ้าง",
    systemRoleLevel: 10,
    projects: [],
    isSingle: true,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "AUD-026-F1",
          "name": "นาย อำนาจ อิ่มเอม",
          "gender": "male",
          "birthDate": "06/10/2510",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "AUD-026-M1",
          "name": "นาง จินตนา อิ่มเอม",
          "gender": "female",
          "birthDate": "06/10/2512",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [],
      "children": []
    },
  },
  {
    id: "27",
    empCode: "AUD-027",
    name: "นาย ทรงพล กล้าหาญ",
    nickname: "ทรง",
    birthDate: "25/06/2521",
    phone: "088-677-4759",
    email: "aud2@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "หัวหน้าผู้ตรวจสอบภายใน",
    department: "ฝ่ายตรวจสอบภายใน",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork", "Auditing", "Leadership"],
    tenure: "ทำงานมา 6 ปี",
    salary: 68000,
    bankName: "ธนาคารออมสิน",
    bankAccount: "200-9-31484-6",
    systemRole: "หัวหน้าออดิต",
    systemRoleLevel: 12,
    projects: [{ id: "p27", name: "Project 27", completed: true }],
    isSingle: false,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "AUD-027-F1",
          "name": "นาย ไพโรจน์ กล้าหาญ",
          "gender": "male",
          "birthDate": "25/06/2493",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "AUD-027-M1",
          "name": "นาง รัตนา กล้าหาญ",
          "gender": "female",
          "birthDate": "25/06/2495",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "AUD-027-P1",
          "name": "นาง วันเพ็ญ กล้าหาญ",
          "gender": "female",
          "birthDate": "25/06/2523",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "AUD-027-C1",
          "name": "ด.ช. นะโม กล้าหาญ",
          "gender": "male",
          "birthDate": "25/06/2548",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "28",
    empCode: "IT-028",
    name: "นางสาว ชลธิชา ชื่นชม",
    nickname: "ชล",
    birthDate: "26/07/2541",
    phone: "087-293-5803",
    email: "it1@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "นักศึกษาฝึกงาน IT",
    department: "ฝ่ายเทคโนโลยีสารสนเทศ",
    employmentType: "ฝึกงาน",
    status: "active",
    startDate: "01/09/2569",
    skills: ["Communication", "Teamwork", "IT Support"],
    tenure: "ทำงานมา 2 เดือน",
    salary: 12000,
    bankName: "ธนาคารทหารไทยธนชาต",
    bankAccount: "237-6-35613-9",
    systemRole: "ITฝึกงาน",
    systemRoleLevel: 19,
    projects: [],
    isSingle: true,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "IT-028-F1",
          "name": "นาย สมศักดิ์ ชื่นชม",
          "gender": "male",
          "birthDate": "26/07/2513",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "IT-028-M1",
          "name": "นาง ปราณี ชื่นชม",
          "gender": "female",
          "birthDate": "26/07/2515",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [],
      "children": []
    },
  },
  {
    id: "29",
    empCode: "IT-029",
    name: "นาย พิษณุ ดำรงค์",
    nickname: "ณุ",
    birthDate: "21/07/2522",
    phone: "088-659-8683",
    email: "it2@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "System Admin",
    department: "ฝ่ายเทคโนโลยีสารสนเทศ",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork", "Network"],
    tenure: "ทำงานมา 3 ปี",
    salary: 42000,
    bankName: "ธนาคารกสิกรไทย",
    bankAccount: "274-3-39742-2",
    systemRole: "ITประจำ",
    systemRoleLevel: 21,
    projects: [],
    isSingle: false,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "IT-029-F1",
          "name": "นาย อนุชา ดำรงค์",
          "gender": "male",
          "birthDate": "21/07/2494",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "IT-029-M1",
          "name": "นาง สมศรี ดำรงค์",
          "gender": "female",
          "birthDate": "21/07/2496",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "IT-029-P1",
          "name": "นาง กัลยา ดำรงค์",
          "gender": "female",
          "birthDate": "21/07/2524",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "IT-029-C1",
          "name": "ด.ช. ต้นกล้า ดำรงค์",
          "gender": "male",
          "birthDate": "21/07/2549",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "30",
    empCode: "IT-030",
    name: "นางสาว วรินทร ทวีทรัพย์",
    nickname: "ริน",
    birthDate: "12/06/2524",
    phone: "084-317-8357",
    email: "it3@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "IT Manager",
    department: "ฝ่ายเทคโนโลยีสารสนเทศ",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2560",
    skills: ["Communication", "Teamwork", "Leadership"],
    tenure: "ทำงานมา 6 ปี",
    salary: 68000,
    bankName: "ธนาคารไทยพาณิชย์",
    bankAccount: "311-0-43871-5",
    systemRole: "หัวหน้า IT",
    systemRoleLevel: 22,
    projects: [{ id: "p30", name: "Project 30", completed: false }],
    isSingle: false,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "IT-030-F1",
          "name": "นาย เกรียงไกร ทวีทรัพย์",
          "gender": "male",
          "birthDate": "12/06/2496",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "IT-030-M1",
          "name": "นาง ศิริพร ทวีทรัพย์",
          "gender": "female",
          "birthDate": "12/06/2498",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "IT-030-P1",
          "name": "นาย สมหมาย ทวีทรัพย์",
          "gender": "male",
          "birthDate": "12/06/2522",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "IT-030-C1",
          "name": "ด.ช. ภูมิ ทวีทรัพย์",
          "gender": "male",
          "birthDate": "12/06/2551",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        },
        {
          "id": "IT-030-C2",
          "name": "ด.ญ. น้ำหวาน ทวีทรัพย์",
          "gender": "female",
          "birthDate": "12/06/2554",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  // --- ข้อมูลที่เจนเพิ่มเพื่อเติมเต็ม Level ให้ครบทุกสายงาน ---
  {
    id: "31",
    empCode: "FIN-031",
    name: "นางสาว ภัทรวดี มีสุข",
    nickname: "แพท",
    birthDate: "14/09/2540",
    phone: "089-412-5567",
    email: "fin4@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "เจ้าหน้าที่การเงิน (สัญญาจ้าง)",
    department: "ฝ่ายการเงินและบัญชี",
    employmentType: "สัญญาจ้าง",
    status: "active",
    startDate: "01/04/2569",
    skills: ["Communication", "Teamwork", "Accounting"],
    tenure: "ทำงานมา 7 เดือน",
    salary: 25000,
    bankName: "ธนาคารกรุงเทพ",
    bankAccount: "348-7-48000-8",
    systemRole: "การเงินและบัญชีสัญญาจ้าง",
    systemRoleLevel: 6,
    projects: [],
    isSingle: true,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "FIN-031-F1",
          "name": "นาย สุเทพ มีสุข",
          "gender": "male",
          "birthDate": "14/09/2512",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "FIN-031-M1",
          "name": "นาง อัมพร มีสุข",
          "gender": "female",
          "birthDate": "14/09/2514",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [],
      "children": []
    },
  },
  {
    id: "32",
    empCode: "AUD-032",
    name: "นาย ธีรภัทร ตั้งใจ",
    nickname: "ธีร์",
    birthDate: "09/03/2545",
    phone: "081-774-9021",
    email: "aud3@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "นักศึกษาฝึกงานตรวจสอบภายใน",
    department: "ฝ่ายตรวจสอบภายใน",
    employmentType: "ฝึกงาน",
    status: "active",
    startDate: "01/10/2569",
    skills: ["Communication", "Teamwork", "Auditing"],
    tenure: "ทำงานมา 1 เดือน",
    salary: 12000,
    bankName: "ธนาคารกรุงไทย",
    bankAccount: "385-4-52129-1",
    systemRole: "ออดิตฝึกงาน",
    systemRoleLevel: 9,
    projects: [],
    isSingle: true,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "AUD-032-F1",
          "name": "นาย บุญมี ตั้งใจ",
          "gender": "male",
          "birthDate": "09/03/2517",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "AUD-032-M1",
          "name": "นาง วันเพ็ญ ตั้งใจ",
          "gender": "female",
          "birthDate": "09/03/2519",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [],
      "children": []
    },
  },
  {
    id: "33",
    empCode: "AUD-033",
    name: "นางสาว สิริกัญญา วงศ์คำ",
    nickname: "กัญ",
    birthDate: "18/11/2535",
    phone: "085-609-3318",
    email: "aud4@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "ผู้ตรวจสอบภายใน",
    department: "ฝ่ายตรวจสอบภายใน",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/06/2566",
    skills: ["Communication", "Teamwork", "Auditing"],
    tenure: "ทำงานมา 3 ปี",
    salary: 45000,
    bankName: "ธนาคารกรุงศรีอยุธยา",
    bankAccount: "422-1-56258-4",
    systemRole: "ออดิตประจำ",
    systemRoleLevel: 11,
    projects: [],
    isSingle: false,
    gender: "female",
    empFamily: {
      "father": [
        {
          "id": "AUD-033-F1",
          "name": "นาย ชาญชัย วงศ์คำ",
          "gender": "male",
          "birthDate": "18/11/2507",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "AUD-033-M1",
          "name": "นาง ดารณี วงศ์คำ",
          "gender": "female",
          "birthDate": "18/11/2509",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "AUD-033-P1",
          "name": "นาย มนัส วงศ์คำ",
          "gender": "male",
          "birthDate": "18/11/2533",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "AUD-033-C1",
          "name": "ด.ช. ปันปัน วงศ์คำ",
          "gender": "male",
          "birthDate": "18/11/2562",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "34",
    empCode: "IT-034",
    name: "นาย ธนกฤต พัฒนา",
    nickname: "กฤต",
    birthDate: "22/05/2539",
    phone: "086-991-4420",
    email: "it4@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "IT Support (สัญญาจ้าง)",
    department: "ฝ่ายเทคโนโลยีสารสนเทศ",
    employmentType: "สัญญาจ้าง",
    status: "active",
    startDate: "01/03/2569",
    skills: ["Communication", "Teamwork", "IT Support"],
    tenure: "ทำงานมา 8 เดือน",
    salary: 26000,
    bankName: "ธนาคารออมสิน",
    bankAccount: "459-8-60387-7",
    systemRole: "ITสัญญาจ้าง",
    systemRoleLevel: 20,
    projects: [],
    isSingle: true,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "IT-034-F1",
          "name": "นาย ปรีชา พัฒนา",
          "gender": "male",
          "birthDate": "22/05/2511",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "IT-034-M1",
          "name": "นาง กัลยา พัฒนา",
          "gender": "female",
          "birthDate": "22/05/2513",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "IT-034-P1",
          "name": "นางสาว นงนุช เจริญสุข",
          "gender": "female",
          "birthDate": "22/05/2541",
          "isLegallyMarried": false,
          "specialStatus": "engaged"
        }
      ],
      "children": []
    },
  },
  {
    id: "35",
    empCode: "EXE-035",
    name: "นาย ภูมิพัฒน์ อัครเดช",
    nickname: "ภูมิ",
    birthDate: "05/02/2520",
    phone: "081-334-8899",
    email: "exe3@thaibmamail.com",
    address: "123/45 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กทม. 10110",
    position: "กรรมการผู้จัดการ (MD)",
    department: "ฝ่ายบริหาร",
    employmentType: "ประจำ",
    status: "active",
    startDate: "01/01/2556",
    skills: ["Communication", "Teamwork", "Leadership"],
    tenure: "ทำงานมา 9 ปี",
    salary: 165000,
    bankName: "ธนาคารทหารไทยธนชาต",
    bankAccount: "496-5-64516-0",
    systemRole: "ผู้บริหารสูงสุด",
    systemRoleLevel: 14,
    projects: [{ id: "p35", name: "Project 35", completed: true }],
    isSingle: false,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "EXE-035-F1",
          "name": "นาย สมหมาย อัครเดช",
          "gender": "male",
          "birthDate": "05/02/2492",
          "isBiological": false,
          "isLegallyAdopted": true,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "EXE-035-M1",
          "name": "นาง ลัดดา อัครเดช",
          "gender": "female",
          "birthDate": "05/02/2494",
          "isBiological": false,
          "isLegallyAdopted": true,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "EXE-035-P1",
          "name": "นาง สายใจ อัครเดช",
          "gender": "female",
          "birthDate": "05/02/2522",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "EXE-035-C1",
          "name": "ด.ช. ข้าวปั้น อัครเดช",
          "gender": "male",
          "birthDate": "05/02/2547",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        },
        {
          "id": "EXE-035-C2",
          "name": "ด.ญ. ใบเฟิร์น อัครเดช",
          "gender": "female",
          "birthDate": "05/02/2550",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
];

// ใช้ข้อมูลพนักงานชุดเดียวกันทั้งระบบ
export const mockEmployeesData: ExtendedEmployee[] = employees;

// เอาข้อมูลพนักงานทั้งหมดออกมาใช้งาน (จำลองการดึงข้อมูลจาก API)
let employeeData: Employee[] = [];
export const fetchEmployees = (): Promise<Employee[]> => {
  return new Promise((resolve, reject) => {
    setTimeout(
      () => {
        if (Math.random() <= 0.9) {
          employeeData = employees.map((e) => ({
            ...e,
          })) as Employee[];
          resolve(employeeData);
        } else {
          reject("connection refused");
        }
      },
      1000 + Math.random() * 2000,
    );
  });
};

// ฟังก์ชันค้นหาข้อมูลพนักงานรายบุคคลตามรหัสพนักงาน (empCode)
export const fetchEmployeeByCode = (empCode: string): Promise<Employee> => {
  return new Promise((resolve, reject) => {
    setTimeout(
      () => {
        if (Math.random() <= 0.9) {
          const found = employees.find((e) => e.empCode === empCode);
          if (!found) {
            reject("ไม่พบข้อมูลพนักงาน");
            return;
          }
          resolve({ ...found });
        } else {
          reject("connection refused");
        }
      },
      1000 + Math.random() * 2000,
    );
  });
};

// แปลงข้อมูลให้อยู่ในรูป Employee สำหรับ EmployeeCard
export const toEmployeeCardProps = (item: ExtendedEmployee): CardEmployee => ({
  id: item.id,
  code: item.empCode,
  name: item.name,
  role: item.position,
  department: item.department,
  tenure: item.tenure,
  avatarUrl: item.avatarUrl,
  status: item.status,
});

// ข้อมูลพนักงานเก่าที่ลาออกหรือพ้นสภาพแล้ว
export const mockOldEmployeesData: ExtendedEmployee[] = [
  {
    id: "old-1",
    empCode: "HR-001",
    name: "นาย ปฏิพัทธ์ สร้างตั้น",
    nickname: "เปอร์",
    birthDate: "18/02/2007",
    phone: "095-332-1213",
    email: "Patipat@example.com",
    address: "123 อาคารซันทาวเวอร์ส บี แขวงจอมพล เขตจตุจักร กรุงเทพมหานคร 10900",
    emergencyContact: "-",
    emergencyContactName: "-",
    emergencyContactPhone: "",
    position: "เจ้าหน้าที่บริการลูกค้า",
    department: "ฝ่ายบริการลูกค้า",
    employmentType: "ประจำ",
    status: "inactive",
    startDate: "01/09/2565",
    resignedDate: "22 ตุลาคม 2568",
    skills: ["Customer Service", "CRM", "Communication"],
    notes: "ลาออกเนื่องจากศึกษาต่อต่างประเทศ",
    tenure: "ทำงานมา 2 ปี 2 เดือน",
    salary: 32000,
    bankName: "ธนาคารกสิกรไทย",
    bankAccount: "533-2-68645-3",
    avatarUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: true,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "HR-001-old-1-F1",
          "name": "นาย ธวัชชัย สร้างตั้น",
          "gender": "male",
          "birthDate": "18/02/2522",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "HR-001-old-1-M1",
          "name": "นาง พัชรี สร้างตั้น",
          "gender": "female",
          "birthDate": "18/02/2524",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [],
      "children": []
    },
  },
  {
    id: "old-2",
    empCode: "HR-001",
    name: "นาย ปฏิพัทธ์ สร้างตั้น",
    nickname: "เปอร์",
    birthDate: "18/02/2007",
    phone: "095-332-1213",
    email: "Patipat@example.com",
    address: "123 อาคารซันทาวเวอร์ส บี กรุงเทพมหานคร",
    emergencyContact: "-",
    position: "เจ้าหน้าที่บริการลูกค้า",
    department: "ฝ่ายบริการลูกค้า",
    employmentType: "ประจำ",
    status: "inactive",
    startDate: "01/09/2565",
    resignedDate: "22 ตุลาคม 2568",
    skills: ["Customer Service", "CRM"],
    salary: 32000,
    bankName: "ธนาคารไทยพาณิชย์",
    bankAccount: "570-9-72774-6",
    tenure: "ทำงานมา 2 ปี 2 เดือน",
    avatarUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: false,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "HR-001-old-2-F1",
          "name": "นาย ประสิทธิ์ สร้างตั้น",
          "gender": "male",
          "birthDate": "18/02/2522",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "HR-001-old-2-M1",
          "name": "นาง สุนีย์ สร้างตั้น",
          "gender": "female",
          "birthDate": "18/02/2524",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "HR-001-old-2-P1",
          "name": "นาง สุภาพร สร้างตั้น",
          "gender": "female",
          "birthDate": "18/02/2552",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": []
    },
  },
  {
    id: "old-3",
    empCode: "HR-001",
    name: "นาย ปฏิพัทธ์ สร้างตั้น",
    nickname: "เปอร์",
    birthDate: "18/02/2007",
    phone: "095-332-1213",
    email: "Patipat@example.com",
    address: "123 อาคารซันทาวเวอร์ส บี กรุงเทพมหานคร",
    emergencyContact: "-",
    position: "เจ้าหน้าที่บริการลูกค้า",
    department: "ฝ่ายบริการลูกค้า",
    employmentType: "ประจำ",
    status: "inactive",
    startDate: "01/09/2565",
    resignedDate: "22 ตุลาคม 2568",
    skills: ["Customer Service", "CRM"],
    salary: 32000,
    bankName: "ธนาคารกรุงเทพ",
    bankAccount: "607-6-76903-9",
    tenure: "ทำงานมา 2 ปี 2 เดือน",
    avatarUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: false,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "HR-001-old-3-F1",
          "name": "นาย มนัส สร้างตั้น",
          "gender": "male",
          "birthDate": "18/02/2522",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "HR-001-old-3-M1",
          "name": "นาง อรุณี สร้างตั้น",
          "gender": "female",
          "birthDate": "18/02/2524",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "HR-001-old-3-P1",
          "name": "นาง นฤมล สร้างตั้น",
          "gender": "female",
          "birthDate": "18/02/2552",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "HR-001-old-3-C1",
          "name": "ด.ช. ธันวา สร้างตั้น",
          "gender": "male",
          "birthDate": "18/02/2577",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "old-4",
    empCode: "HR-001",
    name: "นาย ปฏิพัทธ์ สร้างตั้น",
    nickname: "เปอร์",
    birthDate: "18/02/2007",
    phone: "095-332-1213",
    email: "Patipat@example.com",
    address: "123 อาคารซันทาวเวอร์ส บี กรุงเทพมหานคร",
    emergencyContact: "-",
    position: "เจ้าหน้าที่บริการลูกค้า",
    department: "ฝ่ายบริการลูกค้า",
    employmentType: "ประจำ",
    status: "inactive",
    startDate: "01/09/2565",
    resignedDate: "22 ตุลาคม 2568",
    skills: ["Customer Service", "CRM"],
    salary: 32000,
    bankName: "ธนาคารกรุงไทย",
    bankAccount: "644-3-81032-2",
    tenure: "ทำงานมา 2 ปี 2 เดือน",
    avatarUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: true,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "HR-001-old-4-F1",
          "name": "นาย วิโรจน์ สร้างตั้น",
          "gender": "male",
          "birthDate": "18/02/2522",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "HR-001-old-4-M1",
          "name": "นาง นงนุช สร้างตั้น",
          "gender": "female",
          "birthDate": "18/02/2524",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [],
      "children": []
    },
  },
  {
    id: "old-5",
    empCode: "HR-001",
    name: "นาย ปฏิพัทธ์ สร้างตั้น",
    nickname: "เปอร์",
    birthDate: "18/02/2007",
    phone: "095-332-1213",
    email: "Patipat@example.com",
    address: "123 อาคารซันทาวเวอร์ส บี กรุงเทพมหานคร",
    emergencyContact: "-",
    position: "เจ้าหน้าที่บริการลูกค้า",
    department: "ฝ่ายบริการลูกค้า",
    employmentType: "ประจำ",
    status: "inactive",
    startDate: "01/09/2565",
    resignedDate: "22 ตุลาคม 2568",
    skills: ["Customer Service", "CRM"],
    salary: 32000,
    bankName: "ธนาคารกรุงศรีอยุธยา",
    bankAccount: "681-0-85161-5",
    tenure: "ทำงานมา 2 ปี 2 เดือน",
    avatarUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: false,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "HR-001-old-5-F1",
          "name": "นาย ชัยวัฒน์ สร้างตั้น",
          "gender": "male",
          "birthDate": "18/02/2522",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "HR-001-old-5-M1",
          "name": "นาง สายใจ สร้างตั้น",
          "gender": "female",
          "birthDate": "18/02/2524",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "HR-001-old-5-P1",
          "name": "นาง มาลี สร้างตั้น",
          "gender": "female",
          "birthDate": "18/02/2552",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": []
    },
  },
  {
    id: "old-6",
    empCode: "HR-001",
    name: "นาย ปฏิพัทธ์ สร้างตั้น",
    nickname: "เปอร์",
    birthDate: "18/02/2007",
    phone: "095-332-1213",
    email: "Patipat@example.com",
    address: "123 อาคารซันทาวเวอร์ส บี กรุงเทพมหานคร",
    emergencyContact: "-",
    position: "เจ้าหน้าที่บริการลูกค้า",
    department: "ฝ่ายบริการลูกค้า",
    employmentType: "ประจำ",
    status: "inactive",
    startDate: "01/09/2565",
    resignedDate: "22 ตุลาคม 2568",
    skills: ["Customer Service", "CRM"],
    salary: 32000,
    bankName: "ธนาคารออมสิน",
    bankAccount: "718-7-89290-8",
    tenure: "ทำงานมา 2 ปี 2 เดือน",
    avatarUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: false,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "HR-001-old-6-F1",
          "name": "นาย สมพงษ์ สร้างตั้น",
          "gender": "male",
          "birthDate": "18/02/2522",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "HR-001-old-6-M1",
          "name": "นาง สมใจ สร้างตั้น",
          "gender": "female",
          "birthDate": "18/02/2524",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "HR-001-old-6-P1",
          "name": "นาง จินตนา สร้างตั้น",
          "gender": "female",
          "birthDate": "18/02/2552",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": [
        {
          "id": "HR-001-old-6-C1",
          "name": "ด.ช. นะโม สร้างตั้น",
          "gender": "male",
          "birthDate": "18/02/2577",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ]
    },
  },
  {
    id: "old-7",
    empCode: "HR-001",
    name: "นาย ปฏิพัทธ์ สร้างตั้น",
    nickname: "เปอร์",
    birthDate: "18/02/2007",
    phone: "095-332-1213",
    email: "Patipat@example.com",
    address: "123 อาคารซันทาวเวอร์ส บี กรุงเทพมหานคร",
    emergencyContact: "-",
    position: "เจ้าหน้าที่บริการลูกค้า",
    department: "ฝ่ายบริการลูกค้า",
    employmentType: "ประจำ",
    status: "inactive",
    startDate: "01/09/2565",
    resignedDate: "22 ตุลาคม 2568",
    skills: ["Customer Service", "CRM"],
    salary: 32000,
    bankName: "ธนาคารทหารไทยธนชาต",
    bankAccount: "755-4-93419-1",
    tenure: "ทำงานมา 2 ปี 2 เดือน",
    avatarUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: true,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "HR-001-old-7-F1",
          "name": "นาย วิชัย สร้างตั้น",
          "gender": "male",
          "birthDate": "18/02/2522",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "HR-001-old-7-M1",
          "name": "นาง สุภาพร สร้างตั้น",
          "gender": "female",
          "birthDate": "18/02/2524",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [],
      "children": []
    },
  },
  {
    id: "old-8",
    empCode: "HR-001",
    name: "นาย ปฏิพัทธ์ สร้างตั้น",
    nickname: "เปอร์",
    birthDate: "18/02/2007",
    phone: "095-332-1213",
    email: "Patipat@example.com",
    address: "123 อาคารซันทาวเวอร์ส บี กรุงเทพมหานคร",
    emergencyContact: "-",
    position: "เจ้าหน้าที่บริการลูกค้า",
    department: "ฝ่ายบริการลูกค้า",
    employmentType: "ประจำ",
    status: "inactive",
    startDate: "01/09/2565",
    resignedDate: "22 ตุลาคม 2568",
    skills: ["Customer Service", "CRM"],
    salary: 32000,
    bankName: "ธนาคารกสิกรไทย",
    bankAccount: "792-1-97548-4",
    tenure: "ทำงานมา 2 ปี 2 เดือน",
    avatarUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: false,
    gender: "lgbtq+",
    empFamily: {
      "father": [
        {
          "id": "HR-001-old-8-F1",
          "name": "นาย ประเสริฐ สร้างตั้น",
          "gender": "male",
          "birthDate": "18/02/2522",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "HR-001-old-8-M1",
          "name": "นาง นฤมล สร้างตั้น",
          "gender": "female",
          "birthDate": "18/02/2524",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "HR-001-old-8-P1",
          "name": "ปราณี สร้างตั้น",
          "gender": "lgbtq+",
          "birthDate": "18/02/2548",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": []
    },
  },
  {
    id: "old-9",
    empCode: "HR-001",
    name: "นาย ปฏิพัทธ์ สร้างตั้น",
    nickname: "เปอร์",
    birthDate: "18/02/2007",
    phone: "095-332-1213",
    email: "Patipat@example.com",
    address: "123 อาคารซันทาวเวอร์ส บี กรุงเทพมหานคร",
    emergencyContact: "-",
    position: "เจ้าหน้าที่บริการลูกค้า",
    department: "ฝ่ายบริการลูกค้า",
    employmentType: "ประจำ",
    status: "inactive",
    startDate: "01/09/2565",
    resignedDate: "22 ตุลาคม 2568",
    skills: ["Customer Service", "CRM"],
    salary: 32000,
    bankName: "ธนาคารไทยพาณิชย์",
    bankAccount: "829-8-11678-7",
    tenure: "ทำงานมา 2 ปี 2 เดือน",
    avatarUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80",
    projects: [],
    isSingle: false,
    gender: "male",
    empFamily: {
      "father": [
        {
          "id": "HR-001-old-9-F1",
          "name": "นาย สุรชัย สร้างตั้น",
          "gender": "male",
          "birthDate": "18/02/2522",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "mother": [
        {
          "id": "HR-001-old-9-M1",
          "name": "นาง วรรณา สร้างตั้น",
          "gender": "female",
          "birthDate": "18/02/2524",
          "isBiological": true,
          "isLegallyAdopted": false,
          "specialStatus": "normal"
        }
      ],
      "partner": [
        {
          "id": "HR-001-old-9-P1",
          "name": "นาง สมศรี สร้างตั้น",
          "gender": "female",
          "birthDate": "18/02/2552",
          "isLegallyMarried": true,
          "specialStatus": "normal"
        }
      ],
      "children": []
    },
  },
];

export interface TeamMemberWithStatus {
  id: string;
  name: string;
  src?: string;
  alt: string;
  fallback: string;
  status: "online" | "offline" | "busy" | "away" | "none";
}

// สร้าง teamMembersWithStatus จากข้อมูลพนักงานที่มีอยู่แล้วในระบบ
export const teamMembersWithStatus: TeamMemberWithStatus[] = mockEmployeesData.map((emp) => {
  let mappedStatus: "online" | "offline" | "busy" | "away" = "online";
  if (emp.status === "active") mappedStatus = "online";
  else if (emp.status === "probation") mappedStatus = "away";
  else if (emp.status === "inactive") mappedStatus = "offline";

  return {
    id: emp.id,
    name: emp.name,
    src: emp.avatarUrl,
    alt: emp.name,
    fallback: emp.nickname && emp.nickname !== "-" ? emp.nickname : emp.name.slice(0, 2),
    status: mappedStatus,
  };
});
