export const LoadingSpinner = () => {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-muted" />
        <div 
          className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin"
        />
        <div 
          className="absolute inset-2 rounded-full border-4 border-transparent border-t-accent animate-spin"
          style={{ animationDirection: 'reverse', animationDuration: '0.8s' }}
        />
      </div>
    </div>
  );
};
