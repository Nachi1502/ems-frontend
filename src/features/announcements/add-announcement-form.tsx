"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Input } from "@/components/ui";
import { useCreateAnnouncement } from "./hooks";
import { useActiveAcademicYear, useClasses, useSections } from "../attendance/hooks";
import { createAnnouncementSchema, type CreateAnnouncementFormValues } from "./schemas";
import { selectClass } from "@/lib/form-styles";

interface AddAnnouncementFormProps {
  onSuccess: () => void;
  onError?: (message: string) => void;
}

export function AddAnnouncementForm({ onSuccess, onError }: AddAnnouncementFormProps) {
  const mutation = useCreateAnnouncement();
  const { data: activeYear } = useActiveAcademicYear();
  const { data: classesData } = useClasses(activeYear?.id);
  const classes = classesData?.data ?? [];
  const [classId, setClassId] = useState("");
  const { data: sectionsData } = useSections(classId || undefined);
  const sections = sectionsData?.data ?? [];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateAnnouncementFormValues>({
    resolver: zodResolver(createAnnouncementSchema),
    defaultValues: {
      title: "",
      message: "",
      audienceType: "SCHOOL",
      classId: "",
      sectionId: "",
    },
  });

  const audienceType = watch("audienceType");

  async function onSubmit(values: CreateAnnouncementFormValues) {
    try {
      await mutation.mutateAsync({
        title: values.title.trim(),
        message: values.message.trim(),
        audienceType: values.audienceType,
        classId: ["CLASS", "SECTION"].includes(values.audienceType)
          ? values.classId || undefined
          : undefined,
        sectionId: values.audienceType === "SECTION" ? values.sectionId || undefined : undefined,
      });
      reset();
      onSuccess();
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : null;
      onError?.(typeof message === "string" ? message : "Failed to create announcement.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-foreground">
          Title <span className="text-danger">*</span>
        </label>
        <Input {...register("title")} placeholder="Announcement title" />
        {errors.title && (
          <p className="mt-1 text-sm text-danger">{errors.title.message}</p>
        )}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-foreground">
          Message <span className="text-danger">*</span>
        </label>
        <textarea
          {...register("message")}
          rows={4}
          className={selectClass}
          placeholder="Message content"
        />
        {errors.message && (
          <p className="mt-1 text-sm text-danger">{errors.message.message}</p>
        )}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-foreground">
          Audience <span className="text-danger">*</span>
        </label>
        <select {...register("audienceType")} className={selectClass}>
          <option value="SCHOOL">School (All)</option>
          <option value="CLASS">Class</option>
          <option value="SECTION">Section</option>
          <option value="STAFF">Staff</option>
        </select>
      </div>
      {audienceType === "CLASS" && (
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Class
          </label>
          <select
            {...register("classId")}
            className={selectClass}
            onChange={(e) => {
              setValue("classId", e.target.value);
              setValue("sectionId", "");
            }}
          >
            <option value="">Select class</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}
      {audienceType === "SECTION" && (
        <>
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">
              Class
            </label>
            <select
              value={classId}
              onChange={(e) => {
                setClassId(e.target.value);
                setValue("sectionId", "");
              }}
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
              Section
            </label>
            <select {...register("sectionId")} className={selectClass} disabled={!classId}>
              <option value="">Select section</option>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </>
      )}
      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="submit" isLoading={mutation.isPending}>
          Create announcement
        </Button>
      </div>
    </form>
  );
}
