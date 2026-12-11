import { useEffect, useState } from "react";
import { Link, NavLink, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { api } from "./api";

function Logo({ compact = false, inverted = false }) {
  return (
    <Link to="/" className={`flex items-center gap-2 font-bold ${inverted ? "text-white" : "text-slate-900"}`}>
      <span className={`relative grid h-10 w-10 place-items-center rounded-xl text-lg font-black shadow-sm ${inverted ? "bg-white text-brand" : "bg-brand text-white"}`}>
        I<span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 ${inverted ? "border-brand bg-gold" : "border-white bg-gold"}`} />
      </span>
      {!compact && <span className="text-lg">Isko<span className={inverted ? "text-gold" : "text-brand"}>Central</span></span>}
    </Link>
  );
}

function ErrorBox({ message }) {
  return message ? <div className="alert-error">{message}</div> : null;
}

function Welcome() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_85%_15%,_#f6df9e,_transparent_24%),linear-gradient(135deg,_#fffdfa,_#f8eef0)]">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <div className="flex gap-2">
          <Link className="btn-secondary" to="/login">Sign in</Link>
          <Link className="btn-primary" to="/register">Create account</Link>
        </div>
      </nav>
      <section className="mx-auto grid min-h-[75vh] max-w-6xl items-center gap-10 px-5 py-12 md:grid-cols-[1.1fr_.9fr]">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand/10 bg-white/80 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-brand"><span className="h-2 w-2 rounded-full bg-gold" /> Academic learning workspace</p>
          <h1 className="max-w-3xl text-5xl font-black leading-tight text-ink md:text-6xl">Your learning, <span className="text-brand">in one place.</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-stone-600">Find course resources, keep track of deadlines, and submit your work through a clear academic workspace.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link className="btn-primary px-6 py-3" to="/register">Get started</Link><Link className="btn-secondary px-6 py-3" to="/login">Faculty or student login</Link></div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-stone-600"><span>✓ Course materials</span><span>✓ Assignment deadlines</span><span>✓ Submission status</span></div>
        </div>
        <div className="card relative overflow-hidden p-6 md:p-8">
          <div className="absolute right-0 top-0 h-36 w-36 rounded-bl-full bg-gold-pale" />
          <div className="relative">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">A simple study rhythm</p>
            <div className="mt-6 space-y-4">
              {[
                ["01", "Open your course", "Find handouts and learning resources organized by subject."],
                ["02", "Review the assignment", "Check the instructions and deadline before you begin."],
                ["03", "Submit and confirm", "Upload your file and check that its status is marked Submitted."]
              ].map(([step, title, description]) => (
                <div key={step} className="flex gap-4 rounded-xl border border-stone-100 bg-white p-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand text-sm font-black text-white">{step}</span>
                  <div><h2 className="font-bold">{title}</h2><p className="mt-1 text-sm leading-6 text-stone-600">{description}</p></div>
                </div>
              ))}
            </div>
            <p className="mt-5 border-t border-stone-100 pt-4 text-xs text-stone-500">A focused BSIT 3-1 Project Management course prototype.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

function AuthPage({ register, setUser }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "STUDENT", facultyCode: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e) {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const data = register ? await api.register(form) : await api.login({ email: form.email, password: form.password });
      setUser(data.user); navigate("/dashboard");
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }
  return (
    <main className="grid min-h-screen md:grid-cols-[1fr_1fr]">
      <div className="hidden bg-brand p-10 text-white md:flex md:flex-col md:justify-between">
        <Logo inverted />
        <div className="max-w-md"><p className="text-4xl font-bold leading-tight">Stay on top of your learning.</p><p className="mt-5 text-rose-100">Course resources, assignment instructions, and submission updates live together in your workspace.</p></div>
        <p className="text-sm text-rose-100">IskoCentral Academic Prototype <span className="ml-2 inline-block h-2 w-2 rounded-full bg-gold" /></p>
      </div>
      <div className="flex items-center justify-center px-5 py-10">
        <form onSubmit={submit} className="card w-full max-w-md p-7">
          <div className="mb-6 md:hidden"><Logo /></div>
          <h1 className="text-2xl font-bold text-slate-950">{register ? "Create your account" : "Welcome back"}</h1>
          <p className="mt-1 text-sm text-slate-500">{register ? "Register as a student or faculty member." : "Sign in to open your courses and learning activities."}</p>
          <div className="mt-6 space-y-4">
            {register && <div><label className="label">Full name</label><input className="field" value={form.name} onChange={e => setForm({...form, name:e.target.value})} required /></div>}
            <div><label className="label">Email address</label><input className="field" type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} required /></div>
            <div><label className="label">Password</label><input className="field" type="password" value={form.password} onChange={e => setForm({...form, password:e.target.value})} required minLength={register ? 8 : 1} /></div>
            {register && <div><label className="label">Account role</label><select className="field" value={form.role} onChange={e => setForm({...form, role:e.target.value})}><option value="STUDENT">Student</option><option value="FACULTY">Faculty</option></select></div>}
            {register && form.role === "FACULTY" && <div><label className="label">Faculty registration code</label><input className="field" value={form.facultyCode} onChange={e => setForm({...form, facultyCode:e.target.value})} required /></div>}
            <ErrorBox message={error} />
            <button className="btn-primary w-full" disabled={loading}>{loading ? "Please wait..." : register ? "Create account" : "Sign in"}</button>
          </div>
          <p className="mt-5 text-center text-sm text-slate-500">{register ? "Already registered?" : "New to IskoCentral?"} <Link className="font-semibold text-brand" to={register ? "/login" : "/register"}>{register ? "Sign in" : "Create account"}</Link></p>
        </form>
      </div>
    </main>
  );
}

function Shell({ user, setUser, children }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  async function logout() { await api.logout(); setUser(null); navigate("/"); }
  const items = [
    ["Overview", "/dashboard"],
    [user.role === "FACULTY" ? "Course management" : "My courses", "/courses"],
    [user.role === "FACULTY" ? "Assignment management" : "Assignments", "/assignments"],
    ...(user.role === "STUDENT" ? [["My submissions", "/submissions"]] : []),
    ["Profile", "/profile"],
    ["Grade Management", "/grades"]
  ];
  return (
    <div className="min-h-screen bg-stone-50">
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 border-r border-stone-200 bg-white p-4 transition md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-2"><Logo /><button aria-label="Close navigation" className="md:hidden" onClick={() => setOpen(false)}>×</button></div>
        <div className="mx-2 mt-7 rounded-xl bg-brand px-3 py-3 text-white"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-rose-100">Academic workspace</p><p className="mt-1 text-sm font-bold">BSIT 3-1</p><span className="mt-2 block h-1 w-10 rounded-full bg-gold" /></div>
        <nav aria-label="Main navigation" className="mt-5 space-y-1">
          {items.map(([label, to]) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold transition ${isActive ? "bg-brand-light text-brand" : "text-stone-600 hover:bg-stone-100 hover:text-brand"}`}>
              {label}
              {to === "/grades" && <span className="rounded-full bg-gold-pale px-2 py-0.5 text-[10px] font-bold text-stone-600">Planned</span>}
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-4 left-4 right-4 border-t border-stone-200 pt-4"><p className="truncate px-3 text-sm font-bold">{user.name}</p><p className="px-3 text-xs capitalize text-stone-500">{user.role.toLowerCase()}</p><button onClick={logout} className="mt-3 w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-brand hover:bg-brand-light">Sign out</button></div>
      </aside>
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-stone-200 bg-white/95 px-5 backdrop-blur md:ml-64 md:px-8"><button className="btn-secondary md:hidden" onClick={() => setOpen(true)}>Menu</button><div className="hidden items-center gap-2 text-sm md:flex"><span className="font-bold text-brand">IskoCentral</span><span className="text-stone-300">/</span><span className="text-stone-500">Learn, organize, and submit</span></div><span className="rounded-full border border-gold bg-gold-pale px-3 py-1.5 text-xs font-bold text-brand">{user.role === "FACULTY" ? "Faculty" : "Student"}</span></header>
      <main className="md:ml-64"><div className="mx-auto max-w-6xl p-5 md:p-8">{children}</div></main>
    </div>
  );
}

