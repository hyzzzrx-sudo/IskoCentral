const BASE = "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    credentials: "include",
    headers: options.body instanceof FormData ? undefined : { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

export const api = {
  me: () => request("/auth/me"),
  login: (body) => request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  register: (body) => request("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  logout: () => request("/auth/logout", { method: "POST" }),
  profile: (body) => request("/auth/profile", { method: "PATCH", body: JSON.stringify(body) }),
  password: (body) => request("/auth/password", { method: "PATCH", body: JSON.stringify(body) }),
  courses: () => request("/courses"),
  course: (id) => request(`/courses/${id}`),
  createCourse: (body) => request("/courses", { method: "POST", body: JSON.stringify(body) }),
  updateCourse: (id, body) => request(`/courses/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  uploadMaterial: (id, form) => request(`/courses/${id}/materials`, { method: "POST", body: form }),
  deleteMaterial: (courseId, materialId) => request(`/courses/${courseId}/materials/${materialId}`, { method: "DELETE" }),
  assignments: () => request("/assignments"),
  assignment: (id) => request(`/assignments/${id}`),
  createAssignment: (body) => request("/assignments", { method: "POST", body: JSON.stringify(body) }),
  updateAssignment: (id, body) => request(`/assignments/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  submitAssignment: (id, form) => request(`/assignments/${id}/submissions`, { method: "POST", body: form })
};
