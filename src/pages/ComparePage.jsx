import { GitCompareArrows } from 'lucide-react';
import FindCompare from '../components/finds/FindCompare';

export default function ComparePage() {
  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
          <GitCompareArrows size={20} className="text-info" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="font-serif text-2xl text-waldboden">Vergleichen</h1>
          <p className="text-sm text-stein">Funde nebeneinander analysieren</p>
        </div>
      </div>

      <FindCompare />
    </div>
  );
}
