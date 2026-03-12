"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Modal } from "@/components/ui";
import { useAssignSection } from "./hooks";
import { useActiveAcademicYear, useClasses, useSections } from "../attendance/hooks";
import { useSubjects } from "../subjects/hooks";
import { useTeachers } from "./hooks";
import { assignSectionSchema, type AssignSectionFormValues } from "./schemas";
import { selectClass } from "@/lib/form-styles";
import type { Teacher } from "@/types/teachers";

interface AssignSectionModalProps {
  open: boolean;
  onClose: () => void;
  preselectedTeacher?: Teacher | null;
}

export function AssignSectionModal({
  open,
  onClose,
  preselectedTeacher,
}: AssignSectionModalProps) {
  const mutation = useAssignSection();
  const { data: activeYear } = useActiveAcademicYear();
  const academicYearId = activeYear?.id;
  const { data: teachersData } = useTeachers({ limit: 200 });
  const teachers = teachersData?.data ?? [];
  const { data: subjectsData } = useSubjects({ limit: 200 });
  const subjects = subjectsData?.data ?? [];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<AssignSectionFormValues & { classId?: string }>({
    resolver: zodResolver(assignSectionSchema),
    defaultValues: {
      teacherId: preselectedTeacher?.id ?? "",
      sectionId: "",
      subjectId: "",
      classId: "",
    },
  });

  const classId = watch("classId");
  const { data: classesData } = useClasses(academicYearId);
  const classes = classesData?.data ?? [];
  const { data: sectionsData } = useSections(classId || undefined);
  const sections = sectionsData?.data ?? [];

  useEffect(() => {
    if (preselectedTeacher) setValue("teacherId", preselectedTeacher.id);
  }, [preselectedTeacher, setValue]);

  useEffect(() => {
    if (!open) reset();
  }, [open, reset]);

  async function onSubmit(values: AssignSectionFormValues & { classId?: string }) {
    try {
      await mutation.mutateAsync({
        teacherId: values.teacherId,
        sectionId: values.sectionId,
        subjectId: values.subjectId,
      });
      onClose();
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : null;
      alert(typeof message === "string" ? message : "Failed to assign section.");
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Assign section to teacher">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Teacher <span className="text-danger">*</span>
          </label>
          <select
            {...register("teacherId")}
            className={selectClass}
            disabled={!!preselectedTeacher}
          >
            <option value="">Select teacher</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.user?.firstName} {t.user?.lastName} ({t.user?.email}) {t.employeeId ? `— ${t.employeeId}` : ""}
              </option>
            ))}
          </select>
          {errors.teacherId && (
            <p className="mt-1 text-sm text-danger">{errors.teacherId.message}</p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Class
          </label>
          <select
            {...register("classId", { onChange: (e) => setValue("sectionId", "") })}
            className={selectClass}
          >
            <option value="">Select class</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Section <span className="text-danger">*</span>
          </label>
          <select
            {...register("sectionId")}
            className={selectClass}
            disabled={!classId}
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
          <label className="mb-1 block text-sm font-medium text-foreground">
            Subject <span className="text-danger">*</span>
          </label>
          <select {...register("subjectId")} className={selectClass}>
            <option value="">Select subject</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} {s.code ? `(${s.code})` : ""}
              </option>
            ))}
          </select>
          {errors.subjectId && (
            <p className="mt-1 text-sm text-danger">{errors.subjectId.message}</p>
          )}
        </div>
        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={mutation.isPending}>
            Assign
          </Button>
        </div>
      </form>
    </Modal>
  );
}
