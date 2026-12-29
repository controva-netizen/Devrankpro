import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X } from 'lucide-react';

const POST_PATH = '/blog/uk-pstn-switch-off-2027-business-guide';
const STORAGE_KEY = 'uk-switchoff-banner-dismissed';
/** The notice is pointless once the switch-off date (31 Jan 2027) has passed. */
const EXPIRES_AT = Date.UTC(2027, 1, 1);

/**
 * Slim, dismissible strip above the header. It only renders after mount, so the
 * prerendered HTML never contains a date-limited notice.
 */
export default function UkSwitchOffBanner({ hidden = false }: { hidden?: boolean }) {
  const [show, setShow] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    if (Date.now() >= EXPIRES_AT) return;
    try {
      if (window.localStorage.getItem(STORAGE_KEY)) return;
    } catch {
      // Storage blocked: show the strip; closing it still works for this visit.
    }
    setShow(true);
  }, []);

  if (!show || hidden || pathname === POST_PATH || pathname.startsWith('/admin')) return null;

  const dismiss = () => {
    setShow(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Nothing to persist.
    }
  };

  return (
    <aside
      aria-label="UK landline switch-off notice"
      className="pointer-events-auto mb-2 flex w-full max-w-fit items-center gap-2 rounded-full border py-1 pl-4 pr-1 text-xs sm:text-sm font-medium"
      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--accent-1)', color: 'var(--text-primary)' }}
    >
      <Link to={POST_PATH} className="hover:underline">
        UK PSTN ends 31 Jan 2027.{' '}
        <span className="font-bold" style={{ color: 'var(--accent-1)' }}>
          What to check
        </span>
      </Link>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Close notice"
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full hover:opacity-70"
      >
        <X size={14} />
      </button>
    </aside>
  );
}