function Dashboard({ user }) {
  const [data, setData] = useState({ courses: [], assignments: [] });
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([api.courses(), api.assignments()])
      .then(([courses, assignments]) => setData({ courses: courses.courses, assignments: assignments.assignments }))
      .catch(e => setError(e.message));
  }, []);
  const materialCount = data.courses.reduce((total, course) => total + (course._count?.materials || 0), 0);
  const submittedCount = data.assignments.filter(assignment => assignment.submissions?.length > 0).length;
  const pendingCount = data.assignments.length - submittedCount;
  return (
    <div>
      <div className="relative mb-6 overflow-hidden rounded-2xl bg-brand p-6 text-white shadow-sm md:p-8">
        <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full border-[28px] border-white/5" />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-100">{user.role === "FACULTY" ? "Faculty workspace" : "Student workspace"}</p><h1 className="mt-2 text-3xl font-black md:text-4xl">Good day, {user.name.split(" ")[0]}</h1><p className="mt-2 max-w-xl text-sm leading-6 text-rose-100">{user.role === "FACULTY" ? "Organize course resources and keep assignment instructions clear for your students." : "Pick up where you left off: review course materials, check deadlines, and confirm submitted work."}</p></div>
          <Link className="btn border border-white/30 bg-white text-brand hover:bg-gold-pale" to={user.role === "FACULTY" ? "/courses" : "/assignments"}>{user.role === "FACULTY" ? "Manage courses" : "View assignments"} <span className="ml-2">→</span></Link>
        </div>
        <div className="relative mt-6 h-1 w-12 rounded-full bg-gold" />
        <p className="relative mt-2 text-[11px] text-rose-100">A clear routine: check course updates, review instructions, then confirm your next action.</p>
      </div>
      <ErrorBox message={error} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label={user.role === "FACULTY" ? "Courses managed" : "Enrolled courses"} value={data.courses.length} detail="Your course spaces" />
        <Stat label="Learning resources" value={materialCount} detail="Files available to access" />
        {user.role === "FACULTY"
          ? <><Stat label="Assignments posted" value={data.assignments.length} detail="Across your courses" /><Stat label="Submissions received" value={data.assignments.reduce((total, item) => total + (item._count?.submissions || 0), 0)} detail="Review remains out of scope" /></>
          : <><Stat label="To do" value={pendingCount} detail="Assignments not yet submitted" /><Stat label="Submitted" value={submittedCount} detail="Submission status recorded" /></>}
      </div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[1.25fr_.75fr]">
        <section className="card p-5 md:p-6">
          <div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-brand">Your learning spaces</p><h2 className="mt-1 text-xl font-bold">Courses</h2></div><Link className="text-sm font-bold text-brand hover:underline" to="/courses">View all →</Link></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">{data.courses.slice(0,4).map((course, index) => <Link key={course.id} to={`/courses/${course.id}`} className={`rounded-xl border p-4 transition hover:-translate-y-0.5 hover:shadow-sm ${index % 2 ? "border-gold/50 bg-gold-pale/50" : "border-brand/10 bg-brand-light/50"}`}><p className="text-xs font-black uppercase tracking-wider text-brand">{course.courseCode}</p><p className="mt-2 font-bold">{course.courseName}</p><p className="mt-2 text-xs text-stone-600">{course._count?.materials || 0} learning resources</p></Link>)}</div>
          {!data.courses.length && !error && <p className="mt-4 rounded-lg bg-stone-50 p-4 text-sm text-stone-500">No course spaces yet. Your courses will appear here.</p>}
        </section>
        <section className="card p-5 md:p-6">
          <div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-brand">Next steps</p><h2 className="mt-1 text-xl font-bold">{user.role === "FACULTY" ? "Teaching checklist" : "Study checklist"}</h2></div><span className="grid h-10 w-10 place-items-center rounded-full bg-gold-pale text-lg">✦</span></div>
          <ol className="mt-4 space-y-3 text-sm leading-6 text-stone-600">
            {(user.role === "FACULTY"
              ? ["Create or update a course space.", "Upload a concise, clearly titled resource.", "Post an assignment with instructions and a deadline."]
              : ["Open the relevant course before starting.", "Read the full assignment and note its deadline.", "After uploading, confirm the status says Submitted."]
            ).map((tip, index) => <li key={tip} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand text-xs font-bold text-white">{index + 1}</span><span>{tip}</span></li>)}
          </ol>
          <Link to={user.role === "FACULTY" ? "/assignments" : "/submissions"} className="btn-secondary mt-5 w-full">{user.role === "FACULTY" ? "Go to assignments" : "See my submissions"}</Link>
        </section>
      </div>
      <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-bold uppercase tracking-wider text-brand">Project reporting snapshot</p><h2 className="mt-1 font-bold">Approved development baseline</h2></div><span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600">As of Dec 8, 2026 · not an automatic metric</span></div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {[["Account management","100%","Complete"],["Course materials","100%","Complete"],["Assignments","80%","In progress"],["Grades","0%","Not started"]].map(([label, value, status]) => <div key={label} className="flex items-center justify-between rounded-lg border border-stone-100 px-3 py-2.5"><div><p className="text-xs font-semibold text-stone-700">{label}</p><p className="text-[11px] text-stone-500">{status}</p></div><span className={`text-sm font-black ${value === "0%" ? "text-stone-400" : "text-brand"}`}>{value}</span></div>)}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, detail }) {
  return <div className="card border-t-2 border-t-gold p-5"><p className="text-sm font-semibold text-stone-500">{label}</p><p className="mt-2 text-3xl font-black text-ink">{value}</p><p className="mt-1 text-xs text-stone-500">{detail}</p></div>;
}

function Courses({ user }) {
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState({ courseCode: "", courseName: "", description: "" });
  async function load() { try { setCourses((await api.courses()).courses); } catch(e) { setError(e.message); } }
  useEffect(() => { load(); }, []);
  async function create(e) {
    e.preventDefault();
    try { await api.createCourse(form); setForm({ courseCode:"", courseName:"", description:"" }); setShowCreate(false); load(); } catch(e) { setError(e.message); }
  }
  const visibleCourses = courses.filter(course =>
    `${course.courseCode} ${course.courseName} ${course.description}`.toLowerCase().includes(query.toLowerCase())
  );
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wider text-brand">Your academic spaces</p><h1 className="mt-1 text-3xl font-bold">Courses</h1><p className="mt-2 text-sm text-stone-600">{user.role === "FACULTY" ? "Keep course details and learning resources organized for students." : "Choose a course to find its resources and assignment instructions."}</p></div>{user.role === "FACULTY" && <button className="btn-primary" onClick={() => setShowCreate(!showCreate)}>{showCreate ? "Close form" : "+ Create course"}</button>}</div>
      <ErrorBox message={error} />
      {showCreate && <form onSubmit={create} className="card mt-5 grid gap-4 border-l-4 border-l-gold p-5 md:grid-cols-2"><div><label className="label">Course code</label><input className="field" placeholder="e.g. IT-PM301" value={form.courseCode} onChange={e=>setForm({...form,courseCode:e.target.value})} required /></div><div><label className="label">Course name</label><input className="field" placeholder="Course title" value={form.courseName} onChange={e=>setForm({...form,courseName:e.target.value})} required /></div><div className="md:col-span-2"><label className="label">Description</label><textarea className="field min-h-24" placeholder="Briefly describe the course and what students will find here." value={form.description} onChange={e=>setForm({...form,description:e.target.value})} /></div><div className="md:col-span-2"><button className="btn-primary">Save course</button></div></form>}
      <div className="card mt-5 flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="text-sm font-bold">{courses.length} course{courses.length === 1 ? "" : "s"}</p><p className="text-xs text-stone-500">Search by course code, title, or description.</p></div><input className="field max-w-sm" aria-label="Search courses" placeholder="Search courses..." value={query} onChange={e=>setQuery(e.target.value)} /></div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">{visibleCourses.map((course, index) => <Link key={course.id} to={`/courses/${course.id}`} className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md"><div className={`h-1.5 ${index % 2 ? "bg-gold" : "bg-brand"}`} /><div className="p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-wider text-brand">{course.courseCode}</p><h2 className="mt-2 text-lg font-bold group-hover:text-brand">{course.courseName}</h2></div><span className="rounded-full bg-gold-pale px-2.5 py-1 text-xs font-bold text-stone-700">{course._count?.materials || 0} resources</span></div><p className="mt-3 line-clamp-2 text-sm leading-6 text-stone-600">{course.description}</p><div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-500"><span>{course._count?.assignments || 0} assignments</span><span className="font-bold text-brand">Open course →</span></div></div></Link>)}</div>
      {!visibleCourses.length && !error && <div className="card mt-5 p-8 text-center"><h2 className="font-bold">{courses.length ? "No matching courses" : "No courses available yet"}</h2><p className="mt-2 text-sm text-stone-500">{courses.length ? "Try a different search term." : user.role === "FACULTY" ? "Create your first course space, then add materials and assignments." : "Your instructor’s courses will appear here when you are enrolled."}</p></div>}
    </div>
  );
}

