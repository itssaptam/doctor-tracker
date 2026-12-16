"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Pencil, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Input, Select } from "@/components/ui/field";
import { FilterBar, FilterItem } from "@/components/ui/filter-bar";
import { Modal } from "@/components/ui/modal";
import { SearchInput } from "@/components/ui/search-input";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { DoctorRef, Patient } from "@/lib/types";
import { useDoctorOptions } from "@/features/doctors/api";
import { useDeletePatient, usePatientMeta, usePatients, useUpdatePatient } from "./api";
import { ConditionBadge, PatientContact, PatientIdentity } from "./patient-cells";
import { PatientForm } from "./patient-form";

const FILTER_KEYS = ["search", "condition", "gender", "doctor", "from", "to", "sort"] as const;

function DoctorLink({ doctor }: { doctor: Patient["doctor"] }) {
  if (typeof doctor !== "object" || !doctor) return <span className="text-slate-400">—</span>;
  const d = doctor as DoctorRef;
  return (
    <div className="min-w-0">
      <Link href={`/doctors/${d._id}`} className="block truncate font-medium text-slate-700 hover:text-brand-700 dark:hover:text-brand-300">
        {d.name}
      </Link>
      <p className="truncate text-xs text-slate-500">{d.specialization}</p>
    </div>
  );
}

export function PatientsView() {
  const { values, page, update, reset, activeCount } = useUrlFilters(FILTER_KEYS);
  const params = useMemo(() => ({ ...values, page }), [values, page]);
  const { data, isPending, isPlaceholderData } = usePatients(params);
  const { data: meta } = usePatientMeta();
  const { data: doctors } = useDoctorOptions();
  const updateMutation = useUpdatePatient();
  const deleteMutation = useDeletePatient();

  const [editing, setEditing] = useState<Patient | null>(null);
  const [toDelete, setToDelete] = useState<Patient | null>(null);

  const closeEdit = () => {
    updateMutation.reset();
    setEditing(null);
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    deleteMutation.mutate(toDelete._id, {
      onSuccess: () => {
        toast.success(`${toDelete.name} deleted`);
        setToDelete(null);
        if (data?.data.length === 1 && page > 1) update({ page: page - 1 });
      },
    });
  };

  const actions = (p: Patient) => (
    <div className="flex justify-end gap-1">
      <Button variant="ghost" size="icon" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`}>
        <Pencil className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={() => setToDelete(p)} aria-label={`Delete ${p.name}`} className="hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400">
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );

  const columns: Column<Patient>[] = [
    { header: "Patient", cell: (p) => <PatientIdentity patient={p} /> },
    { header: "Condition", cell: (p) => <ConditionBadge condition={p.condition} /> },
    { header: "Doctor", cell: (p) => <DoctorLink doctor={p.doctor} /> },
    { header: "Contact", cell: (p) => <PatientContact patient={p} />, wideOnly: true },
    { header: "Registered", cell: (p) => <span className="whitespace-nowrap text-slate-500">{formatDate(p.createdAt)}</span> },
    { header: "Actions", cell: actions, className: "w-24 text-right" },
  ];

  const filtered = Boolean(values.search || activeCount);

  return (
    <>
      <PageHeader title="Patients" description="All registered patients across every doctor." />

      <Card>
        <FilterBar
          activeCount={activeCount}
          onClear={reset}
          search={
            <SearchInput value={values.search} onChange={(search) => update({ search })} placeholder="Search by name, email, phone or condition…" />
          }
          filters={
            <>
              <FilterItem label="Condition">
                <Select value={values.condition} onChange={(e) => update({ condition: e.target.value })}>
                  <option value="">All conditions</option>
                  {meta?.conditions.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </Select>
              </FilterItem>
              <FilterItem label="Doctor">
                <Select value={values.doctor} onChange={(e) => update({ doctor: e.target.value })}>
                  <option value="">All doctors</option>
                  {doctors?.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name}
                    </option>
                  ))}
                </Select>
              </FilterItem>
              <FilterItem label="Gender" className="lg:w-32">
                <Select value={values.gender} onChange={(e) => update({ gender: e.target.value })}>
                  <option value="">Any</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </Select>
              </FilterItem>
              <FilterItem label="Registered from" className="lg:w-40">
                <Input type="date" value={values.from} max={values.to || undefined} onChange={(e) => update({ from: e.target.value })} />
              </FilterItem>
              <FilterItem label="Registered to" className="lg:w-40">
                <Input type="date" value={values.to} min={values.from || undefined} onChange={(e) => update({ to: e.target.value })} />
              </FilterItem>
              <FilterItem label="Sort by" className="lg:w-36">
                <Select value={values.sort || "newest"} onChange={(e) => update({ sort: e.target.value === "newest" ? "" : e.target.value })}>
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="name">Name (A–Z)</option>
                </Select>
              </FilterItem>
            </>
          }
        />

        <DataTable
          columns={columns}
          rows={data?.data}
          rowKey={(p) => p._id}
          loading={isPending}
          refreshing={isPlaceholderData}
          pagination={data?.pagination}
          onPageChange={(p) => update({ page: p })}
          mobileRow={(p) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <PatientIdentity patient={p} />
                {actions(p)}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pl-12">
                <ConditionBadge condition={p.condition} />
                <span className="text-xs text-slate-500">
                  {typeof p.doctor === "object" ? p.doctor.name : ""} · {formatDate(p.createdAt)}
                </span>
              </div>
            </div>
          )}
          empty={{
            icon: Users,
            title: filtered ? "No patients match your filters" : "No patients yet",
            description: filtered ? "Try a different search or clear the filters." : "Patients are added from a doctor’s page.",
            action: filtered ? (
              <Button variant="secondary" onClick={reset}>
                Clear filters
              </Button>
            ) : undefined,
          }}
        />
      </Card>

      <Modal open={Boolean(editing)} onClose={closeEdit} title="Edit patient" description={editing?.name}>
        {editing && (
          <PatientForm
            key={editing._id}
            initial={editing}
            withDoctor
            errors={(updateMutation.error instanceof ApiError && updateMutation.error.details) || {}}
            submitting={updateMutation.isPending}
            submitLabel="Save changes"
            onCancel={closeEdit}
            onSubmit={(input) =>
              updateMutation.mutate(
                { id: editing._id, ...input },
                {
                  onSuccess: (p) => {
                    toast.success(`${p.name} updated`);
                    closeEdit();
                  },
                },
              )
            }
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete patient"
        message={`Permanently delete ${toDelete?.name ?? "this patient"}? This cannot be undone.`}
        confirmLabel="Delete patient"
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
