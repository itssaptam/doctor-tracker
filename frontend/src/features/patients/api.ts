"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { api } from "@/lib/api";
import { dayBoundary } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import type { Paginated, Patient, PatientInput } from "@/lib/types";
import { invalidatePatientData, PAGE_SIZE } from "@/features/doctors/api";

export interface PatientListParams {
  page: number;
  search: string;
  condition: string;
  gender: string;
  doctor: string;
  from: string;
  to: string;
  sort: string;
}

const fetchPatients = (p: PatientListParams) =>
  api.get<Paginated<Patient>>("/patients", {
    ...p,
    limit: PAGE_SIZE,
    from: dayBoundary(p.from, "start"),
    to: dayBoundary(p.to, "end"),
  });

export function usePatients(params: PatientListParams) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.patients.list(params),
    queryFn: () => fetchPatients(params),
    placeholderData: keepPreviousData,
  });

  const totalPages = query.data?.pagination.totalPages ?? 0;
  useEffect(() => {
    if (params.page < totalPages) {
      const next = { ...params, page: params.page + 1 };
      qc.prefetchQuery({ queryKey: queryKeys.patients.list(next), queryFn: () => fetchPatients(next) });
    }
  }, [qc, params, totalPages]);

  return query;
}

export function usePatientMeta() {
  return useQuery({
    queryKey: queryKeys.patients.meta,
    queryFn: () => api.get<{ data: { conditions: string[] } }>("/patients/meta").then((r) => r.data),
    staleTime: 5 * 60_000,
  });
}

export function useUpdatePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: PatientInput & { id: string }) =>
      api.patch<{ data: Patient }>(`/patients/${id}`, input).then((r) => r.data),
    onSuccess: () => invalidatePatientData(qc),
  });
}

export function useDeletePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/patients/${id}`),
    onSuccess: () => invalidatePatientData(qc),
  });
}
