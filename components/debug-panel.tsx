"use client"

import { useState, useEffect } from "react"
import { logger, type LogEntry } from "@/lib/logger"
import { Card } from "./ui/card"
import { Button } from "./ui/button"
import { ChevronDown, ChevronUp, Download, Trash2 } from "lucide-react"

export function DebugPanel() {
  const [isOpen, setIsOpen] = useState(false)
  const [logs, setLogs] = useState<LogEntry[]>([])

  const refreshLogs = () => {
    setLogs(logger.getLogs())
  }

  useEffect(() => {
    if (isOpen) {
      refreshLogs()
      const interval = setInterval(refreshLogs, 1000)
      return () => clearInterval(interval)
    }
  }, [isOpen])

  const exportLogs = () => {
    const logData = logger.exportLogs()
    const blob = new Blob([logData], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `spark-lms-logs-${new Date().toISOString()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const clearLogs = () => {
    logger.clear()
    refreshLogs()
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="mb-2"
      >
        {isOpen ? <ChevronUp className="w-4 h-4 mr-1" /> : <ChevronDown className="w-4 h-4 mr-1" />}
        Debug Logs ({logs.length})
      </Button>

      {isOpen && (
        <Card className="w-96 max-h-96 overflow-auto bg-white shadow-lg">
          <div className="p-3 border-b flex justify-between items-center">
            <h3 className="font-semibold text-sm">Application Logs</h3>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={exportLogs}>
                <Download className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="ghost" onClick={clearLogs}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="p-2 space-y-1 text-xs font-mono">
            {logs.length === 0 ? (
              <div className="text-slate-500 p-2">No logs yet</div>
            ) : (
              logs.map((log, idx) => (
                <div
                  key={idx}
                  className={`p-2 rounded ${
                    log.level === 'error'
                      ? 'bg-red-50 text-red-900'
                      : log.level === 'warn'
                      ? 'bg-yellow-50 text-yellow-900'
                      : log.level === 'info'
                      ? 'bg-blue-50 text-blue-900'
                      : 'bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{log.level.toUpperCase()}</span>
                    <span className="text-xs opacity-70">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="mt-1">{log.message}</div>
                  {log.component && (
                    <div className="text-xs opacity-70 mt-1">Component: {log.component}</div>
                  )}
                  {log.data && (
                    <pre className="mt-1 p-1 bg-white bg-opacity-50 rounded text-xs overflow-x-auto">
                      {typeof log.data === 'string' ? log.data : JSON.stringify(log.data, null, 2)}
                    </pre>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>
      )}
    </div>
  )
}
