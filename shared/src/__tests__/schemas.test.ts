import { describe, it, expect } from "vitest";
import {
  createUniversitySchema,
  joinUniversitySchema,
  signUpSchema,
} from "../schemas";

describe("shared validation schemas", () => {
  it("validates a valid university onboarding payload with defaults", () => {
    const res = createUniversitySchema.safeParse({
      name: "Northbridge University",
      slug: "northbridge-uni",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.requireJoinApproval).toBe(true);
      expect(res.data.enrollmentMode).toBe("approval_required");
    }
  });

  it("rejects invalid university slugs", () => {
    const res = createUniversitySchema.safeParse({
      name: "Northbridge University",
      slug: "Northbridge University!",
    });
    expect(res.success).toBe(false);
  });

  it("prevents joining directly as university_admin via self-join schema", () => {
    const res = joinUniversitySchema.safeParse({
      universityId: "00000000-0000-0000-0000-000000000001",
      role: "university_admin",
    });
    expect(res.success).toBe(false);
  });

  it("enforces minimum password length on sign up", () => {
    const res = signUpSchema.safeParse({
      email: "student@uni.edu",
      password: "short",
      fullName: "Alex Morgan",
    });
    expect(res.success).toBe(false);
  });
});
