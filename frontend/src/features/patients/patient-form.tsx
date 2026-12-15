"use client";

import { useState, type FormEvent } from "react";
import { Field, Input, Select } from "@/components/ui/field";
import { FormActions } from "@/components/ui/form-actions";
import type { FieldErrors } from "@/lib/api";
import type { Patient, PatientInput } from "@/lib/types";
import { useDoctorOptions } from "@/features/doctors/api";
import { usePatientMeta } from "./api";

interface PatientFormProps {
  initial?: Patient;
  /** Show the doctor picker (used when editing from the patients page). */
  withDoctor?: boolean;
  errors: FieldErrors;
  submitting: boolean;
  submitLabel: string;
  onSubmit: (input: PatientInput) => void;
  onCancel: () => void;
}

export function PatientForm({ initial, withDoctor, errors, submitting, submitLabel, onSubmit, onCancel }: PatientFormProps) {
  const { data: meta } = usePatientMeta();
  const { data: doctors } = useDoctorOptions();
  const currentDoctor = initial && typeof initial.doctor === "object" ? initial.doctor : undefined;
  const [doctorId, setDoctorId] = useState(currentDoctor?._id ?? "");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as unknown as PatientInput;
    onSubmit({ ...data, age: Number(data.age) });
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Full name" required error={errors.name} className="sm:col-span-2">
        {(p) => <Input {...p} name="name" defaultValue={initial?.name} placeholder="John Doe" required minLength={2} maxLength={100} data-autofocus />}
      </Field>
      <Field label="Age" required error={errors.age}>
        {(p) => <Input {...p} name="age" type="number" min={0} max={130} step={1} defaultValue={initial?.age} placeholder="42" required />}
      </Field>
      <Field label="Gender" required error={errors.gender}>
        {(p) => (
          <Select {...p} name="gender" defaultValue={initial?.gender ?? ""} required>
            <option value="" disabled>
              Select…
            </option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </Select>
        )}
      </Field>
      <Field label="Condition" required error={errors.condition} className="sm:col-span-2">
        {(p) => (
          <Input {...p} name="condition" list="conditions" defaultValue={initial?.condition} placeholder="e.g. Hypertension" required minLength={2} maxLength={80} />
        )}
      </Field>
      <Field label="Phone" required error={errors.phone}>
        {(p) => <Input {...p} name="phone" type="tel" defaultValue={initial?.phone} placeholder="+1 555-123-4567" required pattern="\+?[\d\s()\-]{7,20}" />}
      </Field>
      <Field label="Email" error={errors.email} hint="Optional">
        {(p) => <Input {...p} name="email" type="email" defaultValue={initial?.email} placeholder="john@mail.com" />}
      </Field>
      {withDoctor && (
        <Field label="Assigned doctor" required error={errors.doctor} className="sm:col-span-2">
          {(p) => (
            <Select {...p} name="doctor" value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
              {!doctors && currentDoctor && <option value={currentDoctor._id}>{currentDoctor.name}</option>}
              {doctors?.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} — {d.specialization}
                </option>
              ))}
            </Select>
          )}
        </Field>
      )}
      <datalist id="conditions">
        {meta?.conditions.map((c) => <option key={c} value={c} />)}
      </datalist>
      <div className="sm:col-span-2">
        <FormActions onCancel={onCancel} submitLabel={submitLabel} loading={submitting} />
      </div>
    </form>
  );
}
