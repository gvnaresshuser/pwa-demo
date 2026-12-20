import { useEffect, useState } from "react";
import { Link, Routes, Route, useNavigate } from "react-router-dom";
import api from "./api";

function Header() {
  return <header className="header"><Link className="brand" to="/">PWA NeonDB Demo</Link>
    <nav><Link to="/">Customer</Link><Link to="/admin">Admin</Link></nav></header>;
}

function Customer() {
  const [records, setRecords] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/records").then(r => setRecords(r.data)).catch(() => setError("Unable to load data. Check that the backend is running."));
  }, []);
  return <main className="container">
    <section className="hero"><span className="eyebrow">PROGRESSIVE WEB APP</span>
      <h1>Welcome!</h1><p>This customer page displays live information stored in your NeonDB PostgreSQL database.</p>
      <span className="live">● Connected through backend API</span></section>
    <h2>Information</h2>{error && <p className="error">{error}</p>}
    <div className="record-grid">{records.map(item => <article className="record" key={item.id}>
      <span className="category">{item.category || "General"}</span><h3>{item.title}</h3>
      <p>{item.description}</p><small>Record #{item.id}</small>
    </article>)}</div>
    {!records.length && !error && <p>Loading records...</p>}
  </main>;
}

function Admin() {
  const navigate = useNavigate();
  const [token, setToken] = useState(sessionStorage.getItem("pwa_admin_token"));
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", category: "" });
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    try { const r = await api.get("/records"); setRecords(r.data); }
    catch { setError("Could not load records."); }
  }
  useEffect(() => { if (token) load(); }, [token]);

  async function login(e) {
    e.preventDefault(); setError("");
    try {
      const r = await api.post("/admin/login", { username, password });
      sessionStorage.setItem("pwa_admin_token", r.data.token);
      setToken(r.data.token); setPassword("");
    } catch { setError("Login failed. Check your credentials."); }
  }
  function logout() {
    sessionStorage.removeItem("pwa_admin_token"); setToken(null); setRecords([]);
  }
  async function save(e) {
    e.preventDefault(); setError(""); setMessage("");
    try {
      if (editing) await api.put(`/records/${editing}`, form);
      else await api.post("/records", form);
      setForm({ title: "", description: "", category: "" }); setEditing(null);
      setMessage("Record saved successfully."); await load();
    } catch (err) { setError(err.response?.data?.message || "Save failed."); }
  }
  function edit(item) {
    setEditing(item.id);
    setForm({ title: item.title, description: item.description || "", category: item.category || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function remove(id) {
    if (!window.confirm("Delete this record?")) return;
    try { await api.delete(`/records/${id}`); setMessage("Record deleted."); await load(); }
    catch { setError("Delete failed."); }
  }

  if (!token) return <main className="container narrow"><section className="panel">
    <h1>Admin Login</h1><p>Sign in to manage the customer information.</p>
    <form onSubmit={login} className="form">
      <label>Username<input value={username} onChange={e => setUsername(e.target.value)} required /></label>
      <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
      <button>Login</button>
    </form>{error && <p className="error">{error}</p>}
    <small>Demo credentials are configured in backend/.env.</small>
  </section></main>;

  return <main className="container">
    <div className="admin-heading"><div><span className="eyebrow">CONTROL PANEL</span><h1>Admin Dashboard</h1></div><button className="secondary" onClick={logout}>Logout</button></div>
    <section className="panel">
      <h2>{editing ? "Edit record" : "Add new record"}</h2>
      <form className="form" onSubmit={save}>
        <label>Title<input value={form.title} onChange={e => setForm({...form, title:e.target.value})} required maxLength="150" /></label>
        <label>Description<textarea rows="3" value={form.description} onChange={e => setForm({...form, description:e.target.value})} /></label>
        <label>Category<input value={form.category} onChange={e => setForm({...form, category:e.target.value})} maxLength="80" /></label>
        <div className="actions"><button>{editing ? "Update record" : "Add record"}</button>
          {editing && <button type="button" className="secondary" onClick={() => {setEditing(null);setForm({title:"",description:"",category:""});}}>Cancel</button>}</div>
      </form>{message && <p className="success">{message}</p>}{error && <p className="error">{error}</p>}
    </section>
    <section className="panel"><h2>Manage records ({records.length})</h2>
      <div className="table-wrap"><table><thead><tr><th>ID</th><th>Title</th><th>Category</th><th>Actions</th></tr></thead>
        <tbody>{records.map(item => <tr key={item.id}><td>{item.id}</td><td>{item.title}</td><td>{item.category}</td>
          <td><div className="actions"><button className="small" onClick={() => edit(item)}>Edit</button><button className="small danger" onClick={() => remove(item.id)}>Delete</button></div></td>
        </tr>)}</tbody></table></div>
    </section>
  </main>;
}

export default function App() {
  return <><Header /><Routes><Route path="/" element={<Customer />} /><Route path="/admin" element={<Admin />} /></Routes>
    <footer>Demo application · React + PWA + Express + NeonDB</footer></>;
}