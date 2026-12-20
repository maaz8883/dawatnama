"use client";

import { IconEye, IconEyeOff, IconLock, IconUser } from "@tabler/icons-react";
import { useActionState, useState } from "react";
import { loginAction, setupAction } from "@/app/(admin)/admin/actions";

function PasswordInput({ name, autoComplete, minLength, id }: { name: string; autoComplete: string; minLength?: number; id: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="input-group input-group-flat">
      <span className="input-group-text"><IconLock size={18} /></span>
      <input id={id} name={name} type={show ? "text" : "password"} className="form-control" autoComplete={autoComplete} minLength={minLength} required />
      <span className="input-group-text">
        <button type="button" className="link-secondary border-0 bg-transparent p-0" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}>
          {show ? <IconEyeOff size={18} /> : <IconEye size={18} />}
        </button>
      </span>
    </div>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} autoComplete="on" noValidate={false}>
      <input type="hidden" name="next" value={next} />
      {state?.error && <div className="alert alert-danger">{state.error}</div>}
      <div className="mb-3">
        <label className="form-label" htmlFor="username">Username</label>
        <div className="input-group input-group-flat">
          <span className="input-group-text"><IconUser size={18} /></span>
          <input id="username" name="username" className="form-control" autoComplete="username" autoCapitalize="none" spellCheck={false} required autoFocus defaultValue={state?.values?.username} />
        </div>
      </div>
      <div className="mb-2">
        <label className="form-label" htmlFor="password">Password</label>
        <PasswordInput id="password" name="password" autoComplete="current-password" />
      </div>
      <div className="form-footer">
        <button type="submit" className="btn btn-primary w-100" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      </div>
    </form>
  );
}

export function SetupForm({ min }: { min: number }) {
  const [state, action, pending] = useActionState(setupAction, null);
  return (
    <form action={action}>
      {state?.error && <div className="alert alert-danger">{state.error}</div>}
      <div className="mb-3">
        <label className="form-label" htmlFor="key">Setup key</label>
        <input id="key" name="key" type="password" className="form-control" autoComplete="off" required />
        <small className="form-hint">The setup key you saved in the database (or ADMIN_SETUP_KEY in the hosting settings).</small>
      </div>
      <div className="mb-3">
        <label className="form-label" htmlFor="name">Your name</label>
        <input id="name" name="name" className="form-control" maxLength={80} defaultValue={state?.values?.name} />
      </div>
      <div className="mb-3">
        <label className="form-label" htmlFor="username">Username</label>
        <input id="username" name="username" className="form-control" autoComplete="username" autoCapitalize="none" pattern="[A-Za-z0-9._\-]{3,40}" required defaultValue={state?.values?.username} />
      </div>
      <div className="mb-3">
        <label className="form-label" htmlFor="password">Password</label>
        <PasswordInput id="password" name="password" autoComplete="new-password" minLength={min} />
        <small className="form-hint">At least {min} characters.</small>
      </div>
      <div className="mb-2">
        <label className="form-label" htmlFor="confirm">Password again</label>
        <PasswordInput id="confirm" name="confirm" autoComplete="new-password" minLength={min} />
      </div>
      <div className="form-footer">
        <button type="submit" className="btn btn-primary w-100" disabled={pending}>{pending ? "Creating…" : "Create admin account"}</button>
      </div>
    </form>
  );
}
