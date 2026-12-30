import React from 'react';

export const ALLERGENS = [
  { id: 'egg', label: 'Egg' },
  { id: 'milk', label: 'Milk' },
  { id: 'gluten', label: 'Wheat / gluten' },
  { id: 'groundnut', label: 'Groundnut' },
  { id: 'fish', label: 'Fish / crayfish' },
];

// value: null = not answered yet, [] = no allergies
export default function AllergyPicker({ value, onChange }) {
  const toggle = (id) => {
    const current = value || [];
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    onChange(next.length ? next : null);
  };

  return (
    <div className="allergy-picker">
      {ALLERGENS.map((a) => (
        <button type="button" key={a.id} aria-pressed={Boolean(value?.includes(a.id))} onClick={() => toggle(a.id)}>{a.label}</button>
      ))}
      <button type="button" aria-pressed={value?.length === 0} onClick={() => onChange([])}>None of these</button>
    </div>
  );
}
