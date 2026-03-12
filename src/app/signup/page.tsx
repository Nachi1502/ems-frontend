import { Suspense } from "react";
import Link from "next/link";
import { SignupForm } from "@/features/auth/signup-form";

function SignupFormFallback() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-10 rounded-xl bg-input" />
      <div className="h-10 rounded-xl bg-input" />
    </div>
  );
}

export default function SignupPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-foreground">Create account</h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Enter your school code, then your details.
          </p>
        </div>
        <Suspense fallback={<SignupFormFallback />}>
          <SignupForm />
        </Suspense>
        <p className="text-center text-xs text-foreground-muted">
          Don&apos;t have a school code? Contact your school administrator to get access.
        </p>
      </div>
    </div>
  );
}
