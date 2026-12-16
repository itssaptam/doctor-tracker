"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, ChevronRight, Plus, Stethoscope } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Input, Select } from "@/components/ui/field";
import { FilterBar, FilterItem } from "@/components/ui/filter-bar";
import { SearchInput } from "@/components/ui/search-input";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { formatDate } from "@/lib/format";
import type { Doctor } from "@/lib/types";
import { useDoctorMeta, useDoctors } from "./api";
import { DoctorFormModal } from "./doctor-form-modal";

const FILTER_KEYS = ["search", "specialization", "hospital", "from", "to", "sort"] as const;

const columns: Column<Doctor>[] = [
  {
    header: "Doctor",
    cell: (d) => (
      <div className="flex items-center gap-3">
        <Avatar name={d.name} />
        <div className="min-w-0">
          <Link href={`/doctors/${d._id}`} className="block truncate font-medium text-slate-900 hover:text-brand-700 dark:hover:text-brand-300">
            {d.name}
          </Link>
          <p className="truncate text-xs text-slate-500">{d.email}</p>
        </div>
      </div>
    ),
  },
  { header: "Specialization", cell: (d) => <Badge tone="brand">{d.specialization}</Badge> },
  { header: "Hospital", cell: (d) => <span className="text-slate-600">{d.hospital}</span> },
  { header: "Phone", cell: (d) => <span className="whitespace-nowrap text-slate-600 tabular-nums">{d.phone}</span>, wideOnly: true },
  {
    header: "Patients",
    cell: (d) => <span className="font-medium text-slate-900 tabular-nums">{d.patientCount}</span>,
    className: "text-right",
  },
  { header: "Added", cell: (d) => <span className="whitespace-nowrap text-slate-500">{formatDate(d.createdAt)}</span> },
  { header: "", cell: () => <ChevronRight className="h-4 w-4 text-slate-300" aria-hidden />, className: "w-8" },
];

function DoctorMobileRow({ doctor: d }: { doctor: Doctor }) {
  return (
    <div className="flex items-start gap-3">
      <Avatar name={d.name} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate font-medium text-slate-900">{d.name}</p>
          <span className="shrink-0 text-xs text-slate-500">{d.patientCount} patients</span>
        </div>
        <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
          <Building2 className="h-3 w-3 shrink-0" aria-hidden /> {d.hospital}
        </p>
        <div className="mt-2 flex items-center justify-between">
          <Badge tone="brand">{d.specialization}</Badge>
          <span className="text-xs text-slate-400">Added {formatDate(d.createdAt)}</span>
        </div>
      </div>
    </div>
  );
}

export function DoctorsView() {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const { values, page, update, reset, activeCount } = useUrlFilters(FILTER_KEYS);
  const params = useMemo(() => ({ ...values, page }), [values, page]);
  const { data, isPending, isPlaceholderData } = useDoctors(params);
  const { data: meta } = useDoctorMeta();

  return (
    <>
      <PageHeader
        title="Doctors"
        description="Browse, search and add doctors. Select a doctor to manage their patients."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus className="h-4 w-4" /> Add doctor
          </Button>
        }
      />

      <Card>
        <FilterBar
          activeCount={activeCount}
          onClear={reset}
          search={
            <SearchInput
              value={values.search}
              onChange={(search) => update({ search })}
              placeholder="Search by name, email, hospital or specialization…"
            />
          }
          filters={
            <>
              <FilterItem label="Specialization">
                <Select value={values.specialization} onChange={(e) => update({ specialization: e.target.value })}>
                  <option value="">All specializations</option>
                  {meta?.specializations.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </Select>
              </FilterItem>
              <FilterItem label="Hospital">
                <Select value={values.hospital} onChange={(e) => update({ hospital: e.target.value })}>
                  <option value="">All hospitals</option>
                  {meta?.hospitals.map((h) => (
                    <option key={h}>{h}</option>
                  ))}
                </Select>
              </FilterItem>
              <FilterItem label="Added from">
                <Input type="date" value={values.from} max={values.to || undefined} onChange={(e) => update({ from: e.target.value })} />
              </FilterItem>
              <FilterItem label="Added to">
                <Input type="date" value={values.to} min={values.from || undefined} onChange={(e) => update({ to: e.target.value })} />
              </FilterItem>
              <FilterItem label="Sort by">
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
          rowKey={(d) => d._id}
          mobileRow={(d) => (
            <button className="w-full text-left" onClick={() => router.push(`/doctors/${d._id}`)}>
              <DoctorMobileRow doctor={d} />
            </button>
          )}
          onRowClick={(d) => router.push(`/doctors/${d._id}`)}
          loading={isPending}
          refreshing={isPlaceholderData}
          pagination={data?.pagination}
          onPageChange={(p) => update({ page: p })}
          empty={{
            icon: Stethoscope,
            title: values.search || activeCount ? "No doctors match your filters" : "No doctors yet",
            description: values.search || activeCount ? "Try a different search or clear the filters." : "Add your first doctor to get started.",
            action:
              values.search || activeCount ? (
                <Button variant="secondary" onClick={reset}>
                  Clear filters
                </Button>
              ) : (
                <Button onClick={() => setCreating(true)}>
                  <Plus className="h-4 w-4" /> Add doctor
                </Button>
              ),
          }}
        />
      </Card>

      <DoctorFormModal open={creating} onClose={() => setCreating(false)} />
    </>
  );
}
