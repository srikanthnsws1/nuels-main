"use client";

import { getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, createUserWithEmailAndPassword, deleteUser, getAuth, sendPasswordResetEmail, signOut } from "firebase/auth";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { withMemberId, syncLoginId } from "./auth";
import { auth, db, firebaseConfig } from "./firebase";
import { assertAvailable, claimsFor } from "./unique";

/**
 * Company employees: accounts with role "employee", a designation and a list of permissions
 * that decide which parts of the staff dashboard they see. firestore.rules check the same
 * permissions, so hiding a section isn't the only protection.
 */
export const designations = [
  "HR",
  "CA",
  "Cashier",
  "Accountant",
  "Coordinator",
  "Office Staff",
  "Front Office",
  "Sales",
  "Manager",
  "Assistant Manager",
  "Other",
] as const;

export const permissionList = [
  { id: "payments.view", label: "View payments & orders" },
  { id: "payments.approve", label: "Accept or reject payments" },
  { id: "students.view", label: "View students" },
  { id: "learners.manage", label: "Record attendance, interviews & grades" },
  { id: "courses.manage", label: "Add & edit courses" },
  { id: "videos.manage", label: "Manage course videos" },
  { id: "staff.view", label: "View employee directory" },
  { id: "tickets.manage", label: "Handle & assign all tickets" },
  { id: "inbox.office", label: "Read the admin office inbox" },
  { id: "inbox.learners", label: "Message students & tutors" },
  { id: "jobs.manage", label: "Job openings & applications" },
  { id: "interviews.manage", label: "Schedule interviews & see all feedback" },
  { id: "attendance.manage", label: "Daily attendance sheet (everyone)" },
] as const;

export type Permission = (typeof permissionList)[number]["id"];

/** Suggested access for each designation; admins can change it per employee. */
export const defaultPermissions: Record<(typeof designations)[number], Permission[]> = {
  HR: ["staff.view", "students.view", "jobs.manage", "interviews.manage", "attendance.manage"],
  CA: ["payments.view"],
  Cashier: ["payments.view", "payments.approve"],
  Accountant: ["payments.view"],
  Coordinator: ["students.view", "learners.manage", "videos.manage"],
  "Office Staff": ["students.view", "tickets.manage"],
  "Front Office": ["students.view", "payments.view", "tickets.manage", "inbox.office", "inbox.learners"],
  Sales: ["students.view", "payments.view"],
  Manager: [
    "payments.view",
    "payments.approve",
    "students.view",
    "learners.manage",
    "courses.manage",
    "videos.manage",
    "staff.view",
    "tickets.manage",
    "inbox.office",
    "inbox.learners",
    "jobs.manage",
    "interviews.manage",
    "attendance.manage",
  ],
  "Assistant Manager": ["payments.view", "students.view", "learners.manage", "courses.manage", "staff.view"],
  Other: [],
};

export const can = (user: { role: string; permissions: string[] }, p: Permission) => user.role === "admin" || user.permissions.includes(p);

export type EmployeeFields = {
  name: string;
  phone: string;
  designation: string;
  employeeNumber: string;
  joinDate?: string;
  permissions: string[];
  photo?: string;
};

/**
 * A second Firebase app just for creating accounts: creating a user signs that user in, and
 * doing it on this app keeps the admin signed in on the main one.
 */
function creatorAuth() {
  const app = getApps().find((a) => a.name === "staff-creator") ?? initializeApp(firebaseConfig, "staff-creator");
  const creator = getAuth(app);
  if (process.env.NEXT_PUBLIC_USE_EMULATORS === "1" && !creator.emulatorConfig) {
    connectAuthEmulator(creator, "http://127.0.0.1:9099", { disableWarnings: true });
  }
  return creator;
}

/**
 * Admin: creates a login plus its profile and member ID. If the profile can't be saved, the
 * login is deleted again so the email address stays free for another try.
 */
export async function createAccount(email: string, password: string, profile: Record<string, unknown>, prefix: "S" | "T" | "E") {
  const details = { name: profile.name as string | undefined, phone: profile.phone as string | undefined, email };
  // Same rule as self sign-up: one account per phone number, per full name and per email.
  await assertAvailable(details);
  const creator = creatorAuth();
  const { user } = await createUserWithEmailAndPassword(creator, email.trim(), password);
  try {
    const memberId = await withMemberId(user.uid, prefix, { ...profile, email: user.email ?? email.trim(), createdAt: serverTimestamp() }, claimsFor(details));
    await syncLoginId({ uid: user.uid, email: user.email ?? email.trim(), memberId });
    return { uid: user.uid, memberId };
  } catch (err) {
    await deleteUser(user).catch((e) => console.error("Could not roll back the new login", e));
    throw err;
  } finally {
    await signOut(creator).catch(() => {});
  }
}

/** Admin: creates the employee's login and profile. Returns the new account's uid and member ID. */
export function createEmployee(fields: EmployeeFields & { email: string; password: string }) {
  const profile = {
    name: fields.name.trim(),
    phone: fields.phone.trim(),
    role: "employee",
    designation: fields.designation,
    employeeNumber: fields.employeeNumber.trim(),
    ...(fields.joinDate ? { joinDate: fields.joinDate } : {}),
    permissions: fields.permissions,
    ...(fields.photo ? { photo: fields.photo } : {}),
    status: "active",
  };
  return createAccount(fields.email, fields.password, profile, "E");
}

/** Admin: updates an employee's details, access or status. */
export function updateEmployee(uid: string, fields: Partial<EmployeeFields> & { status?: "active" | "inactive" }) {
  return updateDoc(doc(db, "users", uid), { ...fields, updatedAt: serverTimestamp() });
}

/** Emails the employee a link to set a new password. */
export function sendEmployeePasswordReset(email: string) {
  return sendPasswordResetEmail(auth, email);
}
