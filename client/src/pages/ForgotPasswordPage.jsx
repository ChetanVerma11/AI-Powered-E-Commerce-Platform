import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import api from '../services/api';

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [doneMsg, setDoneMsg] = useState('');
  const [devToken, setDevToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetDone, setResetDone] = useState(false);
  const [error, setError] = useState('');

  const handleRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setDoneMsg(data.message);
      if (data.devResetToken) setDevToken(data.devResetToken);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to process request.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/reset-password', { token: devToken, password: newPassword });
      setDoneMsg(data.message);
      setResetDone(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-8 shadow-card">
        <Link to="/login" className="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink">
          <ArrowLeft size={14} />
          Back to Sign in
        </Link>

        <h1 className="text-2xl font-semibold tracking-tight text-ink">Reset password</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Enter your registered email to request a password reset link.
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-[#FECDCA] bg-danger-soft px-3.5 py-2.5 text-xs text-danger">
            {error}
          </div>
        )}

        {doneMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-accent-border bg-accent-soft px-3.5 py-3 text-xs text-accent">
            <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
            <span>{doneMsg}</span>
          </div>
        )}

        {!devToken && !resetDone && (
          <form onSubmit={handleRequest} className="mt-5 space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field"
            />
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Sending...' : 'Request Reset Link'}
            </button>
          </form>
        )}

        {devToken && !resetDone && (
          <form onSubmit={handleReset} className="mt-5 space-y-3 border-t border-line pt-4">
            <p className="text-xs text-ink-muted">
              Dev mode token issued. Enter a new password to complete reset:
            </p>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 6 chars)"
              className="input-field"
            />
            <button type="submit" disabled={loading} className="btn-accent w-full">
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}

        {resetDone && (
          <Link to="/login" className="btn-primary mt-5 w-full">
            Continue to Sign in
          </Link>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
