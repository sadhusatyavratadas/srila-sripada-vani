import React from 'react';

const IAST_CHARS = [
  'ā', 'ī', 'ū', 'ṛ', 'ṝ', 'ḷ', 'ṅ', 'ñ', 'ṭ', 'ḍ', 'ṇ', 'ś', 'ṣ', 'ṁ', 'ḥ',
  'Ā', 'Ī', 'Ū', 'Ṛ', 'Ṅ', 'Ñ', 'Ṭ', 'Ḍ', 'Ṇ', 'Ś', 'Ṣ'
];

interface Props {
  onInsert: (char: string) => void;
}

export const DiacriticBar: React.FC<Props> = ({ onInsert }) => {
  return (
    <div style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: '4px',
      padding: '8px',
      background: '#F3EDE0',
      borderRadius: '8px',
      border: '1px solid rgba(182, 141, 64, 0.35)',
      marginBottom: '8px'
    }}>
      <span style={{ fontSize: '12px', fontWeight: 600, color: '#1B4332', alignSelf: 'center', marginRight: '6px' }}>
        IAST Diacritics:
      </span>
      {IAST_CHARS.map((ch) => (
        <button
          key={ch}
          type="button"
          onClick={() => onInsert(ch)}
          style={{
            padding: '2px 7px',
            fontSize: '14px',
            fontFamily: "'Noto Serif', serif",
            background: '#FFFFFF',
            border: '1px solid #D6CFC2',
            borderRadius: '4px',
            cursor: 'pointer',
            color: '#222624'
          }}
        >
          {ch}
        </button>
      ))}
    </div>
  );
};