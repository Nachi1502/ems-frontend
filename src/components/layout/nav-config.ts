import type { UserRole } from "@/types";

export interface NavItem {
  href: string;
  label: string;
  /** When set, only these roles see the link (role-based visibility). */
  roles?: UserRole[];
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/students", label: "Students" },
  { href: "/teachers", label: "Teachers" },
  { href: "/subjects", label: "Subjects" },
  { href: "/exams", label: "Exams" },
  { href: "/timetable", label: "Timetable" },
  { href: "/attendance", label: "Attendance" },
  { href: "/announcements", label: "Announcements" },
  { href: "/calendar", label: "Calendar" },
  { href: "/fees", label: "Fees" },
  { href: "/reports", label: "Reports" },
  { href: "/settings", label: "Settings" },
];

const PATH_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/students": "Students",
  "/teachers": "Teachers",
  "/subjects": "Subjects",
  "/exams": "Exams",
  "/timetable": "Timetable",
  "/attendance": "Attendance",
  "/announcements": "Announcements",
  "/calendar": "Calendar",
  "/fees": "Fees",
  "/reports": "Reports",
  "/settings": "Settings",
};

export function getPageTitle(pathname: string): string {
  const base = pathname.split("/").filter(Boolean)[0];
  const key = base ? `/${base}` : "/dashboard";
  return PATH_TITLES[key] ?? "Dashboard";
}
