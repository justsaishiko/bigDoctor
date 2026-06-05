const API = "";

function getCsrfToken() {
  const match = document.cookie
    .split("; ")
    .find(row => row.startsWith("XSRF-TOKEN="));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
}

function trimTime(t) {
  return t ? t.slice(0, 5) : t;
}

async function apiFetch(path, options = {}) {
  const { headers, ...remainingOptions } = options;
  const token = localStorage.getItem("jwt_token");

  const res = await fetch(`${API}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token && { "Authorization": `Bearer ${token}` }),
      ...headers,
    },
    ...remainingOptions,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error ${res.status}`);
  }

  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export const login = async (email, password) => {
  const data = await apiFetch("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  localStorage.setItem("jwt_token", data.token);
  return data;
};

export const register = (email, username, password, role, genderId) =>
  apiFetch("/api/auth/register", { method: "POST", body: JSON.stringify({ email, username, password, role, genderId }) });

export const logout = () =>
  apiFetch("/api/auth/logout", { method: "POST" });

export const getMyAppointments = () =>
  apiFetch("/api/appointment");

export const getAppointment = (uuid) =>
  apiFetch(`/api/appointment/${uuid}`);

export const bookAppointment = (doctorUuid, locationId, date, start, end) =>
  apiFetch("/api/appointment", { method: "POST", body: JSON.stringify({ doctorUuid, locationId, date, start, end }) });

export const updateAppointment = (uuid, date, start, end) =>
  apiFetch(`/api/appointment/${uuid}`, { method: "PUT", body: JSON.stringify({ date, start, end }) });

export const cancelAppointment = (uuid) =>
  apiFetch(`/api/appointment/${uuid}`, { method: "DELETE" });

export const addAvailability = (locationId, start, end, dayOfWeek) =>
  apiFetch("/api/availability", { method: "POST", body: JSON.stringify({ locationId, start, end, dayOfWeek }) });

export const updateAvailability = (uuid, locationId, start, end) =>
  apiFetch(`/api/availability/${uuid}`, { method: "PUT", body: JSON.stringify({ locationId, start, end }) });

export const deleteAvailability = (uuid) =>
  apiFetch(`/api/availability/${uuid}`, { method: "DELETE" });

export const getAllDoctors = () =>
  apiFetch("/api/doctor");

export const getDoctor = (uuid) =>
  apiFetch(`/api/doctor/${uuid}`);

export const addMySpecialization = (specializationId) =>
  apiFetch("/api/doctor/specialization", { method: "POST", body: JSON.stringify({ specializationId }) });

export const removeMySpecialization = (specializationId) =>
  apiFetch(`/api/doctor/specialization/${specializationId}`, { method: "DELETE" });

export const getAllLocations = () =>
  apiFetch("/api/location");

export const getLocation = (id) =>
  apiFetch(`/api/location/${id}`);

export const searchLocations = (latitude, longitude, radius) =>
  apiFetch(`/api/location/at?latitude=${latitude}&longitude=${longitude}&radius=${radius}`);

export const createLocation = (name, description, latitude, longitude, city, address, postalCode) =>
  apiFetch("/api/location", { method: "POST", body: JSON.stringify({ name, description, latitude, longitude, city, address, postalCode }) });

export const getAllSpecializations = () =>
  apiFetch("/api/specialization");

export const createSpecialization = (name, description) =>
  apiFetch("/api/specialization", { method: "POST", body: JSON.stringify({ name, description }) });

export const getAllGenders = () =>
  apiFetch("/api/gender");

export const createGender = (name, shortname) =>
  apiFetch("/api/gender", {
    method: "POST",
    body: JSON.stringify({ name, shortname })
  });
