export type Gender = "male" | "female" | "other";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin";
}

export interface Doctor {
  _id: string;
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  patientCount: number;
}

/** Caseload insights for a doctor's profile (GET /doctors/:id/stats). */
export interface DoctorStats {
  totalPatients: number;
  newPatients: number;
  recentDays: number;
  averageAge: number | null;
  topConditions: { condition: string; count: number }[];
}

export interface DoctorRef {
  _id: string;
  name: string;
  specialization: string;
}

export interface Patient {
  _id: string;
  name: string;
  age: number;
  gender: Gender;
  phone: string;
  email?: string;
  condition: string;
  doctor: string | DoctorRef;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  pagination: Pagination;
}

export interface DoctorInput {
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
}

export interface PatientInput {
  name: string;
  age: number | string;
  gender: Gender | "";
  phone: string;
  email: string;
  condition: string;
  doctor?: string;
}

export interface Overview {
  range: { days: number; since: string; until: string; bucket: "day" | "month" };
  totals: {
    doctors: number;
    patients: number;
    newPatients: number;
    prevNewPatients: number;
    newDoctors: number;
    avgPatientsPerDoctor: number;
    conditions: number;
  };
  timeline: { date: string; patients: number; doctors: number }[];
  patientsPerDoctor: { doctorId: string; name: string; specialization: string; count: number }[];
  topConditions: { condition: string; count: number }[];
  specializations: { specialization: string; doctors: number; patients: number }[];
}
