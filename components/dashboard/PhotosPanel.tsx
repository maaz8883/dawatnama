"use client";
/* eslint-disable @next/next/no-img-element -- photos come from our own route, no optimiser on cPanel */

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { captionPhoto, deletePhoto, orderPhotos, uploadPhoto } from "@/app/(site)/dashboard/photo-actions";

const MAX = 12;

/** "Our Moments": the customer uploads, captions, orders and removes the photos in their gallery. */
export default function PhotosPanel({ invitationId, photos }: { invitationId: string; photos: { id: string; caption: string }[] | null }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [pending, start] = useTransition();
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  if (photos === null)
    return (
      <div className="step-box">
        <h2 className="panel-title">Photo gallery</h2>
        <p className="muted">Photo uploads are not switched on yet: the database needs db/migrations/009_photos.sql. Run it, then reload this page.</p>
      </div>
    );

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setError("");
    const list = [...files].slice(0, MAX - photos.length);
    for (let i = 0; i < list.length; i++) {
      setStatus(`Uploading ${i + 1} of ${list.length}…`);
      try {
        const f = await shrink(list[i]);
        const form = new FormData();
        form.append("photo", f);
        const res = await uploadPhoto(invitationId, form);
        if (!res.ok) {
          setError(res.error);
          break;
        }
      } catch {
        setError(`"${list[i].name}" could not be read. Please choose a JPG or PNG photo.`);
      }
    }
    setStatus("");
    if (input.current) input.current.value = "";
    router.refresh();
  };

  const move = (i: number, by: number) => {
    const ids = photos.map((p) => p.id);
    const j = i + by;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    start(async () => {
      await orderPhotos(invitationId, ids);
      router.refresh();
    });
  };

  return (
    <div className="step-box photos-panel" id="photos">
      <div className="replies-head">
        <h2 className="panel-title">
          Photo gallery <span className="muted">· {photos.length} of {MAX}</span>
        </h2>
        {photos.length < MAX && (
          <button className="btn btn-small" onClick={() => input.current?.click()} disabled={Boolean(status) || pending}>
            {status || "Add photos"}
          </button>
        )}
      </div>
      <p className="muted small">Shown as &ldquo;Our Moments&rdquo; in your invitation. Guests swipe through them; a short caption under each is optional.</p>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => add(e.target.files)} />
      {error && <p className="error">{error}</p>}
      {photos.length === 0 ? (
        <button type="button" className="photos-empty" onClick={() => input.current?.click()} disabled={Boolean(status)}>
          <b>Add your photos</b>
          <span>Engagement, nikah or family pictures, up to {MAX}. Leave it empty and the gallery stays hidden.</span>
        </button>
      ) : (
        <ul className="photos-grid">
          {photos.map((p, i) => (
            <li key={p.id}>
              <img src={`/photo/${p.id}`} alt={p.caption || `Photo ${i + 1}`} loading="lazy" />
              <input
                defaultValue={p.caption}
                maxLength={80}
                placeholder="Caption (optional)"
                aria-label={`Caption for photo ${i + 1}`}
                onBlur={(e) => {
                  if (e.target.value.trim() !== p.caption) start(async () => void (await captionPhoto(invitationId, p.id, e.target.value)));
                }}
              />
              <div className="photos-tools">
                <button className="link small" onClick={() => move(i, -1)} disabled={pending || i === 0} aria-label="Move earlier">
                  ←
                </button>
                <button className="link small" onClick={() => move(i, 1)} disabled={pending || i === photos.length - 1} aria-label="Move later">
                  →
                </button>
                <button
                  className="link small danger"
                  disabled={pending}
                  onClick={() => {
                    if (!confirm("Remove this photo?")) return;
                    start(async () => {
                      await deletePhoto(invitationId, p.id);
                      router.refresh();
                    });
                  }}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Redraws a photo at most 1600 px on its long side as a JPEG, so it uploads quickly. */
async function shrink(f: File): Promise<File> {
  const bmp = await createImageBitmap(f);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  const blob: Blob = await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("shrink"))), "image/jpeg", 0.84));
  return new File([blob], f.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
}
