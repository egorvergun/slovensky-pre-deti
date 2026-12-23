// Slovo na linajkách so slabikami v dvoch farbách.
export default function Word({ syllables, size = 'm', as: Tag = 'p' }) {
  let index = 0;
  const plain = syllables.replaceAll('-', '');
  return (
    <Tag className={`word word-${size}`} lang="sk" aria-label={plain}>
      <span aria-hidden="true">
        {syllables.split(' ').map((part, i) => (
          <span key={i} className="word-part">
            {part.split('-').map((syllable, j) => (
              <span key={j} className={index++ % 2 ? 'syllable-b' : 'syllable-a'}>{syllable}</span>
            ))}
          </span>
        ))}
      </span>
    </Tag>
  );
}
