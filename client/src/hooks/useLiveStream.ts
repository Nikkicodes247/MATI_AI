import { useEffect, useState } from 'react';

export interface LiveReadingEvent {
  farmId: string;
  deviceId?: string;
  metric: string;
  value: number;
  unit: string;
  quality?: string;
  capturedAt: string;
}

export function useLiveStream(farmId: string | null) {
  const [latestEvent, setLatestEvent] = useState<LiveReadingEvent | null>(null);
  const [status, setStatus] = useState<'connecting' | 'connected' | 'reconnecting'>('connecting');

  useEffect(() => {
    if (!farmId) return;

    let eventSource: EventSource | null = null;
    let reconnectTimer: NodeJS.Timeout | null = null;

    const connect = () => {
      setStatus('connecting');
      eventSource = new EventSource(`/api/farms/${farmId}/stream`);

      eventSource.onopen = () => {
        setStatus('connected');
      };

      eventSource.addEventListener('reading', (e: MessageEvent) => {
        try {
          const data = JSON.parse(e.data);
          setLatestEvent(data);
        } catch (err) {
          // ignore parsing error
        }
      });

      eventSource.onerror = () => {
        setStatus('reconnecting');
        eventSource?.close();
        reconnectTimer = setTimeout(connect, 3000);
      };
    };

    connect();

    return () => {
      eventSource?.close();
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, [farmId]);

  return { latestEvent, status };
}
