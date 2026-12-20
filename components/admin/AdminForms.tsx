"use client";

import { useActionState } from "react";
import { addAdminAction, changePasswordAction, removeAdmin, type FormState } from "@/app/(admin)/admin/actions";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

function Alert({ state }: { state: FormState }) {
  if (!state) return null;
  if (state.error) return <div className="alert alert-danger">{state.error}</div>;
  if (state.ok) return <div className="alert alert-success">{state.ok}</div>;
  return null;
}

export function ChangePasswordForm({ min }: { min: number }) {
  const [state, action, pending] = useActionState(changePasswordAction, null);
  return (
    <form action={action}>
      <div className="card-body">
        <Alert state={state} />
        <div className="mb-3">
          <label className="form-label" htmlFor="current">Current password</label>
          <input id="current" name="current" type="password" className="form-control" autoComplete="current-password" required />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="next">New password</label>
          <input id="next" name="next" type="password" className="form-control" autoComplete="new-password" minLength={min} required />
          <small className="form-hint">At least {min} characters.</small>
        </div>
        <div>
          <label className="form-label" htmlFor="confirm">New password again</label>
          <input id="confirm" name="confirm" type="password" className="form-control" autoComplete="new-password" minLength={min} required />
        </div>
      </div>
      <div className="card-footer text-end">
        <button className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : "Change password"}</button>
      </div>
    </form>
  );
}

export function AddAdminForm({ min }: { min: number }) {
  const [state, action, pending] = useActionState(addAdminAction, null);
  return (
    <form action={action}>
      <div className="card-body">
        <Alert state={state} />
        <div className="mb-3">
          <label className="form-label" htmlFor="a-name">Name</label>
          <input id="a-name" name="name" className="form-control" maxLength={80} placeholder="e.g. Ahmed" defaultValue={state?.values?.name} />
        </div>
        <div className="mb-3">
          <label className="form-label required" htmlFor="a-user">Username</label>
          <input id="a-user" name="username" className="form-control" autoComplete="off" pattern="[A-Za-z0-9._\-]{3,40}" required defaultValue={state?.values?.username} />
          <small className="form-hint">3–40 letters, numbers, dot, dash or underscore.</small>
        </div>
        <div>
          <label className="form-label required" htmlFor="a-pass">Password</label>
          <input id="a-pass" name="password" type="password" className="form-control" autoComplete="new-password" minLength={min} required />
        </div>
      </div>
      <div className="card-footer text-end">
        <button className="btn btn-primary" disabled={pending}>{pending ? "Adding…" : "Add admin"}</button>
      </div>
    </form>
  );
}

export function RemoveAdminButton({ id, username }: { id: string; username: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      className="btn btn-sm btn-outline-danger"
      disabled={pending}
      onClick={() =>
        confirm(`Remove admin "${username}"? They will be logged out at once.`) &&
        start(async () => {
          const res = await removeAdmin(id);
          if (!res.ok) alert(res.error);
          router.refresh();
        })
      }
    >
      Remove
    </button>
  );
}
