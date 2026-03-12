"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Input } from "@/components/ui";
import { useCreateSubject } from "./hooks";
import { createSubjectSchema, type CreateSubjectFormValues } from "./schemas";

interface AddSubjectFormProps {
  onSuccess: () => void;
  onError?: (message: string) => void;
}

export function AddSubjectForm({ onSuccess, onError }: AddSubjectFormProps) {
  const mutation = useCreateSubject();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateSubjectFormValues>({
    resolver: zodResolver(createSubjectSchema),
    defaultValues: { name: "", code: "" },
  });

  async function onSubmit(values: CreateSubjectFormValues) {
    try {
      await mutation.mutateAsync({
        name: values.name.trim(),
        code: values.code?.trim() || undefined,
      });
      reset();
      onSuccess();
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : null;
      const fallback = "Failed to add subject. Please try again.";
      onError?.(typeof message === "string" ? message : fallback);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-medium text-foreground">
            Name <span className="text-danger">*</span>
          </label>
          <Input
            id="name"
            {...register("name")}
            placeholder="e.g. Mathematics"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-danger">{errors.name.message}</p>
          )}
        </div>
        <div>
          <label htmlFor="code" className="mb-1 block text-sm font-medium text-foreground">
            Code
          </label>
          <Input id="code" {...register("code")} placeholder="e.g. MATH" />
          {errors.code && (
            <p className="mt-1 text-sm text-danger">{errors.code.message}</p>
          )}
        </div>
      </div>
      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="submit" isLoading={mutation.isPending}>
          Add subject
        </Button>
      </div>
    </form>
  );
}
