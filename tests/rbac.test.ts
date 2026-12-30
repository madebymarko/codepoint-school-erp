import { expect, test } from "vitest";
import { ALL_PERMISSIONS, ROLE_DEFINITIONS, can, expandPermissions, visibleModules, type SessionUser } from "@/lib/rbac";

const as = (...roles: string[]): SessionUser => ({
  id: "1", email: "a@school.demo", name: "A", roles, permissions: expandPermissions(roles),
});

test("the administrator has every permission", () => {
  expect(new Set(expandPermissions(["System Administrator"]))).toEqual(new Set(ALL_PERMISSIONS));
});

test("a cashier can take payments but not approve them", () => {
  expect(can(as("Cashier"), "finance.create_receipt")).toBe(true);
  expect(can(as("Cashier"), "finance.approve_payment")).toBe(false);
});

test("the auditor holds no permission that changes data", () => {
  const readOnly = (p: string) => /\.view_/.test(p);
  expect(expandPermissions(["Auditor"]).every(readOnly)).toBe(true);
});

test("permissions from several roles are combined; unknown roles add nothing", () => {
  expect(can(as("Cashier", "Librarian"), "library.issue_loan")).toBe(true);
  expect(expandPermissions(["Nobody"])).toEqual([]);
  expect(visibleModules(null)).toEqual([]);
});

test("every role can reach at least the dashboard", () => {
  for (const role of Object.keys(ROLE_DEFINITIONS)) {
    expect(visibleModules(as(role)), role).toContain("dashboard");
  }
});
