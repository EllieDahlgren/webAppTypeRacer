import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { parseApiError } from "../api/errors";
import type { ParsedError } from "../api/errors";
import FormField from "../components/FormField";
import { useAuthStore } from "../store/authStore";

export default function RegisterPage() {
  const register = useAuthStore((s) => s.register);
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<ParsedError | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await register({ username, email, password });
      navigate("/");
    } catch (err) {
      setError(parseApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main style={{ maxWidth: 360, margin: "3rem auto", padding: "0 1rem" }}>
      <h1>Create account</h1>
      <form onSubmit={handleSubmit}>
        <FormField
          id="username"
          label="Username"
          value={username}
          onChange={setUsername}
          errors={error?.fields.username}
          autoComplete="username"
        />
        <FormField
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          errors={error?.fields.email}
          autoComplete="email"
        />
        <FormField
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          errors={error?.fields.password}
          autoComplete="new-password"
        />
        {error && (
          <p role="alert" style={{ color: "#d64545" }}>
            {error.message}
          </p>
        )}
        <button type="submit" disabled={submitting}>
          {submitting ? "Creating..." : "Register"}
        </button>
      </form>
      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </main>
  );
}
