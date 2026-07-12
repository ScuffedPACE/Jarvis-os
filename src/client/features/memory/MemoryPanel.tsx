import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Memory } from '../../../shared/types';
import { archiveMemory, listMemories } from '../../services/api';

interface MemoryPanelProps {
  onClose: () => void;
  onCountChange: (count: number) => void;
}

/**
 * Inspectable explicit memory. "Forget" archives (the record is excluded from
 * context but never destroyed) — no fake "learning" language anywhere.
 */
export function MemoryPanel({ onClose, onCountChange }: MemoryPanelProps) {
  const [memories, setMemories] = useState<Memory[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = (): void => {
    listMemories()
      .then((items) => {
        setMemories(items);
        onCountChange(items.length);
      })
      .catch(() => setError('Could not load memories from the server.'));
  };

  useEffect(refresh, []); // load once on open

  const forget = async (id: string): Promise<void> => {
    try {
      await archiveMemory(id);
      refresh();
    } catch {
      setError('Could not archive that memory.');
    }
  };

  return (
    <div className="panel-overlay" role="dialog" aria-modal="true" aria-label="Saved memories">
      <div className="panel">
        <header>
          <h2>Memory — explicit saved facts</h2>
          <button type="button" className="btn" onClick={onClose} aria-label="Close memory panel">
            <X size={14} />
          </button>
        </header>
        {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
        {memories === null ? (
          <p>Loading…</p>
        ) : memories.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>
            Nothing saved yet. Say or type “Remember that …” and it will appear here after it is
            actually persisted.
          </p>
        ) : (
          <ul className="memory-list">
            {memories.map((memory) => (
              <li key={memory.id} className="memory-item">
                <span className="kind">{memory.kind}</span>
                <span>{memory.value}</span>
                <button
                  type="button"
                  className="btn forget"
                  onClick={() => void forget(memory.id)}
                >
                  Forget
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
