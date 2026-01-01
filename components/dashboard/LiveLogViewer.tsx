"use client";

import { useEffect, useState, useRef } from "react";
import { getRunLogs } from "@/app/actions/logs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Terminal } from "lucide-react";

interface LogEntry {
  id: string;
  message: string;
  level: string;
  createdAt: Date;
}

export function LiveLogViewer({
  runId,
  status,
}: {
  runId: string;
  status: string;
}) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  // isPolling is now derived directly from status, no longer a state variable
  const shouldPoll = status === "PROCESSING" || status === "PENDING";

  useEffect(() => {
    let interval: NodeJS.Timeout;

    const fetchLogs = async () => {
      const newLogs = await getRunLogs(runId);
      setLogs(newLogs);

      // Auto scroll
      if (scrollRef.current) {
        // rough scroll to bottom
        const scrollable = scrollRef.current.querySelector(
          "[data-radix-scroll-area-viewport]"
        );
        if (scrollable) {
          scrollable.scrollTop = scrollable.scrollHeight;
        }
      }
    };

    fetchLogs(); // Initial fetch

    if (shouldPoll) {
      interval = setInterval(fetchLogs, 2000);
    }

    return () => clearInterval(interval);
  }, [runId, shouldPoll]);

  return (
    <Card className='bg-black text-green-400 font-mono text-sm border-zinc-800'>
      <CardHeader className='border-b border-zinc-800 py-3'>
        <CardTitle className='flex items-center gap-2 text-sm uppercase tracking-wider text-zinc-400'>
          <Terminal className='w-4 h-4' /> Live System Logs{" "}
          {shouldPoll && (
            <span className='animate-pulse text-green-500'>●</span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className='p-0'>
        <ScrollArea className='h-[300px] p-4' ref={scrollRef}>
          <div className='flex flex-col gap-1'>
            {logs.length === 0 && (
              <span className='text-zinc-600 italic'>Waiting for logs...</span>
            )}
            {logs.map((log) => (
              <div key={log.id} className='flex gap-4 group'>
                <span className='text-zinc-600 shrink-0 w-24 select-none'>
                  {new Date(log.createdAt).toLocaleTimeString()}
                </span>
                <span
                  className={
                    log.level === "ERROR"
                      ? "text-red-500"
                      : log.level === "WARN"
                      ? "text-yellow-500"
                      : "text-green-400"
                  }
                >
                  <span className='font-bold mr-2'>[{log.level}]</span>
                  {log.message}
                </span>
              </div>
            ))}
            {shouldPoll && <div className='animate-pulse text-zinc-500'>_</div>}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
