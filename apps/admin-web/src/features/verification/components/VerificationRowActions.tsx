"use client";

import { useEffect, useRef } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/Button";

export interface VerificationRowActionsProps {
  verificationId: string;
  onApprove: (verificationId: string) => void;
  onReject: (verificationId: string) => void;
}

/**
 * Approve/reject actions for one pending verification row. Extracted as
 * its own component (rather than inline in `VerificationQueue`'s column
 * `render` callback, which runs inside the shared `Table` component and
 * can't use hooks) specifically to fix a focus-loss bug: approving or
 * rejecting makes this action disappear entirely (the row moves out of
 * "pending"), and left unhandled that drops a keyboard user's focus to
 * `<body>` - same bug class, and same fix pattern (focus the row instead),
 * as `RefundAction`.
 */
export function VerificationRowActions({ verificationId, onApprove, onReject }: VerificationRowActionsProps) {
  // Captured via a ref callback at render time, not read inside the
  // unmount cleanup below - by the time a cleanup effect runs on unmount,
  // a ref attached via the `ref` prop has already been reset to `null`
  // (confirmed the hard way while building `RefundAction`'s identical
  // fix), so the row must be captured while this component is still
  // mounted and held in a ref that outlives it.
  const rowRef = useRef<HTMLTableRowElement | null>(null);

  function captureRow(node: HTMLDivElement | null) {
    if (node) {
      const row = node.closest("tr");
      if (row) rowRef.current = row;
    }
  }

  useEffect(() => {
    return () => {
      const row = rowRef.current;
      if (row) {
        row.setAttribute("tabindex", "-1");
        row.focus();
      }
    };
    // Runs this cleanup once, when this row's action unmounts (the
    // approve/reject call succeeded and the row is no longer pending).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={captureRow} className="flex gap-2">
      <Button variant="primary" onClick={() => onApprove(verificationId)}>
        <Check size={14} />
        Approve
      </Button>
      <Button variant="danger" onClick={() => onReject(verificationId)}>
        <X size={14} />
        Reject
      </Button>
    </div>
  );
}