function CourseDetail({ user }) {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [upload, setUpload] = useState({ title:"", description:"", file:null });
  const [editing, setEditing] = useState(false);
  const [courseForm, setCourseForm] = useState({ courseCode:"", courseName:"", description:"" });
  async function load() { try { setCourse((await api.course(id)).course); } catch(e) { setError(e.message); } }
  useEffect(() => { load(); }, [id]);
  async function uploadMaterial(e) {
    e.preventDefault(); setError(""); setSuccess("");
    if (!upload.file) return setError("Choose a file to upload");
    const form = new FormData(); form.append("title", upload.title); form.append("description", upload.description); form.append("file", upload.file);
    try { await api.uploadMaterial(id, form); setUpload({ title:"", description:"", file:null }); setSuccess("Material uploaded"); load(); } catch(e) { setError(e.message); }
  }
  async function removeMaterial(materialId) { try { await api.deleteMaterial(id, materialId); setSuccess("Material deleted"); load(); } catch(e) { setError(e.message); } }
  async function updateCourse(e) {
    e.preventDefault(); setError(""); setSuccess("");
    try { await api.updateCourse(id, courseForm); setEditing(false); setSuccess("Course updated"); load(); } catch(e) { setError(e.message); }
  }
  if (!course) return <div className="text-sm text-slate-500">{error || "Loading course..."}</div>;
  return (
    <div>
      <Link to="/courses" className="text-sm font-bold text-brand">← Back to courses</Link>
      <div className="mt-4 rounded-2xl bg-brand p-6 text-white md:p-8"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[0.16em] text-rose-100">{course.courseCode}</p><h1 className="mt-2 text-3xl font-black">{course.courseName}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-rose-100">{course.description}</p></div>{user.role === "FACULTY" && <button className="btn border border-white/30 bg-white text-brand hover:bg-gold-pale" onClick={()=>{setCourseForm({courseCode:course.courseCode,courseName:course.courseName,description:course.description});setEditing(!editing)}}>{editing ? "Close editor" : "Edit course"}</button>}</div><div className="mt-5 flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-white/10 px-3 py-1.5">{course.materials.length} learning resources</span><span className="rounded-full bg-white/10 px-3 py-1.5">{course.assignments.length} assignments</span></div></div>
      <ErrorBox message={error} /><div className="mt-4">{success && <div className="alert-success">{success}</div>}</div>
      {editing && <form onSubmit={updateCourse} className="card mt-5 grid gap-4 p-5 md:grid-cols-2"><div><label className="label">Course code</label><input className="field" value={courseForm.courseCode} onChange={e=>setCourseForm({...courseForm,courseCode:e.target.value})} required /></div><div><label className="label">Course name</label><input className="field" value={courseForm.courseName} onChange={e=>setCourseForm({...courseForm,courseName:e.target.value})} required /></div><div className="md:col-span-2"><label className="label">Description</label><textarea className="field" value={courseForm.description} onChange={e=>setCourseForm({...courseForm,description:e.target.value})} required /></div><div className="flex gap-2 md:col-span-2"><button className="btn-primary">Save course</button><button type="button" className="btn-secondary" onClick={()=>setEditing(false)}>Cancel</button></div></form>}
      {user.role === "FACULTY" && <form onSubmit={uploadMaterial} className="card mt-6 border-l-4 border-l-gold p-5"><div><p className="text-xs font-bold uppercase tracking-wider text-brand">Faculty tools</p><h2 className="mt-1 font-bold">Add a learning resource</h2><p className="mt-1 text-sm text-stone-500">Use a clear title and short description so students can find the right file.</p></div><div className="mt-4 grid gap-4 md:grid-cols-2"><div><label className="label">Resource title</label><input className="field" placeholder="e.g. Week 1 course guide" value={upload.title} onChange={e=>setUpload({...upload,title:e.target.value})} required /></div><div><label className="label">File (PDF, Office, TXT, or CSV; max 10 MB)</label><input className="field" type="file" onChange={e=>setUpload({...upload,file:e.target.files[0]})} accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv" required /></div><div className="md:col-span-2"><label className="label">Description</label><textarea className="field" placeholder="What should students know about this resource?" value={upload.description} onChange={e=>setUpload({...upload,description:e.target.value})} /></div></div><button className="btn-primary mt-4">Upload resource</button></form>}
      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <section className="card p-5 md:p-6"><div><p className="text-xs font-bold uppercase tracking-wider text-brand">Course library</p><h2 className="mt-1 text-xl font-bold">Learning materials</h2><p className="mt-1 text-sm text-stone-500">Download a resource to review it offline.</p></div><div className="mt-4 space-y-3">{course.materials.map(material => <div key={material.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 p-4"><div className="flex gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gold-pale text-[10px] font-black uppercase text-brand">{material.fileName.split(".").pop()}</span><div><p className="font-semibold">{material.title}</p><p className="mt-1 text-xs text-stone-500">{material.description || material.fileName}</p><p className="mt-1 text-[11px] text-stone-400">Added {new Date(material.uploadedAt).toLocaleDateString()}</p></div></div><div className="flex gap-2"><a className="btn-secondary" href={`http://localhost:5000/api/courses/${id}/materials/${material.id}/download`} target="_blank" rel="noreferrer">Download</a>{user.role === "FACULTY" && <button className="btn border border-red-200 text-red-700 hover:bg-red-50" onClick={()=>removeMaterial(material.id)}>Delete</button>}</div></div>)}</div>{!course.materials.length && <p className="mt-4 rounded-lg bg-stone-50 p-4 text-sm text-stone-500">No resources yet. Faculty can upload handouts, guides, and other course files here.</p>}</section>
        <section className="card p-5 md:p-6"><div><p className="text-xs font-bold uppercase tracking-wider text-brand">Course work</p><h2 className="mt-1 text-xl font-bold">Assignments</h2><p className="mt-1 text-sm text-stone-500">Open a posting to read instructions and check its deadline.</p></div><div className="mt-4 space-y-3">{course.assignments.map(assignment => <Link key={assignment.id} to={`/assignments/${assignment.id}`} className="block rounded-xl border border-stone-200 p-4 transition hover:border-gold hover:bg-gold-pale/30"><p className="font-semibold">{assignment.title}</p><p className="mt-1 text-xs text-stone-500">Due {new Date(assignment.dueDate).toLocaleString()}</p><span className="mt-3 inline-block text-xs font-bold text-brand">Read assignment →</span></Link>)}</div>{!course.assignments.length && <p className="mt-4 rounded-lg bg-stone-50 p-4 text-sm text-stone-500">No assignments have been posted for this course yet.</p>}</section>
      </div>
    </div>
  );
}

function Assignments({ user, submittedOnly = false }) {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [filter, setFilter] = useState(submittedOnly ? "submitted" : "all");
  const [query, setQuery] = useState("");
  const [form, setForm] = useState({ courseId:"", title:"", description:"", dueDate:"" });
  async function load() { try { setAssignments((await api.assignments()).assignments); } catch(e) { setError(e.message); } }
  useEffect(() => { load(); api.courses().then(d=>setCourses(d.courses)).catch(()=>{}); }, []);
  async function create(e) {
    e.preventDefault();
    try { await api.createAssignment({...form, courseId:Number(form.courseId), dueDate:new Date(form.dueDate).toISOString()}); setShowCreate(false); setForm({courseId:"",title:"",description:"",dueDate:""}); load(); } catch(e) { setError(e.message); }
  }
  const visibleAssignments = assignments.filter(assignment => {
    const submitted = Boolean(assignment.submissions?.length);
    const matchesStatus = user.role !== "STUDENT" || filter === "all" || (filter === "submitted" ? submitted : !submitted);
    const matchesSearch = `${assignment.title} ${assignment.course.courseCode} ${assignment.course.courseName}`.toLowerCase().includes(query.toLowerCase());
    return matchesStatus && matchesSearch && (!submittedOnly || submitted);
  });
  const filters = [
    ["all", "All assignments"],
    ["pending", "To do"],
    ["submitted", "Submitted"]
  ];
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wider text-brand">{submittedOnly ? "Your recorded work" : "Course work"}</p><h1 className="mt-1 text-3xl font-bold">{submittedOnly ? "My submissions" : "Assignments"}</h1><p className="mt-2 text-sm text-stone-600">{user.role === "FACULTY" ? "Post clear instructions, attach each task to a course, and set a deadline." : "Check the task details and due date before preparing your file."}</p></div>{user.role === "FACULTY" && <button className="btn-primary" onClick={()=>setShowCreate(!showCreate)}>{showCreate ? "Close form" : "+ Post assignment"}</button>}</div>
      <ErrorBox message={error} />
      {showCreate && <form onSubmit={create} className="card mt-5 grid gap-4 border-l-4 border-l-gold p-5 md:grid-cols-2"><div className="md:col-span-2"><p className="text-sm font-bold">Assignment posting checklist</p><p className="mt-1 text-xs text-stone-500">Include the expected deliverable, any important instructions, and a deadline students can plan around.</p></div><div><label className="label">Course</label><select className="field" value={form.courseId} onChange={e=>setForm({...form,courseId:e.target.value})} required><option value="">Select course</option>{courses.map(c=><option key={c.id} value={c.id}>{c.courseCode} — {c.courseName}</option>)}</select></div><div><label className="label">Deadline</label><input className="field" type="datetime-local" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})} required /></div><div className="md:col-span-2"><label className="label">Assignment title</label><input className="field" placeholder="e.g. Project Charter Draft" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required /></div><div className="md:col-span-2"><label className="label">Instructions and description</label><textarea className="field min-h-28" placeholder="Describe the task, deliverable, and any submission guidance." value={form.description} onChange={e=>setForm({...form,description:e.target.value})} required /></div><div className="md:col-span-2"><button className="btn-primary">Publish assignment</button></div></form>}
      {!submittedOnly && <div className="card mt-5 flex flex-wrap items-center justify-between gap-4 p-4"><div className="flex flex-wrap gap-2">{(user.role === "STUDENT" ? filters : [["all", "All postings"]]).map(([value,label]) => <button key={value} className={`rounded-full px-3 py-2 text-xs font-bold transition ${filter === value ? "bg-brand text-white" : "bg-stone-100 text-stone-600 hover:bg-gold-pale"}`} onClick={()=>setFilter(value)}>{label}</button>)}</div><input className="field max-w-sm" aria-label="Search assignments" placeholder="Search title or course..." value={query} onChange={e=>setQuery(e.target.value)} /></div>}
      <div className="mt-4 space-y-3">{visibleAssignments.map(assignment => {
        const submitted = Boolean(assignment.submissions?.length);
        return <Link key={assignment.id} to={`/assignments/${assignment.id}`} className="card group flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-gold p-5 transition hover:shadow-md"><div><p className="text-xs font-black uppercase tracking-wider text-brand">{assignment.course.courseCode} · {assignment.course.courseName}</p><h2 className="mt-1 font-bold group-hover:text-brand">{assignment.title}</h2><p className="mt-2 text-xs text-stone-500">Due {new Date(assignment.dueDate).toLocaleString()}</p></div><div className="flex items-center gap-3"><span className={`rounded-full px-3 py-1.5 text-xs font-bold ${user.role === "FACULTY" ? "bg-gold-pale text-stone-700" : submitted ? "bg-emerald-100 text-emerald-700" : "bg-brand-light text-brand"}`}>{user.role === "FACULTY" ? `${assignment._count?.submissions || 0} submitted` : submitted ? "Submitted" : "To do"}</span><span className="text-sm font-bold text-brand">Open →</span></div></Link>;
      })}</div>
      {!visibleAssignments.length && !error && <div className="card mt-5 p-8 text-center"><h2 className="font-bold">{assignments.length ? "No assignments match this view" : submittedOnly ? "No submissions recorded yet" : "No assignments available yet"}</h2><p className="mt-2 text-sm text-stone-500">{assignments.length ? "Try another filter or search term." : user.role === "FACULTY" ? "Post your first course assignment when instructions and the deadline are ready." : "New course assignments will appear here. Open a task to review instructions and submit your work."}</p></div>}
    </div>
  );
}

