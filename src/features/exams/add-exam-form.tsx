"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Input } from "@/components/ui";
import { useCreateExam } from "./hooks";
import { useActiveAcademicYear } from "../attendance/hooks";
import { createExamSchema, type CreateExamFormValues } from "./schemas";
import { selectClass } from "@/lib/form-styles";

interface AddExamFormProps {
  onSuccess: () => void;
  onError?: (message: string) => void;
}

export function AddExamForm({ onSuccess, onError }: AddExamFormProps) {
  const mutation = useCreateExam();
  const { data: activeYear } = useActiveAcademicYear();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateExamFormValues>({
    resolver: zodResolver(createExamSchema),
    defaultValues: {
      name: "",
      academicYearId: activeYear?.id ?? "",
      startDate: "",
      endDate: "",
    },
  });

  async function onSubmit(values: CreateExamFormValues) {
    try {
      await mutation.mutateAsync({
        name: values.name.trim(),
        academicYearId: values.academicYearId,
        startDate: values.startDate,
        endDate: values.endDate,
      });
      reset();
      onSuccess();
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : null;
      onError?.(typeof message === "string" ? message : "Failed to create exam.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-foreground">
            Name <span className="text-danger">*</span>
          </label>
          <Input {...register("name")} placeholder="e.g. Mid-term Exam" />
          {errors.name && (
            <p className="mt-1 text-sm text-danger">{errors.name.message}</p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Academic year <span className="text-danger">*</span>
          </label>
          <select
            {...register("academicYearId")}
            className={selectClass}
            disabled={!activeYear}
          >
            <option value="">{activeYear ? "Select" : "Loading…"}</option>
            {activeYear && (
              <option value={activeYear.id}>{activeYear.name}</option>
            )}
          </select>
          {errors.academicYearId && (
            <p className="mt-1 text-sm text-danger">
              {errors.academicYearId.message}
            </p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Start date <span className="text-danger">*</span>
          </label>
          <Input type="date" {...register("startDate")} />
          {errors.startDate && (
            <p className="mt-1 text-sm text-danger">
              {errors.startDate.message}
            </p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            End date <span className="text-danger">*</span>
          </label>
          <Input type="date" {...register("endDate")} />
          {errors.endDate && (
            <p className="mt-1 text-sm text-danger">{errors.endDate.message}</p>
          )}
        </div>
      </div>
      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="submit" isLoading={mutation.isPending}>
          Create exam
        </Button>
      </div>
    </form>
  );
}
