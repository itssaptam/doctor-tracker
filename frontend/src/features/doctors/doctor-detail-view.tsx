"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Building2, CalendarDays, Mail, Phone, Plus, Trash2, UserRound, Users } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable, type Column } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { SearchInput } from "@/components/ui/search-input";
import { Skeleton } from "@/components/ui/skeleton";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Patient } from "@/lib/types";
import { ConditionBadge, PatientContact, PatientIdentity } from "@/features/patients/patient-cells";
import { PatientForm } from "@/features/patients/patient-form";
import { useAddDoctorPatient, useDoctor, useDoctorPatients, useRemoveDoctorPatient } from "./api";

const FILTER_KEYS = ["search"] as const;

function ProfileItem({ icon: Icon, label, children }: { icon: typeof Mail; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-slate-500">{label}</dt>
        <dd className="truncate text-sm font-medium text-slate-900">{children}</dd>
      </div>
    </div>
  );
}

export function DoctorDetailView({ id }: { id: string }) {
  const { data: doctor, isPending, error } = useDoctor(id);
  const { values, page, update } = useUrlFilters(FILTER_KEYS);
  const params = useMemo(() => ({ search: values.search, page }), [values.search, page]);
  const patients = useDoctorPatients(id, params);
  const add = useAddDoctorPatient(id);
  const remove = useRemoveDoctorPatient(id);

  const [adding, setAdding] = useState(false);
  const [toDelete, setToDelete] = useState<Patient | null>(null);

  const closeAdd = () => {
    add.reset();
    setAdding(false);
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    remove.mutate(toDelete._id, {
      onSuccess: () => {
        toast.success(`${toDelete.name} removed`);
        setToDelete(null);
        // Step back if we just emptied the last page.
        if (patients.data?.data.length === 1 && page > 1) update({ page: page - 1 });
      },
    });
  };

  const columns: Column<Patient>[] = [
    { header: "Patient", cell: (p) => <PatientIdentity patient={p} /> },
    { header: "Condition", cell: (p) => <ConditionBadge condition={p.condition} /> },
    { header: "Contact", cell: (p) => <PatientContact patient={p} /> },
    { header: "Registered", cell: (p) => <span className="whitespace-nowrap text-slate-500">{formatDate(p.createdAt)}</span> },
    {
      header: "Actions",
      className: "w-16 text-right",
      cell: (p) => (
        <Button variant="ghost" size="icon" onClick={() => setToDelete(p)} aria-label={`Remove ${p.name}`} className="hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400">
          <Trash2 className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  if (error) {
    const notFound = error instanceof ApiError && (error.status === 404 || error.status === 400);
    return (
      <Card>
        <EmptyState
          icon={UserRound}
          title={notFound ? "Doctor not found" : "Couldn’t load doctor"}
          description={notFound ? "This doctor may have been removed." : error.message}
          action={
            <Link href="/doctors" className={buttonClass({ variant: "secondary" })}>
              Back to doctors
            </Link>
          }
        />
      </Card>
    );
  }

  return (
    <>
      <Link href="/doctors" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> All doctors
      </Link>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="h-fit p-6">
          {isPending || !doctor ? (
            <div className="space-y-4">
              <Skeleton className="h-14 w-14 rounded-full" />
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-24" />
            </div>
          ) : (
            <>
              <div className="flex items-center gap-4">
                <Avatar name={doctor.name} size="lg" />
                <div className="min-w-0">
                  <h1 className="truncate text-xl font-semibold tracking-tight text-slate-900">{doctor.name}</h1>
                  <Badge tone="brand" className="mt-1">
                    {doctor.specialization}
                  </Badge>
                </div>
              </div>
              <dl className="mt-6 space-y-4 border-t border-slate-100 pt-6">
                <ProfileItem icon={Building2} label="Hospital">
                  {doctor.hospital}
                </ProfileItem>
                <ProfileItem icon={Mail} label="Email">
                  <a href={`mailto:${doctor.email}`} className="hover:text-brand-700 dark:hover:text-brand-300">
                    {doctor.email}
                  </a>
                </ProfileItem>
                <ProfileItem icon={Phone} label="Phone">
                  <a href={`tel:${doctor.phone}`} className="hover:text-brand-700 dark:hover:text-brand-300">
                    {doctor.phone}
                  </a>
                </ProfileItem>
                <ProfileItem icon={CalendarDays} label="Added">
                  {formatDate(doctor.createdAt)}
                </ProfileItem>
                <ProfileItem icon={Users} label="Patients">
                  {doctor.patientCount}
                </ProfileItem>
              </dl>
            </>
          )}
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader
            title="Patients"
            description={doctor ? `Patients under the care of ${doctor.name}` : undefined}
            action={
              <Button size="sm" onClick={() => setAdding(true)} disabled={!doctor}>
                <Plus className="h-4 w-4" /> Add patient
              </Button>
            }
          />
          <div className="p-4 sm:px-5">
            <SearchInput value={values.search} onChange={(search) => update({ search })} placeholder="Search this doctor’s patients…" />
          </div>
          <DataTable
            columns={columns}
            rows={patients.data?.data}
            rowKey={(p) => p._id}
            loading={patients.isPending}
            refreshing={patients.isPlaceholderData}
            pagination={patients.data?.pagination}
            onPageChange={(p) => update({ page: p })}
            mobileRow={(p) => (
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-2">
                  <PatientIdentity patient={p} />
                  <div className="flex flex-wrap items-center gap-2 pl-12">
                    <ConditionBadge condition={p.condition} />
                    <span className="text-xs text-slate-400">{formatDate(p.createdAt)}</span>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setToDelete(p)} aria-label={`Remove ${p.name}`}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )}
            empty={{
              icon: Users,
              title: values.search ? "No matching patients" : "No patients yet",
              description: values.search ? "Try a different search term." : "Add the first patient for this doctor.",
              action: !values.search && doctor && (
                <Button onClick={() => setAdding(true)}>
                  <Plus className="h-4 w-4" /> Add patient
                </Button>
              ),
            }}
          />
        </Card>
      </div>

      <Modal open={adding} onClose={closeAdd} title="Add patient" description={doctor ? `Assign a new patient to ${doctor.name}.` : undefined}>
        <PatientForm
          errors={(add.error instanceof ApiError && add.error.details) || {}}
          submitting={add.isPending}
          submitLabel="Add patient"
          onCancel={closeAdd}
          onSubmit={(input) =>
            add.mutate(input, {
              onSuccess: (p) => {
                toast.success(`${p.name} added`);
                closeAdd();
              },
            })
          }
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Remove patient"
        message={`Remove ${toDelete?.name ?? "this patient"} from ${doctor?.name ?? "this doctor"}'s patient list? This permanently deletes the patient record.`}
        confirmLabel="Remove patient"
        loading={remove.isPending}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