function AssignmentDetail({ user }) {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [file, setFile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ title:"", description:"", dueDate:"" });
  async function load() { try { const d = await api.assignment(id); setData(d); setForm({title:d.assignment.title,description:d.assignment.description,dueDate:new Date(d.assignment.dueDate).toISOString().slice(0,16)}); } catch(e) { setError(e.message); } }
  useEffect(() => { load(); }, [id]);
  async function submit(e) { e.preventDefault(); if(!file) return setError("Choose a file"); const f=new FormData(); f.append("file",file); try { await api.submitAssignment(id,f); setSuccess("Submission recorded"); setFile(null); load(); } catch(e) { setError(e.message); } }
  async function update(e) { e.preventDefault(); try { await api.updateAssignment(id,{title:form.title,description:form.description,dueDate:new Date(form.dueDate).toISOString()}); setEditing(false); setSuccess("Assignment updated"); load(); } catch(e) { setError(e.message); } }
  if (!data) return <div className="text-sm text-slate-500">{error || "Loading assignment..."}</div>;
  return (
    <div>
      <Link to="/assignments" className="text-sm font-bold text-brand">← Back to assignments</Link>
      <div className="relative mt-4 overflow-hidden rounded-2xl bg-brand p-6 text-white md:p-8"><div className="absolute -right-10 -top-12 h-40 w-40 rounded-full border-[20px] border-white/5" /><div className="relative"><p className="text-xs font-black uppercase tracking-wider text-rose-100">{data.assignment.course.courseCode} · {data.assignment.course.courseName}</p><h1 className="mt-2 text-3xl font-black">{data.assignment.title}</h1><p className="mt-3 max-w-3xl text-sm leading-7 text-rose-100">{data.assignment.description}</p><div className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm"><span aria-hidden="true">◷</span><span className="font-semibold">Deadline: {new Date(data.assignment.dueDate).toLocaleString()}</span></div></div></div>
      <ErrorBox message={error} /><div className="mt-4">{success && <div className="alert-success">{success}</div>}</div>
      {user.role === "FACULTY" && !editing && <button className="btn-secondary mt-5" onClick={()=>setEditing(true)}>Edit assignment</button>}
      {editing && <form onSubmit={update} className="card mt-5 grid gap-4 p-5"><div><label className="label">Title</label><input className="field" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required /></div><div><label className="label">Description</label><textarea className="field min-h-28" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} required /></div><div><label className="label">Deadline</label><input className="field" type="datetime-local" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})} required /></div><div className="flex gap-2"><button className="btn-primary">Save changes</button><button type="button" className="btn-secondary" onClick={()=>setEditing(false)}>Cancel</button></div></form>}
      {user.role === "STUDENT" && <section className="card mt-6 border-l-4 border-l-gold p-5"><h2 className="text-lg font-bold">My submission</h2><p className="mt-1 text-sm text-stone-500">Submit your completed file, then confirm the recorded status below.</p>{data.submission ? <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4"><div><p className="font-semibold text-emerald-800">Submission recorded</p><p className="mt-1 text-sm text-stone-600">{data.submission.fileName}</p><p className="mt-1 text-xs text-stone-500">Submitted {new Date(data.submission.submittedAt).toLocaleString()}</p></div><span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">Submitted</span></div> : <form onSubmit={submit} className="mt-4"><label className="label">Choose a submission file</label><input className="field" type="file" onChange={e=>setFile(e.target.files[0])} accept=".pdf,.doc,.docx,.txt,.zip" required /><p className="mt-2 text-xs text-stone-500">Accepted: PDF, Word, TXT, or ZIP files up to 20 MB. One submission is recorded per assignment in this prototype.</p><button className="btn-primary mt-4">Submit assignment</button></form>}</section>}
    </div>
  );
}

