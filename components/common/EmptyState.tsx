import Icon from './Icon';

export default function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: string;
  title: string;
  body?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center py-20 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-subtle">
        <Icon name={icon} size={28} className="text-brand" strokeWidth={1.9} />
      </div>
      <h2 className="title">{title}</h2>
      {body && <p className="mt-2 text-[15px] leading-6 text-ink-subtle">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
