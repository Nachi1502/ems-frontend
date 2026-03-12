"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Input } from "@/components/ui";
import { useAuthStore } from "@/lib/authStore";
import { fetchSignupOptions, registerWithPayload } from "./api";
import { getRoleFromAuthResponse } from "@/types/auth";

const codeSchema = z.object({
  code: z.string().min(1, "School code is required"),
});

const registerSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(64, "Password must be at most 64 characters"),
  firstName: z.string().max(50).optional(),
  lastName: z.string().max(50).optional(),
});

type CodeFormValues = z.infer<typeof codeSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

export function SignupForm() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const [step, setStep] = useState<"code" | "form">("code");
  const [options, setOptions] = useState<{
    tenantId: string;
    organizationId: string;
    roleId: string;
    tenantName: string;
  } | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [loadingCode, setLoadingCode] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  const codeForm = useForm<CodeFormValues>({
    resolver: zodResolver(codeSchema),
    defaultValues: { code: "" },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", password: "", firstName: "", lastName: "" },
  });

  async function onCodeSubmit(values: CodeFormValues) {
    setCodeError(null);
    setLoadingCode(true);
    try {
      const opts = await fetchSignupOptions(values.code);
      setOptions(opts);
      setStep("form");
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : null;
      setCodeError(
        typeof message === "string" ? message : "Invalid school code. Please try again."
      );
    } finally {
      setLoadingCode(false);
    }
  }

  async function onRegisterSubmit(values: RegisterFormValues) {
    if (!options) return;
    setFormError(null);
    setLoadingSubmit(true);
    try {
      const res = await registerWithPayload({
        email: values.email.trim(),
        password: values.password,
        firstName: values.firstName?.trim() || undefined,
        lastName: values.lastName?.trim() || undefined,
        profiles: [
          {
            tenantId: options.tenantId,
            organizationId: options.organizationId,
            roleId: options.roleId,
          },
        ],
      });
      const role = getRoleFromAuthResponse(res);
      login(res.accessToken, role);
      router.replace("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : null;
      setFormError(
        typeof message === "string" ? message : "Registration failed. Please try again."
      );
    } finally {
      setLoadingSubmit(false);
    }
  }

  if (step === "form" && options) {
    return (
      <div className="space-y-4">
        <p className="rounded-lg border border-border bg-background/50 px-3 py-2 text-sm text-foreground">
          Signing up for <strong>{options.tenantName}</strong>
        </p>
        <form
          onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="signup-email"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              Email <span className="text-danger">*</span>
            </label>
            <Input
              id="signup-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...registerForm.register("email")}
            />
            {registerForm.formState.errors.email && (
              <p className="mt-1 text-sm text-danger">
                {registerForm.formState.errors.email.message}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="signup-password"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              Password <span className="text-danger">*</span>
            </label>
            <Input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              {...registerForm.register("password")}
            />
            {registerForm.formState.errors.password && (
              <p className="mt-1 text-sm text-danger">
                {registerForm.formState.errors.password.message}
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="signup-firstName"
                className="mb-1 block text-sm font-medium text-foreground"
              >
                First name
              </label>
              <Input
                id="signup-firstName"
                placeholder="John"
                {...registerForm.register("firstName")}
              />
            </div>
            <div>
              <label
                htmlFor="signup-lastName"
                className="mb-1 block text-sm font-medium text-foreground"
              >
                Last name
              </label>
              <Input
                id="signup-lastName"
                placeholder="Doe"
                {...registerForm.register("lastName")}
              />
            </div>
          </div>
          {formError && (
            <p className="text-sm text-danger">{formError}</p>
          )}
          <div className="flex flex-col gap-2">
            <Button
              type="submit"
              className="w-full"
              isLoading={loadingSubmit}
            >
              Create account
            </Button>
            <button
              type="button"
              onClick={() => {
                setStep("code");
                setOptions(null);
                setFormError(null);
              }}
              className="text-sm text-foreground-muted hover:text-foreground"
            >
              Use a different school code
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <form
        onSubmit={codeForm.handleSubmit(onCodeSubmit)}
        className="space-y-4"
      >
        <div>
          <label
            htmlFor="signup-code"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            School code <span className="text-danger">*</span>
          </label>
          <Input
            id="signup-code"
            type="text"
            placeholder="e.g. YOUR-SCHOOL-CODE"
            autoComplete="off"
            {...codeForm.register("code")}
          />
          <p className="mt-1 text-xs text-foreground-muted">
            Get this from your school administrator.
          </p>
          {codeForm.formState.errors.code && (
            <p className="mt-1 text-sm text-danger">
              {codeForm.formState.errors.code.message}
            </p>
          )}
          {codeError && (
            <p className="mt-1 text-sm text-danger">{codeError}</p>
          )}
        </div>
        <Button type="submit" className="w-full" isLoading={loadingCode}>
          Continue
        </Button>
      </form>
      <p className="text-center text-sm text-foreground-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-[var(--primary)] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
