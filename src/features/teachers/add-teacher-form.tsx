"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Input } from "@/components/ui";
import { useCreateTeacher } from "./hooks";
import { createTeacherSchema, type CreateTeacherFormValues } from "./schemas";
import { selectClass } from "@/lib/form-styles";

interface AddTeacherFormProps {
  onSuccess: () => void;
  onError?: (message: string) => void;
}

export function AddTeacherForm({ onSuccess, onError }: AddTeacherFormProps) {
  const mutation = useCreateTeacher();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTeacherFormValues>({
    resolver: zodResolver(createTeacherSchema),
    defaultValues: {
      userId: "",
      employeeId: "",
      phone: "",
    },
  });

  async function onSubmit(values: CreateTeacherFormValues) {
    try {
      await mutation.mutateAsync({
        userId: values.userId.trim(),
        employeeId: values.employeeId?.trim() || undefined,
        phone: values.phone?.trim() || undefined,
      });
      reset();
      onSuccess();
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : null;
      const fallback = "Failed to add teacher. Please try again.";
      onError?.(typeof message === "string" ? message : fallback);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="userId"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            User ID <span className="text-danger">*</span>
          </label>
          <Input
            id="userId"
            {...register("userId")}
            placeholder="UUID of existing user (e.g. from registration)"
          />
          {errors.userId && (
            <p className="mt-1 text-sm text-danger">{errors.userId.message}</p>
          )}
        </div>
        <div>
          <label htmlFor="employeeId" className="mb-1 block text-sm font-medium text-foreground">
            Employee ID
          </label>
          <Input id="employeeId" {...register("employeeId")} placeholder="EMP-001" />
          {errors.employeeId && (
            <p className="mt-1 text-sm text-danger">{errors.employeeId.message}</p>
          )}
        </div>
        <div>
          <label htmlFor="phone" className="mb-1 block text-sm font-medium text-foreground">
            Phone
          </label>
          <Input id="phone" {...register("phone")} placeholder="+1 234 567 8900" />
          {errors.phone && (
            <p className="mt-1 text-sm text-danger">{errors.phone.message}</p>
          )}
        </div>
      </div>
      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="submit" isLoading={mutation.isPending}>
          Add teacher
        </Button>
      </div>
    </form>
  );
}
