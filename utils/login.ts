import { useRouter } from "next/navigation";
import { Credential, logout } from "@/data/Login";

type Router = ReturnType<typeof useRouter>;

const COMMON_EMPLOYEE_PATHS = new Set([
  "/dashboard",
  "/claim",
  "/historyclaim",
  "/profile",
]);

const ROLE_EXCLUSIVE_PATHS: Record<string, Set<string>> = {
  HR: new Set(["/dashboardhr", "/employees", "/oldemployee", "/benefitshr"]),
  FIN: new Set(["/benefits","/finance", "/transfers", "/requests", "/pay-cycles", "/reports"]),
  MD: new Set([ "/budget", "/benefitsit", "/approvals"]),
  IT: new Set(["/it", "/access", "/logs"]),
};

export const getDefaultPathByRole = (role?: string): string => {
  switch (role?.trim().toUpperCase()) {
    case "HR":
      return "/dashboardhr";
    case "FIN":
      return "/finance";
    case "MD":
      return "/benefits";
    case "IT":
      return "/it";
    case "EMP":
    default:
      return "/dashboard";
  }
};

export const canAccessPath = (
  role: string | undefined,
  pathname: string
): boolean => {
  if (pathname === "/") return true;
  if (COMMON_EMPLOYEE_PATHS.has(pathname)) return true;

  const normalizedRole = role?.trim().toUpperCase() || "EMP";
  const allowed = ROLE_EXCLUSIVE_PATHS[normalizedRole];
  if (allowed && allowed.has(pathname)) {
    return true;
  }

  const isProtectedRolePath = Object.values(ROLE_EXCLUSIVE_PATHS).some((set) =>
    set.has(pathname)
  );
  return !isProtectedRolePath;
};

export const getCredential = (): Credential | null => {
  if (typeof window === "undefined") return null;
  const credentialString = localStorage.getItem("credential");
  if (!credentialString) return null;

  try {
    const parsed: Partial<Credential> = JSON.parse(credentialString);
    if (!parsed.token || !parsed.email || !parsed.empCode || !parsed.role) {
      localStorage.removeItem("credential");
      return null;
    }
    return parsed as Credential;
  } catch {
    localStorage.removeItem("credential");
    return null;
  }
};

export const checkLogin = (router: Router, returnPath: string) => {
  const credential = getCredential();
  if (!credential) {
    router.replace("/login");
    router.refresh();
    return;
  }

  let targetPath =
    returnPath === "/" ? getDefaultPathByRole(credential.role) : returnPath;

  if (!canAccessPath(credential.role, targetPath)) {
    targetPath = getDefaultPathByRole(credential.role);
  }

  if (
    typeof window === "undefined" ||
    window.location.pathname !== targetPath
  ) {
    router.replace(targetPath);
    router.refresh();
  }
};

export const doLogout = (router: Router, returnPath: string = "/login") => {
  const credential = getCredential();
  if (credential) {
    logout(credential.token)
      .then(() => {})
      .catch(() => {})
      .finally(() => {
        localStorage.removeItem("credential");
        localStorage.removeItem("currentUser");
        router.replace(returnPath);
        router.refresh();
      });
  } else {
    localStorage.removeItem("credential");
    localStorage.removeItem("currentUser");
    router.replace(returnPath);
    router.refresh();
  }
};
