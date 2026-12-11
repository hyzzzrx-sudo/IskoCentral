import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { api } from "./api";

function Logo({ compact = false }) {
  return (
    <Link to="/" className="flex items-center gap-2 font-bold text-slate-900">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-lg text-white">I</span>
      {!compact && <span className="text-lg">Isko<span className="text-blue-600">Central</span></span>}
    </Link>
  );
}

function ErrorBox({ message }) {
  return message ? <div className="alert-error">{message}</div> : null;
}

function Welcome() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_right,_#dbeafe,_transparent_35%),linear-gradient(135deg,_#f8fafc,_#eff6ff)]">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <div className="flex gap-2">
          <Link className="btn-secondary" to="/login">Sign in</Link>
          <Link className="btn-primary" to="/register">Create account</Link>
        </div>
      </nav>
      <section className="mx-auto grid min-h-[75vh] max-w-6xl items-center gap-10 px-5 py-12 md:grid-cols-[1.15fr_.85fr]">
        <div>
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-blue-600">Academic learning workspace</p>
          <h1 className="max-w-3xl text-5xl font-black leading-tight text-slate-950 md:text-6xl">Learning organized. Progress visible.</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">A focused LMS prototype for courses, learning materials, assignments, and submissions.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link className="btn-primary px-6 py-3" to="/register">Get started</Link><Link className="btn-secondary px-6 py-3" to="/login">Faculty or student login</Link></div>
        </div>
        <div className="card overflow-hidden p-3">
          <div className="rounded-xl bg-slate-950 p-5 text-white">
            <div className="flex justify-between"><span className="text-sm font-semibold text-slate-300">Course overview</span><span className="rounded-full bg-emerald-400/15 px-2 py-1 text-xs text-emerald-300">Active</span></div>
            <h2 className="mt-8 text-2xl font-bold">IT-PM301</h2><p className="mt-1 text-slate-400">Project Management</p>
            <div className="mt-8 grid grid-cols-3 gap-3">{[["Materials","12"],["Assignments","4"],["Submissions","1"]].map(([k,v]) => <div key={k} className="rounded-lg bg-white/5 p-3"><p className="text-xl font-bold">{v}</p><p className="mt-1 text-xs text-slate-400">{k}</p></div>)}</div>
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
      <div className="hidden bg-blue-700 p-10 text-white md:flex md:flex-col md:justify-between">
        <Logo />
        <div className="max-w-md"><p className="text-4xl font-bold leading-tight">Your courses and assignments, in one place.</p><p className="mt-5 text-blue-100">Access learning resources and track submission progress securely.</p></div>
        <p className="text-sm text-blue-200">IskoCentral Academic Prototype</p>
      </div>
      <div className="flex items-center justify-center px-5 py-10">
        <form onSubmit={submit} className="card w-full max-w-md p-7">
          <div className="mb-6 md:hidden"><Logo /></div>
          <h1 className="text-2xl font-bold text-slate-950">{register ? "Create your account" : "Welcome back"}</h1>
          <p className="mt-1 text-sm text-slate-500">{register ? "Register as a student or faculty member." : "Sign in to your IskoCentral account."}</p>
          <div className="mt-6 space-y-4">
            {register && <div><label className="label">Full name</label><input className="field" value={form.name} onChange={e => setForm({...form, name:e.target.value})} required /></div>}
            <div><label className="label">Email address</label><input className="field" type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} required /></div>
            <div><label className="label">Password</label><input className="field" type="password" value={form.password} onChange={e => setForm({...form, password:e.target.value})} required minLength={register ? 8 : 1} /></div>
            {register && <div><label className="label">Account role</label><select className="field" value={form.role} onChange={e => setForm({...form, role:e.target.value})}><option value="STUDENT">Student</option><option value="FACULTY">Faculty</option></select></div>}
            {register && form.role === "FACULTY" && <div><label className="label">Faculty registration code</label><input className="field" value={form.facultyCode} onChange={e => setForm({...form, facultyCode:e.target.value})} required /></div>}
            <ErrorBox message={error} />
            <button className="btn-primary w-full" disabled={loading}>{loading ? "Please wait..." : register ? "Create account" : "Sign in"}</button>
          </div>
          <p className="mt-5 text-center text-sm text-slate-500">{register ? "Already registered?" : "New to IskoCentral?"} <Link className="font-semibold text-blue-600" to={register ? "/login" : "/register"}>{register ? "Sign in" : "Create account"}</Link></p>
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
    ["Dashboard", "/dashboard"], ["Courses", "/courses"],
    ["Assignments", "/assignments"], ["Profile", "/profile"],
    ["Grade Management", "/grades"]
  ];
  return (
    <div className="min-h-screen bg-slate-50">
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 border-r border-slate-200 bg-white p-4 transition md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-2"><Logo /><button className="md:hidden" onClick={() => setOpen(false)}>×</button></div>
        <nav className="mt-8 space-y-1">{items.map(([label, to]) => <Link key={to} to={to} onClick={() => setOpen(false)} className="flex rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-blue-700">{label}</Link>)}</nav>
        <div className="absolute bottom-4 left-4 right-4 border-t border-slate-200 pt-4"><p className="truncate px-3 text-sm font-bold">{user.name}</p><p className="px-3 text-xs capitalize text-slate-500">{user.role.toLowerCase()}</p><button onClick={logout} className="mt-3 w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50">Sign out</button></div>
      </aside>
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur md:ml-64 md:px-8"><button className="btn-secondary md:hidden" onClick={() => setOpen(true)}>Menu</button><p className="hidden text-sm font-semibold text-slate-500 md:block">Academic workspace</p><span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">{user.role}</span></header>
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
  return (
    <div>
      <div className="mb-7"><p className="text-sm font-semibold text-blue-600">{user.role === "FACULTY" ? "Faculty dashboard" : "Student dashboard"}</p><h1 className="mt-1 text-3xl font-bold">Good day, {user.name.split(" ")[0]}</h1></div>
      <ErrorBox message={error} />
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <Stat label={user.role === "FACULTY" ? "My courses" : "Enrolled courses"} value={data.courses.length} />
        <Stat label="Assignments" value={data.assignments.length} />
        <Stat label="Development status" value="80%*" />
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_.6fr]">
        <section className="card p-5"><div className="flex items-center justify-between"><h2 className="font-bold">Courses</h2><Link className="text-sm font-semibold text-blue-600" to="/courses">View all</Link></div><div className="mt-4 space-y-3">{data.courses.slice(0,4).map(c => <Link key={c.id} to={`/courses/${c.id}`} className="flex items-center justify-between rounded-xl border border-slate-200 p-4 hover:border-blue-300"><div><p className="font-bold">{c.courseCode}</p><p className="mt-1 text-sm text-slate-500">{c.courseName}</p></div><span className="text-slate-400">→</span></Link>)}</div></section>
        <section className="card p-5"><h2 className="font-bold">Upcoming work</h2><div className="mt-4 space-y-3">{data.assignments.slice(0,4).map(a => <Link key={a.id} to={`/assignments/${a.id}`} className="block border-b border-slate-100 pb-3 last:border-0"><p className="text-sm font-semibold">{a.title}</p><p className="mt-1 text-xs text-slate-500">Due {new Date(a.dueDate).toLocaleDateString()}</p></Link>)}</div></section>
      </div>
      <p className="mt-5 text-xs text-slate-400">*Assignment module reporting baseline for academic progress documentation.</p>
    </div>
  );
}