function Profile({ user, setUser }) {
  const [form, setForm] = useState({ name:user.name, email:user.email });
  const [password, setPassword] = useState({ currentPassword:"", newPassword:"" });
  const [message,setMessage]=useState(""); const [error,setError]=useState("");
  async function updateProfile(e){e.preventDefault();setError("");setMessage("");try{const d=await api.profile(form);setUser(d.user);setMessage("Profile updated");}catch(e){setError(e.message)}}
  async function changePassword(e){e.preventDefault();setError("");setMessage("");try{await api.password(password);setPassword({currentPassword:"",newPassword:""});setMessage("Password changed");}catch(e){setError(e.message)}}
  return (
    <div>
      <h1 className="text-3xl font-bold">Profile</h1>
      <ErrorBox message={error} /><div className="mt-4">{message&&<div className="alert-success">{message}</div>}</div>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <form onSubmit={updateProfile} className="card p-5"><h2 className="font-bold">Personal information</h2><div className="mt-4"><label className="label">Full name</label><input className="field" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div><div className="mt-4"><label className="label">Email address</label><input className="field" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></div><button className="btn-primary mt-5">Save profile</button></form>
        <form onSubmit={changePassword} className="card p-5"><h2 className="font-bold">Change password</h2><div className="mt-4"><label className="label">Current password</label><input className="field" type="password" value={password.currentPassword} onChange={e=>setPassword({...password,currentPassword:e.target.value})} /></div><div className="mt-4"><label className="label">New password</label><input className="field" type="password" minLength={8} value={password.newPassword} onChange={e=>setPassword({...password,newPassword:e.target.value})} /></div><button className="btn-primary mt-5">Change password</button></form>
      </div>
    </div>
  );
}

