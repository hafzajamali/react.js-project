import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/authService.js";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try { await login(email, password); nav("/dashboard"); }
    catch (err) { setError(err.response?.data?.message || "Login failed. Try again."); }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-card anim-in">
        <div className="auth-brand">DebateAI</div>
        <h2 className="auth-title">Welcome back</h2>
        <p className="auth-sub">Sign in to continue your practice.</p>
        {error && <div className="auth-error">{error}</div>}
        <form onSubmit={submit}>
          <div className="field">
            <label>Email</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          <button type="submit" className="btn-primary full" disabled={loading}>
            {loading ? "Signing in…" : "Sign In →"}
          </button>
        </form>
        <div className="auth-switch">No account? <Link to="/register">Create one</Link></div>
      </div>
    </div>
  );
}
