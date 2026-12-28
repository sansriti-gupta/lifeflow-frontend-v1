export default function Alert({ type = 'success', message, onClose }) {
  if (!message) return null;
  const icon =
    type === 'success' ? 'check-circle' : type === 'danger' ? 'exclamation-circle' : 'exclamation-triangle';
  return (
    <div
      className={`alert alert-${type}`}
      style={{
        position: 'fixed',
        top: 20,
        right: 20,
        zIndex: 9999,
        minWidth: 300,
        cursor: 'pointer'
      }}
      onClick={onClose}
    >
      <i className={`fas fa-${icon}`}></i> {message}
    </div>
  );
}
