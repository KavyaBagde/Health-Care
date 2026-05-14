export default function LoadingState({ label = "Loading..." }) {
  return (
    <div className="glass-card flex items-center justify-center p-10 text-sm text-slate-500">
      {label}
    </div>
  );
}
