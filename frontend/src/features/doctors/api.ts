"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { api } from "@/lib/api";
import { dayBoundary } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import type { Doctor, DoctorInput, DoctorRef, DoctorStats, Paginated, Patient, PatientInput } from "@/lib/types";

export const PAGE_SIZE = 10;

export interface DoctorListParams {
  page: number;
  search: string;
  specialization: string;
  hospital: string;
  from: string;
  to: string;
  sort: string;
}

const fetchDoctors = (p: DoctorListParams) =>
  api.get<Paginated<Doctor>>("/doctors", {
    ...p,
    limit: PAGE_SIZE,
    from: dayBoundary(p.from, "start"),
    to: dayBoundary(p.to, "end"),
  });

export function useDoctors(params: DoctorListParams) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.doctors.list(params),
    queryFn: () => fetchDoctors(params),
    placeholderData: keepPreviousData,
  });

  // Prefetch the next page so paging forward feels instant.
  const totalPages = query.data?.pagination.totalPages ?? 0;
  useEffect(() => {
    if (params.page < totalPages) {
      const next = { ...params, page: params.page + 1 };
      qc.prefetchQuery({ queryKey: queryKeys.doctors.list(next), queryFn: () => fetchDoctors(next) });
    }
  }, [qc, params, totalPages]);

  return query;
}

export function useDoctorMeta() {
  return useQuery({
    queryKey: queryKeys.doctors.meta,
    queryFn: () =>
      api.get<{ data: { specializations: string[]; hospitals: string[] } }>("/doctors/meta").then((r) => r.data),
    staleTime: 5 * 60_000,
  });
}

export function useDoctorOptions() {
  return useQuery({
    queryKey: queryKeys.doctors.options,
    queryFn: () => api.get<{ data: DoctorRef[] }>("/doctors/options").then((r) => r.data),
    staleTime: 5 * 60_000,
  });
}

export function useDoctor(id: string) {
  return useQuery({
    queryKey: queryKeys.doctors.detail(id),
    queryFn: () => api.get<{ data: Doctor }>(`/doctors/${id}`).then((r) => r.data),
  });
}

export function useDoctorStats(id: string) {
  return useQuery({
    queryKey: queryKeys.doctors.stats(id),
    queryFn: () => api.get<{ data: DoctorStats }>(`/doctors/${id}/stats`).then((r) => r.data),
  });
}

export function useCreateDoctor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: DoctorInput) => api.post<{ data: Doctor }>("/doctors", input).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.doctors.all });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

export interface DoctorPatientParams {
  page: number;
  search: string;
}

export function useDoctorPatients(id: string, params: DoctorPatientParams) {
  return useQuery({
    queryKey: queryKeys.doctors.patients(id, params),
    queryFn: () => api.get<Paginated<Patient>>(`/doctors/${id}/patients`, { ...params, limit: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
}

/** Patient changes affect doctor counts, patient lists and dashboard stats. */
export function invalidatePatientData(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: queryKeys.doctors.all });
  qc.invalidateQueries({ queryKey: queryKeys.patients.all });
  qc.invalidateQueries({ queryKey: ["stats"] });
}

export function useAddDoctorPatient(doctorId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: PatientInput) =>
      api.post<{ data: Patient }>(`/doctors/${doctorId}/patients`, input).then((r) => r.data),
    onSuccess: () => invalidatePatientData(qc),
  });
}

export function useRemoveDoctorPatient(doctorId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patientId: string) => api.delete(`/doctors/${doctorId}/patients/${patientId}`),
    onSuccess: () => invalidatePatientData(qc),
  });
}