function Stat({ label, value }) {
  return <div className="card p-5"><p className="text-sm font-semibold text-slate-500">{label}</p><p className="mt-2 text-3xl font-black text-slate-950">{value}</p></div>;
}

function Courses({ user }) {
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ courseCode: "", courseName: "", description: "" });
  async function load() { try { setCourses((await api.courses()).courses); } catch(e) { setError(e.message); } }
  useEffect(() => { load(); }, []);
  async function create(e) {
    e.preventDefault();
    try { await api.createCourse(form); setForm({ courseCode:"", courseName:"", description:"" }); setShowCreate(false); load(); } catch(e) { setError(e.message); }
  }
  return (
    <div>
      <div className="mb-6 flex items-end justify-between"><div><p className="text-sm font-semibold text-blue-600">Learning resources</p><h1 className="mt-1 text-3xl font-bold">Courses</h1></div>{user.role === "FACULTY" && <button className="btn-primary" onClick={() => setShowCreate(!showCreate)}>Create course</button>}</div>
      <ErrorBox message={error} />
      {showCreate && <form onSubmit={create} className="card mt-5 grid gap-4 p-5 md:grid-cols-2"><div><label className="label">Course code</label><input className="field" value={form.courseCode} onChange={e=>setForm({...form,courseCode:e.target.value})} required /></div><div><label className="label">Course name</label><input className="field" value={form.courseName} onChange={e=>setForm({...form,courseName:e.target.value})} required /></div><div className="md:col-span-2"><label className="label">Description</label><textarea className="field min-h-24" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} /></div><div className="md:col-span-2"><button className="btn-primary">Save course</button></div></form>}
      <div className="mt-6 grid gap-4 md:grid-cols-2">{courses.map(c => <Link key={c.id} to={`/courses/${c.id}`} className="card p-5 transition hover:-translate-y-0.5 hover:border-blue-200"><div className="flex items-start justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-blue-600">{c.courseCode}</p><h2 className="mt-2 text-lg font-bold">{c.courseName}</h2></div><span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-bold text-slate-500">{c._count?.materials || c._count?.materials === 0 ? `${c._count.materials} files` : "Course"}</span></div><p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">{c.description}</p></Link>)}</div>
      {!courses.length && !error && <div className="card mt-6 p-8 text-center text-sm text-slate-500">No courses available.</div>}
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
      <Link to="/courses" className="text-sm font-semibold text-blue-600">← Back to courses</Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wider text-blue-600">{course.courseCode}</p><h1 className="mt-1 text-3xl font-bold">{course.courseName}</h1><p className="mt-2 max-w-2xl text-sm text-slate-500">{course.description}</p></div>{user.role === "FACULTY" && <button className="btn-secondary" onClick={()=>{setCourseForm({courseCode:course.courseCode,courseName:course.courseName,description:course.description});setEditing(!editing)}}>Edit course</button>}</div>
      <ErrorBox message={error} /><div className="mt-4">{success && <div className="alert-success">{success}</div>}</div>
      {editing && <form onSubmit={updateCourse} className="card mt-5 grid gap-4 p-5 md:grid-cols-2"><div><label className="label">Course code</label><input className="field" value={courseForm.courseCode} onChange={e=>setCourseForm({...courseForm,courseCode:e.target.value})} required /></div><div><label className="label">Course name</label><input className="field" value={courseForm.courseName} onChange={e=>setCourseForm({...courseForm,courseName:e.target.value})} required /></div><div className="md:col-span-2"><label className="label">Description</label><textarea className="field" value={courseForm.description} onChange={e=>setCourseForm({...courseForm,description:e.target.value})} required /></div><div className="flex gap-2 md:col-span-2"><button className="btn-primary">Save course</button><button type="button" className="btn-secondary" onClick={()=>setEditing(false)}>Cancel</button></div></form>}
      {user.role === "FACULTY" && <form onSubmit={uploadMaterial} className="card mt-6 p-5"><h2 className="font-bold">Upload course material</h2><div className="mt-4 grid gap-4 md:grid-cols-2"><div><label className="label">Title</label><input className="field" value={upload.title} onChange={e=>setUpload({...upload,title:e.target.value})} required /></div><div><label className="label">File</label><input className="field" type="file" onChange={e=>setUpload({...upload,file:e.target.files[0]})} accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx" /></div><div className="md:col-span-2"><label className="label">Description</label><textarea className="field" value={upload.description} onChange={e=>setUpload({...upload,description:e.target.value})} /></div></div><button className="btn-primary mt-4">Upload material</button></form>}
      <section className="card mt-6 p-5"><h2 className="font-bold">Learning materials</h2><div className="mt-4 space-y-3">{course.materials.map(m => <div key={m.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-4"><div><p className="font-semibold">{m.title}</p><p className="mt-1 text-xs text-slate-500">{m.fileName}</p></div><div className="flex gap-2"><a className="btn-secondary" href={`http://localhost:5000/api/courses/${id}/materials/${m.id}/download`} target="_blank" rel="noreferrer">Download</a>{user.role === "FACULTY" && <button className="btn border border-red-200 text-red-600 hover:bg-red-50" onClick={()=>removeMaterial(m.id)}>Delete</button>}</div></div>)}</div>{!course.materials.length && <p className="mt-4 text-sm text-slate-500">No materials uploaded.</p>}</section>
    </div>
  );
}

function Assignments({ user }) {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ courseId:"", title:"", description:"", dueDate:"" });
  async function load() { try { setAssignments((await api.assignments()).assignments); } catch(e) { setError(e.message); } }
  useEffect(() => { load(); api.courses().then(d=>setCourses(d.courses)).catch(()=>{}); }, []);
  async function create(e) {
    e.preventDefault();
    try { await api.createAssignment({...form, courseId:Number(form.courseId), dueDate:new Date(form.dueDate).toISOString()}); setShowCreate(false); setForm({courseId:"",title:"",description:"",dueDate:""}); load(); } catch(e) { setError(e.message); }
  }
  return (
    <div>
      <div className="mb-6 flex items-end justify-between"><div><p className="text-sm font-semibold text-blue-600">Assignment workspace</p><h1 className="mt-1 text-3xl font-bold">Assignments</h1></div>{user.role === "FACULTY" && <button className="btn-primary" onClick={()=>setShowCreate(!showCreate)}>Create assignment</button>}</div>
      <ErrorBox message={error} />
      {showCreate && <form onSubmit={create} className="card mt-5 grid gap-4 p-5 md:grid-cols-2"><div><label className="label">Course</label><select className="field" value={form.courseId} onChange={e=>setForm({...form,courseId:e.target.value})} required><option value="">Select course</option>{courses.map(c=><option key={c.id} value={c.id}>{c.courseCode} — {c.courseName}</option>)}</select></div><div><label className="label">Deadline</label><input className="field" type="datetime-local" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})} required /></div><div className="md:col-span-2"><label className="label">Title</label><input className="field" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required /></div><div className="md:col-span-2"><label className="label">Description</label><textarea className="field min-h-28" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} required /></div><div className="md:col-span-2"><button className="btn-primary">Post assignment</button></div></form>}
      <div className="mt-6 space-y-3">{assignments.map(a => <Link key={a.id} to={`/assignments/${a.id}`} className="card flex items-center justify-between p-5"><div><p className="text-xs font-bold text-blue-600">{a.course.courseCode}</p><h2 className="mt-1 font-bold">{a.title}</h2><p className="mt-1 text-xs text-slate-500">Due {new Date(a.dueDate).toLocaleString()}</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${a.submissions?.length ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{a.submissions ? (a.submissions.length ? "Submitted" : "Pending") : `${a._count?.submissions || 0} submissions`}</span></Link>)}</div>
      {!assignments.length && !error && <div className="card mt-6 p-8 text-center text-sm text-slate-500">No assignments available.</div>}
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
      <Link to="/assignments" className="text-sm font-semibold text-blue-600">← Back to assignments</Link>
      <div className="card mt-4 p-6"><p className="text-xs font-bold uppercase text-blue-600">{data.assignment.course.courseCode}</p><h1 className="mt-2 text-3xl font-bold">{data.assignment.title}</h1><p className="mt-3 text-sm leading-7 text-slate-600">{data.assignment.description}</p><p className="mt-5 text-sm font-semibold">Deadline: {new Date(data.assignment.dueDate).toLocaleString()}</p></div>
      <ErrorBox message={error} /><div className="mt-4">{success && <div className="alert-success">{success}</div>}</div>
      {user.role === "FACULTY" && !editing && <button className="btn-secondary mt-5" onClick={()=>setEditing(true)}>Edit assignment</button>}
      {editing && <form onSubmit={update} className="card mt-5 grid gap-4 p-5"><div><label className="label">Title</label><input className="field" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required /></div><div><label className="label">Description</label><textarea className="field min-h-28" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} required /></div><div><label className="label">Deadline</label><input className="field" type="datetime-local" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})} required /></div><div className="flex gap-2"><button className="btn-primary">Save changes</button><button type="button" className="btn-secondary" onClick={()=>setEditing(false)}>Cancel</button></div></form>}
      {user.role === "STUDENT" && <section className="card mt-6 p-5"><h2 className="font-bold">My submission</h2>{data.submission ? <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4"><p className="font-semibold text-emerald-800">Submitted</p><p className="mt-1 text-sm text-slate-600">{data.submission.fileName}</p><p className="mt-1 text-xs text-slate-500">{new Date(data.submission.submittedAt).toLocaleString()}</p></div> : <form onSubmit={submit} className="mt-4"><label className="label">Submission file</label><input className="field" type="file" onChange={e=>setFile(e.target.files[0])} accept=".pdf,.doc,.docx,.txt,.zip" /><button className="btn-primary mt-4">Submit assignment</button></form>}</section>}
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
      <Route path="/assignments/:id" element={withShell(<AssignmentDetail user={user} />)} />
      <Route path="/profile" element={withShell(<Profile user={user} setUser={setUser} />)} />
      <Route path="/grades" element={withShell(<Grades />)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
