"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Building2, Mail, Phone, Plus, Trash2, UserRound, Users } from "lucide-react";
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
import type { Doctor, DoctorStats, Patient } from "@/lib/types";
import { ConditionBadge, PatientContact, PatientIdentity } from "@/features/patients/patient-cells";
import { PatientForm } from "@/features/patients/patient-form";
import { useAddDoctorPatient, useDoctor, useDoctorPatients, useDoctorStats, useRemoveDoctorPatient } from "./api";

const FILTER_KEYS = ["search"] as const;

function ContactLink({ href, icon: Icon, children }: { href: string; icon: typeof Mail; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="inline-flex min-w-0 items-center gap-2 rounded-lg bg-surface px-3 py-2 text-sm font-medium text-slate-700 shadow-xs ring-1 ring-slate-200 transition-colors ring-inset hover:bg-slate-50 hover:text-slate-900"
    >
      <Icon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
      <span className="truncate">{children}</span>
    </a>
  );
}

function Stat({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="min-w-0 px-5 py-4">
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="mt-1 truncate text-lg font-semibold tracking-tight text-slate-900">{children}</dd>
      {hint && <p className="truncate text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

/** Doctor identity, contact actions and a strip of caseload insights. */
function ProfileHeader({ doctor, stats }: { doctor?: Doctor; stats?: DoctorStats }) {
  if (!doctor) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-16 w-16 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <Skeleton className="mt-6 h-16" />
      </Card>
    );
  }

  const top = stats?.topConditions[0];
  const statValue = (v: React.ReactNode) => (stats ? v : <Skeleton className="mt-1.5 h-5 w-14" />);

  return (
    <Card className="overflow-hidden">
      <div className="relative flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-brand-50/70 to-transparent dark:from-brand-500/10" />
        <div className="relative flex min-w-0 items-center gap-4">
          <Avatar name={doctor.name} size="xl" />
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold tracking-tight text-slate-900">{doctor.name}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-slate-500">
              <Badge tone="brand">{doctor.specialization}</Badge>
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-slate-400" aria-hidden />
                {doctor.hospital}
              </span>
            </div>
          </div>
        </div>
        <div className="relative flex min-w-0 flex-col gap-2 sm:flex-row md:shrink-0">
          <ContactLink href={`mailto:${doctor.email}`} icon={Mail}>
            {doctor.email}
          </ContactLink>
          <ContactLink href={`tel:${doctor.phone}`} icon={Phone}>
            {doctor.phone}
          </ContactLink>
        </div>
      </div>

      <dl className="grid grid-cols-2 divide-slate-100 border-t border-slate-100 bg-slate-50/60 sm:grid-cols-3 lg:grid-cols-5 lg:divide-x">
        <Stat label="Patients">{statValue(stats?.totalPatients ?? doctor.patientCount)}</Stat>
        <Stat label={`New in ${stats?.recentDays ?? 30} days`}>{statValue(stats?.newPatients)}</Stat>
        <Stat label="Top condition" hint={top ? `${top.count} ${top.count === 1 ? "patient" : "patients"}` : undefined}>
          {statValue(top?.condition ?? "—")}
        </Stat>
        <Stat label="Average age">{statValue(stats?.averageAge != null ? `${stats.averageAge} yrs` : "—")}</Stat>
        <Stat label="On staff since">{formatDate(doctor.createdAt)}</Stat>
      </dl>
    </Card>
  );
}

export function DoctorDetailView({ id }: { id: string }) {
  const { data: doctor, isPending, error } = useDoctor(id);
  const { values, page, update } = useUrlFilters(FILTER_KEYS);
  const params = useMemo(() => ({ search: values.search, page }), [values.search, page]);
  const patients = useDoctorPatients(id, params);
  const { data: stats } = useDoctorStats(id);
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

      <div className="space-y-6">
        <ProfileHeader doctor={isPending ? undefined : doctor} stats={stats} />

        <Card>
          <CardHeader
            title="Patients"
            description={doctor ? `Patients under the care of ${doctor.name}` : undefined}
            action={
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                <SearchInput
                  value={values.search}
                  onChange={(search) => update({ search })}
                  placeholder="Search this doctor’s patients…"
                  className="sm:w-72"
                />
                <Button onClick={() => setAdding(true)} disabled={!doctor} className="shrink-0">
                  <Plus className="h-4 w-4" /> Add patient
                </Button>
              </div>
            }
          />
          <div className="h-4" />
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
