'use client';

import { Source } from '@/types/product';

interface SourceSelectorProps {
  selectedSources: Source[];
  onSourcesChange: (sources: Source[]) => void;
}

const SOURCES: { id: Source; label: string; color: string }[] = [
  { id: 'tradera', label: 'Tradera', color: 'bg-blue-500' },
  { id: 'blocket', label: 'Blocket', color: 'bg-green-500' },
];

export default function SourceSelector({ selectedSources, onSourcesChange }: SourceSelectorProps) {
  const toggleSource = (source: Source) => {
    if (selectedSources.includes(source)) {
      // Don't allow deselecting all sources
      if (selectedSources.length > 1) {
        onSourcesChange(selectedSources.filter(s => s !== source));
      }
    } else {
      onSourcesChange([...selectedSources, source]);
    }
  };

  return (
    <div className="flex gap-2 items-center">
      <span className="text-sm text-gray-600">Sources:</span>
      {SOURCES.map((source) => {
        const isSelected = selectedSources.includes(source.id);
        return (
          <button
            key={source.id}
            onClick={() => toggleSource(source.id)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
              isSelected
                ? `${source.color} text-white`
                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
            }`}
            aria-pressed={isSelected}
            aria-label={`${isSelected ? 'Deselect' : 'Select'} ${source.label}`}
          >
            {source.label}
          </button>
        );
      })}
    </div>
  );
}
