"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import BenefitsBudgetPage from "../benefitsit/page";
import { checkLogin } from "@/utils/login";

export default function BudgetRoutePage() {
  const router = useRouter();

  useEffect(() => checkLogin(router, "/budget"), [router]);

  return <BenefitsBudgetPage />;
}
