import Word from './Word';

export default function HardWords({ words, t }) {
  return (
    <ul className="hard-words">
      {words.map((word) => (
        <li key={word.id}>
          <img src={word.image} alt="" width="72" height="72" />
          <div><Word syllables={word.syllables} size="s" /><p className="note">{t('class.mistakes', { n: word.mistakes, total: word.tries })}</p></div>
        </li>
      ))}
    </ul>
  );
}