function Grades() {
  return <div><h1 className="text-3xl font-bold">Grade Management</h1><div className="card mt-6 p-10 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-2xl">—</div><h2 className="mt-5 text-xl font-bold">Not Yet Available</h2><p className="mt-2 text-sm text-slate-500">Grade Recording and Viewing is planned for future development.</p></div></div>;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  useEffect(() => { api.me().then(d=>setUser(d.user)).catch(()=>setUser(null)).finally(()=>setChecking(false)); }, []);
  if (checking) return <div className="grid min-h-screen place-items-center text-sm text-slate-500">Loading IskoCentral...</div>;
  const withShell = (node) => user ? <Shell user={user} setUser={setUser}>{node}</Shell> : <Navigate to="/login" replace />;
  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Welcome />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage setUser={setUser} />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage register setUser={setUser} />} />
      <Route path="/dashboard" element={withShell(<Dashboard user={user} />)} />
      <Route path="/courses" element={withShell(<Courses user={user} />)} />
      <Route path="/courses/:id" element={withShell(<CourseDetail user={user} />)} />
      <Route path="/assignments" element={withShell(<Assignments user={user} />)} />
      <Route path="/submissions" element={user?.role === "STUDENT" ? withShell(<Assignments user={user} submittedOnly />) : <Navigate to="/dashboard" replace />} />
      <Route path="/assignments/:id" element={withShell(<AssignmentDetail user={user} />)} />
      <Route path="/profile" element={withShell(<Profile user={user} setUser={setUser} />)} />
      <Route path="/grades" element={withShell(<Grades />)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
