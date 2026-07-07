export const StatusBadge = ({ status }) => (
  <span className={`badge badge-${status?.toLowerCase()}`}>{status}</span>
);
