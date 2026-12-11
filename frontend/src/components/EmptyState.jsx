import { Film } from 'lucide-react';

const EmptyState = ({
  icon: Icon = Film,
  title = 'Nothing here yet',
  description = 'Try adjusting your filters or explore more titles.',
  action = null,
}) => {
  return (
    <div className="empty-state">
      <Icon size={40} color="#a855f7" />
      <h3>{title}</h3>
      <p style={{ color: 'var(--text-muted)', maxWidth: 440 }}>{description}</p>
      {action}
    </div>
  );
};

export default EmptyState;
