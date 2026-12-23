import { FaStar } from 'react-icons/fa6';

export default function Stars({ count, label, large }) {
  return (
    <span className={large ? 'stars stars-large' : 'stars'} role="img" aria-label={label}>
      {[1, 2, 3].map((n) => <FaStar key={n} className={n <= count ? 'star star-on' : 'star'} aria-hidden="true" />)}
    </span>
  );
}
