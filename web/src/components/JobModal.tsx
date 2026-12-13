"use client";

type Props = {
  open: boolean;
  status: string;
  onClose: () => void;
};

export function JobModal({ open, status, onClose }: Props) {
  if (!open) return null;
  return (
    <div className="job-modal" role="dialog" aria-modal="true">
      <div className="job-modal-panel">
        <p className="job-status">{status}</p>
        <button type="button" className="btn-ghost" onClick={onClose}>
          閉じる
        </button>
      </div>
    </div>
  );
}
