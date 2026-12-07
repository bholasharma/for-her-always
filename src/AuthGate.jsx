
import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { Moon, Heart } from "lucide-react";

export default function AuthGate({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => setSession(session)
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function login(e) {
    e.preventDefault();
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password
    });

    if (error) setError(error.message);
  }

  if (loading) return <div className="auth-screen">Opening your universe...</div>;

  if (session) return children;

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <Moon size={45} />
        <p>A PRIVATE LITTLE UNIVERSE</p>
        <h1>For Her, <em>Always.</em></h1>
        <p>Somewhere in this universe, there's a place just for us.</p>

        <form onSubmit={login}>
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          {error && <p className="auth-error">{error}</p>}

          <button type="submit">
            Enter our universe <Heart size={15} />
          </button>
        </form>
        <small>ONLY FOR TWO PEOPLE ♡</small>
      </div>
    </div>
  );
}
