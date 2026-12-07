import {useEffect, useState} from 'react';
import {brand} from '../content';

export function Preloader({progress}: {progress: number}) {
  const [timedOut, setTimedOut] = useState(false);
  const [gone, setGone] = useState(false);
  const done = progress >= 1 || timedOut;

  useEffect(() => {
    const timer = window.setTimeout(() => setTimedOut(true), 6000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!done) return;
    const timer = window.setTimeout(() => setGone(true), 650);
    return () => window.clearTimeout(timer);
  }, [done]);

  if (gone) return null;

  return (
    <div className={`preloader ${done ? 'preloader--done' : ''}`} aria-hidden>
      <img src={brand.logo} alt="" width={220} height={145} />
      <div className="preloader-track"><span style={{transform: `scaleX(${done ? 1 : progress})`}} /></div>
    </div>
  );
}
