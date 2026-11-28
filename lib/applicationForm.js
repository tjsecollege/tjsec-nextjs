// Home page Application Form: the allowed choices and the server-side check of a
// submission (app/api/apply/route.js). The browser side (city lists, messages) is
// public/assets/js/application-form.js; keep the state names in step with it.

export const STATES = ["Tamil Nadu", "Kerala", "Karnataka", "Andhra Pradesh", "Telangana", "Other"];

// Programmes as on the website (Programmes Offered), by degree.
export const PROGRAMS_BY_DEGREE = {
  "Undergraduate (UG)": [
    "B.E. Computer Science and Engineering",
    "B.E. Computer Science and Engineering (AI & ML)",
    "B.E. Electronics and Communication Engineering",
    "B.E. Electrical and Electronics Engineering",
    "B.E. Mechanical Engineering",
    "B.Tech. Information Technology",
    "B.Tech. Artificial Intelligence and Data Science (AIDS)",
  ],
  "Postgraduate (PG)": ["M.E. Computer Science and Engineering", "M.E. VLSI & Design", "MBA – Master of Business Administration"],
};
export const DEGREES = Object.keys(PROGRAMS_BY_DEGREE);

const text = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

// -> { ok: true, data } or { ok: false, error } (a message for the visitor).
export function checkApplication(body) {
  const data = {
    name: text(body.name, 100),
    email: text(body.email, 120),
    mobile: text(body.mobile, 20),
    state: text(body.state, 60),
    city: text(body.city, 80),
    degree: text(body.degree, 60),
    program: text(body.program, 120),
    message: String(body.message ?? "").trim().slice(0, 2000),
    consent: body.consent === true,
    page: text(body.page, 300),
  };
  const digits = data.mobile.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  if (data.name.length < 2) return { ok: false, error: "Please enter your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) return { ok: false, error: "Please enter a valid email address." };
  if (!/^[6-9]\d{9}$/.test(digits)) return { ok: false, error: "Please enter a valid 10-digit mobile number." };
  if (!STATES.includes(data.state)) return { ok: false, error: "Please select your state." };
  if (!data.city) return { ok: false, error: "Please select your city / district." };
  if (!DEGREES.includes(data.degree)) return { ok: false, error: "Please select a degree." };
  if (!PROGRAMS_BY_DEGREE[data.degree].includes(data.program)) return { ok: false, error: "Please select a program." };
  if (!data.consent) return { ok: false, error: "Please tick the box to allow us to contact you." };
  data.mobile = digits;
  return { ok: true, data };
}
