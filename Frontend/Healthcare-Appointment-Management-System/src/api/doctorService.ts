import type {
  ChangePasswordPayload,
  CreateAvailabilityPayload,
  DoctorAvailability,
  DoctorProfile,
  PatientForDoctor,
  PatientHistory,
  UpdateAvailabilityPayload,
  UpdateDoctorProfilePayload,
  DoctorPublicProfile,
  GenerateSchedulePayload,
  MarkBreakPayload,
  UpdateSlotStatusPayload,
} from "./types";
import axiosInstance from "../utils/axios";

/**
 * Fetches a list of all publicly available doctor profiles.
 */
const getAllPublicDoctors = async (): Promise<
  DoctorProfile[]
> => {
  const response = await axiosInstance.get("/api/doctors/all");
  return response.data.data;
};

/**
 * Fetches a list of the top-rated doctors.
 */
const getTopRatedDoctors = async (): Promise<DoctorPublicProfile[]> => {
  const response = await axiosInstance.get("/api/doctors/top-rated");
  return response.data.data;
};

/**
 * Fetches the full profile for the currently logged-in doctor.
 */
const getMyDoctorProfile = async (): Promise<DoctorProfile> => {
  const response = await axiosInstance.get("/api/doctors/me");
  console.log("Profile doctor",response)
  return response.data;
};

/**
 * Updates the profile for the currently logged-in doctor.
 */
const updateMyDoctorProfile = async (
  payload: UpdateDoctorProfilePayload
): Promise<DoctorProfile> => {
  const response = await axiosInstance.put("/api/doctors/me", payload);
  return response.data.data;
};

/**
 * Changes the password for the currently logged-in doctor.
 */
const changeMyPassword = async (
  payload: ChangePasswordPayload
): Promise<string> => {
  const response = await axiosInstance.patch(
    "/api/doctors/me/change-password",
    payload
  );
  return response.data.data;
};

/**
 * Generates the master schedule for a doctor for a single day.
 * This replaces the old addDoctorAvailability function.
 */
export const generateDoctorSchedule = async (
  payload: GenerateSchedulePayload
): Promise<string> => {
  const response = await axiosInstance.post(
    "/api/doctors/availability/generate-schedule",
    payload
  );
  return response.data.data; // e.g., "Schedule generated successfully for 2025-10-07"
};

/**
 * Marks a range of time slots as UNAVAILABLE for a doctor's break.
 * This replaces the old updateDoctorAvailability and deleteDoctorAvailability functions.
 */
export const markDoctorBreak = async (
  payload: MarkBreakPayload
): Promise<string> => {
  const response = await axiosInstance.put(
    "/api/doctors/availability/mark-break",
    payload
  );
  return response.data.data; // e.g., "Break time marked successfully."
};

/**
 * Gets all availability slots for the logged-in doctor.
 * This function remains useful for displaying the doctor's entire schedule.
 */
const getAllDoctorAvailability = async (): Promise<
  DoctorAvailability[]
> => {
  const response = await axiosInstance.get("/api/doctors/availability");
  return response.data.data;
};

/**
 * Fetches all availability slots for the logged-in doctor for a specific date.
 */
export const getDoctorAvailabilityForDate = async (
  date: string // e.g., "2025-10-08"
): Promise<DoctorAvailability[]> => {
  const response = await axiosInstance.get(
    `/api/doctors/availability/date/${date}`
  );
  return response.data.data;
};

/**
 * Updates the status of a single availability slot.
 */
export const updateSlotStatus = async (
  availabilityId: number,
  payload: UpdateSlotStatusPayload
): Promise<DoctorAvailability> => {
  const response = await axiosInstance.patch(
    `/api/doctors/availability/${availabilityId}/unavailable`,
    payload
  );
  return response.data.data;
};

/**
 * Deletes all availability slots for a doctor on a specific date.
 */
export const clearDoctorAvailabilityForDate = async (
  date: string // e.g., "2025-10-08"
): Promise<string> => {
  const response = await axiosInstance.delete(
    `/api/doctors/availability/clear/${date}`
  );
  return response.data.data;
};

/**
 * Fetches a list of all patients associated with the logged-in doctor.
 */
const getAssociatedPatients = async (): Promise<PatientForDoctor[]> => {
  const response = await axiosInstance.get("/api/doctor-panel/patients");
  return response.data.data;
};

/**
 * Searches/filters patients by name and/or email
 */
const searchPatients = async (name?: string, email?: string): Promise<PatientForDoctor[]> => {
  const params = new URLSearchParams();
  if (name) params.append('name', name);
  if (email) params.append('email', email);
  
  const response = await axiosInstance.get(`/api/doctor-panel/patients/search?${params.toString()}`);
  return response.data.data;
};

/**
 * Gets patient history by patient ID
 */
const getPatientHistory = async (patientId: number): Promise<PatientHistory> => {
  const response = await axiosInstance.get(`/api/doctor-panel/patients/${patientId}/history`);
  return response.data.data;
};

export {
  getAllPublicDoctors,
  getTopRatedDoctors,
  getMyDoctorProfile,
  updateMyDoctorProfile,
  changeMyPassword,
  // addDoctorAvailability,
  // getDoctorAvailabilityForDate,
  // updateDoctorAvailability,
  // deleteDoctorAvailability,
  getAllDoctorAvailability,
  getAssociatedPatients,
  getPatientHistory,
  searchPatients
};
