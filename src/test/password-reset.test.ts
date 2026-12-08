import { describe, expect, it } from "vitest";
import { forgotPasswordSchema, resetPasswordSchema } from "@/lib/auth-schemas";

describe("password recovery validation", () => {
  it("accepts a valid registered email address", () => {
    expect(forgotPasswordSchema.safeParse({ email: "student@example.edu" }).success).toBe(true);
  });

  it("rejects an invalid email address", () => {
    expect(forgotPasswordSchema.safeParse({ email: "not-an-email" }).success).toBe(false);
  });

  it("accepts matching passwords that meet the existing password requirements", () => {
    expect(
      resetPasswordSchema.safeParse({
        password: "ProjectConnect42",
        confirmPassword: "ProjectConnect42",
      }).success,
    ).toBe(true);
  });

  it("rejects passwords that do not match", () => {
    const result = resetPasswordSchema.safeParse({
      password: "ProjectConnect42",
      confirmPassword: "ProjectConnect43",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === "confirmPassword")).toBe(true);
    }
  });

  it("rejects passwords shorter than eight characters", () => {
    expect(
      resetPasswordSchema.safeParse({ password: "Abc1234", confirmPassword: "Abc1234" }).success,
    ).toBe(false);
  });

  it("requires uppercase, lowercase, and number characters", () => {
    for (const password of ["projectconnect42", "PROJECTCONNECT42", "ProjectConnect"]) {
      expect(resetPasswordSchema.safeParse({ password, confirmPassword: password }).success).toBe(false);
    }
  });
});