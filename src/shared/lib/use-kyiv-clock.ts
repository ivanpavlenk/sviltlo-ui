import { useEffect, useState } from 'react';

import { kyivClock, type KyivClock } from './time-formatter';

export function useKyivClock(): KyivClock {
  const [clock, setClock] = useState(() => kyivClock());

  useEffect(() => {
    const timer = setInterval(() => setClock(kyivClock()), 30_000);
    return () => clearInterval(timer);
  }, []);

  return clock;
}
