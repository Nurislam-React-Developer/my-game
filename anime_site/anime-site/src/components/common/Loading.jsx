export default function Loading({ text = "Загрузка..." }) {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="glass-card">
        <div className="flex items-center space-x-4">
          <div className="animate-spin w-6 h-6 border-2 border-white/30 border-t-white rounded-full"></div>
          <p className="text-white">{text}</p>
        </div>
      </div>
    </div>
  );
}
