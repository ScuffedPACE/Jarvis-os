import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import type { PendingAction } from '../../../shared/types';

interface ApprovalCardProps {
  action: PendingAction;
  onDecide: (decision: 'approve' | 'cancel') => Promise<void>;
}

/**
 * Approval gate for a consequential (simulated) action. The draft shown is
 * the server-stored payload; deciding calls the server, which records a
 * single-use decision. Nothing is ever actually sent.
 */
export function ApprovalCard({ action, onDecide }: ApprovalCardProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const decide = async (decision: 'approve' | 'cancel'): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      await onDecide(decision);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The decision could not be recorded.');
      setBusy(false);
    }
  };

  return (
    <div className="approval-overlay" role="dialog" aria-modal="true" aria-label="Approval required">
      <div className="approval-card">
        <h2>
          <ShieldAlert size={17} /> Approval required <span className="tag sim">Simulated</span>
        </h2>
        <p>
          JARVIS prepared this email draft. Approving records a <strong>simulated</strong> send —
          nothing leaves this machine. This request expires{' '}
          {new Date(action.expiresAt).toLocaleTimeString()}.
        </p>
        <div className="draft">
          <div>
            <strong>To:</strong> {action.payload.to}
          </div>
          <div>
            <strong>Subject:</strong> {action.payload.subject}
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid var(--line)' }} />
          {action.payload.body}
        </div>
        {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
        <div className="approval-actions">
          <button type="button" className="btn" disabled={busy} onClick={() => void decide('cancel')}>
            Cancel
          </button>
          <button
            type="button"
            className="btn primary"
            disabled={busy}
            onClick={() => void decide('approve')}
          >
            Approve simulated send
          </button>
        </div>
      </div>
    </div>
  );
}
