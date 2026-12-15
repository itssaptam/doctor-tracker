"use client";

import type { FormEvent } from "react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Field, Input } from "@/components/ui/field";
import { FormActions } from "@/components/ui/form-actions";
import { ApiError } from "@/lib/api";
import type { DoctorInput } from "@/lib/types";
import { useCreateDoctor, useDoctorMeta } from "./api";

export function DoctorFormModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const create = useCreateDoctor();
  const { data: meta } = useDoctorMeta();
  const errors = (create.error instanceof ApiError && create.error.details) || {};

  const close = () => {
    create.reset();
    onClose();
  };

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = Object.fromEntries(new FormData(e.currentTarget)) as unknown as DoctorInput;
    create.mutate(input, {
      onSuccess: (doctor) => {
        toast.success(`${doctor.name} added`);
        close();
      },
    });
  }

  return (
    <Modal open={open} onClose={close} title="Add doctor" description="Create a new doctor profile.">
      <form onSubmit={onSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Full name" required error={errors.name} className="sm:col-span-2">
          {(p) => <Input {...p} name="name" placeholder="Dr. Jane Smith" required minLength={2} maxLength={100} data-autofocus />}
        </Field>
        <Field label="Specialization" required error={errors.specialization}>
          {(p) => <Input {...p} name="specialization" list="specializations" placeholder="Cardiology" required minLength={2} maxLength={80} />}
        </Field>
        <Field label="Hospital" required error={errors.hospital}>
          {(p) => <Input {...p} name="hospital" list="hospitals" placeholder="City General Hospital" required minLength={2} maxLength={120} />}
        </Field>
        <Field label="Phone" required error={errors.phone}>
          {(p) => <Input {...p} name="phone" type="tel" placeholder="+1 555-123-4567" required pattern="\+?[\d\s()\-]{7,20}" />}
        </Field>
        <Field label="Email" required error={errors.email}>
          {(p) => <Input {...p} name="email" type="email" placeholder="jane.smith@hospital.com" required />}
        </Field>
        <datalist id="specializations">
          {meta?.specializations.map((s) => <option key={s} value={s} />)}
        </datalist>
        <datalist id="hospitals">
          {meta?.hospitals.map((h) => <option key={h} value={h} />)}
        </datalist>
        <div className="sm:col-span-2">
          <FormActions onCancel={close} submitLabel="Add doctor" loading={create.isPending} />
        </div>
      </form>
    </Modal>
  );
}
