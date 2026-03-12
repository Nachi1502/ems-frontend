"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Input } from "@/components/ui";
import { useCreateStudent, useAssignClass } from "./hooks";
import { useActiveAcademicYear, useClasses, useSections } from "../attendance/hooks";
import { addStudentSchema, type AddStudentFormValues } from "./schemas";

interface AddStudentFormProps {
  onSuccess: () => void;
  onError?: (message: string) => void;
}

const selectClass =
  "flex h-10 w-full rounded-xl border border-[var(--input)] bg-surface px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-offset-2 disabled:opacity-50";

export function AddStudentForm({ onSuccess, onError }: AddStudentFormProps) {
  const createMutation = useCreateStudent();
  const assignMutation = useAssignClass();

  const { data: activeYear } = useActiveAcademicYear();
  const academicYearId = activeYear?.id;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<AddStudentFormValues>({
    resolver: zodResolver(addStudentSchema),
    defaultValues: {
      admissionNumber: "",
      firstName: "",
      lastName: "",
      dateOfBirth: "",
      email: "",
      phone: "",
      guardianName: "",
      academicYearId: "",
      classId: "",
      sectionId: "",
    },
  });

  const classId = watch("classId");
  const { data: classesData } = useClasses(academicYearId);
  const classes = classesData?.data ?? [];
  const { data: sectionsData } = useSections(classId || undefined);
  const sections = sectionsData?.data ?? [];

  useEffect(() => {
    if (academicYearId) setValue("academicYearId", academicYearId);
  }, [academicYearId, setValue]);

  useEffect(() => {
    setValue("classId", "");
    setValue("sectionId", "");
  }, [academicYearId, setValue]);

  useEffect(() => {
    setValue("sectionId", "");
  }, [classId, setValue]);

  const isPending = createMutation.isPending || assignMutation.isPending;

  async function onSubmit(values: AddStudentFormValues) {
    try {
      const student = await createMutation.mutateAsync({
        admissionNumber: values.admissionNumber.trim(),
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        dateOfBirth: values.dateOfBirth?.trim() || undefined,
        email: values.email?.trim() || undefined,
        phone: values.phone?.trim() || undefined,
        guardianName: values.guardianName?.trim() || undefined,
      });
      if (values.academicYearId && values.classId && values.sectionId) {
        await assignMutation.mutateAsync({
          studentId: student.id,
          academicYearId: values.academicYearId,
          classId: values.classId,
          sectionId: values.sectionId,
        });
      }
      reset();
      onSuccess();
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : null;
      const fallback = "Failed to add student. Please try again.";
      onError?.(typeof message === "string" ? message : fallback);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="admissionNumber"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Admission number <span className="text-danger">*</span>
          </label>
          <Input
            id="admissionNumber"
            {...register("admissionNumber")}
            placeholder="e.g. ADM-001"
          />
          {errors.admissionNumber && (
            <p className="mt-1 text-sm text-danger">
              {errors.admissionNumber.message}
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="academicYearId"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Academic year <span className="text-danger">*</span>
          </label>
          <select
            id="academicYearId"
            {...register("academicYearId")}
            className={selectClass}
            disabled={!activeYear}
          >
            <option value="">
              {activeYear ? "Select academic year" : "Loading…"}
            </option>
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
          <label
            htmlFor="classId"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Class <span className="text-danger">*</span>
          </label>
          <select
            id="classId"
            {...register("classId")}
            className={selectClass}
            disabled={!academicYearId || classes.length === 0}
          >
            <option value="">Select class</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.classId && (
            <p className="mt-1 text-sm text-danger">{errors.classId.message}</p>
          )}
        </div>
        <div>
          <label
            htmlFor="sectionId"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Section <span className="text-danger">*</span>
          </label>
          <select
            id="sectionId"
            {...register("sectionId")}
            className={selectClass}
            disabled={!classId || sections.length === 0}
          >
            <option value="">Select section</option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          {errors.sectionId && (
            <p className="mt-1 text-sm text-danger">{errors.sectionId.message}</p>
          )}
        </div>
        <div>
          <label
            htmlFor="firstName"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            First name <span className="text-danger">*</span>
          </label>
          <Input id="firstName" {...register("firstName")} placeholder="John" />
          {errors.firstName && (
            <p className="mt-1 text-sm text-danger">
              {errors.firstName.message}
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="lastName"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Last name <span className="text-danger">*</span>
          </label>
          <Input id="lastName" {...register("lastName")} placeholder="Doe" />
          {errors.lastName && (
            <p className="mt-1 text-sm text-danger">
              {errors.lastName.message}
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="dateOfBirth"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Date of birth
          </label>
          <Input
            id="dateOfBirth"
            type="date"
            {...register("dateOfBirth")}
          />
          {errors.dateOfBirth && (
            <p className="mt-1 text-sm text-danger">
              {errors.dateOfBirth.message}
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="email"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Email
          </label>
          <Input
            id="email"
            type="email"
            {...register("email")}
            placeholder="student@example.com"
          />
          {errors.email && (
            <p className="mt-1 text-sm text-danger">{errors.email.message}</p>
          )}
        </div>
        <div>
          <label
            htmlFor="phone"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Phone
          </label>
          <Input id="phone" {...register("phone")} placeholder="+1 234 567 8900" />
          {errors.phone && (
            <p className="mt-1 text-sm text-danger">{errors.phone.message}</p>
          )}
        </div>
        <div className="sm:col-span-2">
          <label
            htmlFor="guardianName"
            className="mb-1 block text-sm font-medium text-foreground"
          >
            Guardian name
          </label>
          <Input
            id="guardianName"
            {...register("guardianName")}
            placeholder="Parent or guardian"
          />
          {errors.guardianName && (
            <p className="mt-1 text-sm text-danger">
              {errors.guardianName.message}
            </p>
          )}
        </div>
      </div>
      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="submit" isLoading={isPending}>
          Add student
        </Button>
      </div>
    </form>
  );
}
