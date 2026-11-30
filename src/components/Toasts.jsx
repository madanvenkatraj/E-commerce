import { useStore } from '../context/StoreContext';
import Icon from './Icon';

export default function Toasts() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.type}`}>
          <Icon name={t.type === 'error' ? 'alert' : t.type === 'info' ? 'info' : 'check'} size={18} />
          <span>{t.message}</span>
          <button type="button" className="toast__close" onClick={() => dismissToast(t.id)} aria-label="Dismiss notification">
            <Icon name="close" size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
