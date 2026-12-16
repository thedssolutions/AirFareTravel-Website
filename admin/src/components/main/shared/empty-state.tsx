interface EmptyStateProps {
  title: string;
  description?: string;
}

export default function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 px-6 py-12 text-center">
      <h4 className="text-base font-medium text-gray-800 dark:text-white/90">{title}</h4>
      {description && <p className="max-w-md text-sm text-gray-500 dark:text-gray-400">{description}</p>}
    </div>
  );
}
