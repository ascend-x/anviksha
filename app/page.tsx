"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { AlertTriangle, Shield, Upload, Share2, Zap, FileWarning } from "lucide-react"

type ConsentLevel = "private" | "trusted" | "public" | null
type LogEntry = { id: number; message: string; timestamp: string; type: "info" | "warning" | "danger" }

export default function AnvikshaPage() {
  const [consentLevel, setConsentLevel] = useState<ConsentLevel>(null)
  const [fileName, setFileName] = useState<string>("")
  const [isConsentBound, setIsConsentBound] = useState(false)
  const [emergencyActive, setEmergencyActive] = useState(false)
  const [shareStatus, setShareStatus] = useState<string>("")
  const [logs, setLogs] = useState<LogEntry[]>([])

  const addLog = (message: string, type: LogEntry["type"] = "info") => {
    const entry: LogEntry = {
      id: Date.now(),
      message,
      timestamp: new Date().toLocaleTimeString(),
      type,
    }
    setLogs((prev) => [...prev, entry])
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFileName(file.name)
      setIsConsentBound(false)
      setShareStatus("")
    }
  }

  const handleBindConsent = () => {
    if (!fileName || !consentLevel) return
    setIsConsentBound(true)
    addLog(`Consent bound: ${consentLevel.toUpperCase()} for "${fileName}"`, "info")
  }

  const handleAttemptShare = () => {
    if (!isConsentBound) {
      setShareStatus("No consent bound. Please bind consent first.")
      addLog("Share attempt failed: No consent bound", "warning")
      return
    }

    if (emergencyActive) {
      setShareStatus("Sharing blocked: Emergency Mode is active. All consent revoked.")
      addLog("Share attempt blocked: Emergency Mode active", "danger")
      return
    }

    switch (consentLevel) {
      case "private":
        setShareStatus("Sharing restricted: Private content")
        addLog("Share attempt blocked: Private content", "warning")
        break
      case "trusted":
        setShareStatus("Are you sure you want to share?")
        addLog("Share attempt: Trusted content - confirmation required", "warning")
        break
      case "public":
        setShareStatus("Sharing allowed: Content shared successfully")
        addLog("Share successful: Public content", "info")
        break
    }
  }

  const handleEmergencyMode = () => {
    setEmergencyActive(true)
    setShareStatus("Sharing disabled: Global consent revoked")
    addLog("🚨 EMERGENCY MODE ACTIVATED", "danger")
    addLog("Global Consent Revocation Triggered", "danger")
    addLog("Containment & Takedown Initiated", "danger")
  }

  const handleLeakDetection = () => {
    addLog("⚠️ Unauthorized upload detected", "danger")
    addLog("Media fingerprint matched", "danger")

    if (!emergencyActive) {
      setTimeout(() => {
        handleEmergencyMode()
        addLog("Emergency Mode auto-triggered by leak detection", "danger")
      }, 500)
    }
  }

  const handleReset = () => {
    setConsentLevel(null)
    setFileName("")
    setIsConsentBound(false)
    setEmergencyActive(false)
    setShareStatus("")
    setLogs([])
  }

  return (
    <div className={`min-h-screen p-6 ${emergencyActive ? "bg-red-950" : "bg-background"}`}>
      {/* Header */}
      <div className="mb-6 text-center">
        <h1 className={`text-4xl font-bold ${emergencyActive ? "text-red-400" : "text-foreground"}`}>ANVIKSHA</h1>
        <p className={`text-lg ${emergencyActive ? "text-red-300" : "text-muted-foreground"}`}>
          Consent-Centric Media Safety System
        </p>
        {emergencyActive && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-white">
            <AlertTriangle className="h-5 w-5" />
            <span className="font-bold">EMERGENCY MODE ACTIVE — ALL CONSENT REVOKED</span>
          </div>
        )}
      </div>

      {/* Main Panels */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Panel - Media & Consent */}
        <Card className={emergencyActive ? "border-red-600 bg-red-900/50" : ""}>
          <CardHeader>
            <CardTitle className={`flex items-center gap-2 ${emergencyActive ? "text-red-200" : ""}`}>
              <Shield className="h-5 w-5" />
              Media Control Panel
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className={`mb-2 block text-sm font-medium ${emergencyActive ? "text-red-200" : ""}`}>
                Upload Media (Image)
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className={emergencyActive ? "border-red-600 bg-red-900/30 text-red-200" : ""}
                />
                <Upload className={`h-5 w-5 ${emergencyActive ? "text-red-400" : "text-muted-foreground"}`} />
              </div>
              {fileName && (
                <p className={`mt-2 text-sm ${emergencyActive ? "text-red-300" : "text-muted-foreground"}`}>
                  Selected: {fileName}
                </p>
              )}
            </div>

            <div>
              <label className={`mb-2 block text-sm font-medium ${emergencyActive ? "text-red-200" : ""}`}>
                Consent Level
              </label>
              <Select
                value={consentLevel || ""}
                onValueChange={(value: ConsentLevel) => setConsentLevel(value)}
                disabled={emergencyActive}
              >
                <SelectTrigger className={emergencyActive ? "border-red-600 bg-red-900/30 text-red-200" : ""}>
                  <SelectValue placeholder="Select consent level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="private">Private</SelectItem>
                  <SelectItem value="trusted">Trusted</SelectItem>
                  <SelectItem value="public">Public</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={handleBindConsent}
              disabled={!fileName || !consentLevel || emergencyActive}
              className="w-full"
            >
              <Shield className="mr-2 h-4 w-4" />
              Bind Consent
            </Button>

            {isConsentBound && !emergencyActive && (
              <div className="rounded-md bg-green-100 p-3 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                ✓ Consent Bound Successfully — Level: {consentLevel?.toUpperCase()}
              </div>
            )}

            {emergencyActive && (
              <div className="rounded-md bg-red-800 p-3 text-red-100">
                ⚠️ Consent controls disabled during Emergency Mode
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right Panel - Sharing Simulation */}
        <Card className={emergencyActive ? "border-red-600 bg-red-900/50" : ""}>
          <CardHeader>
            <CardTitle className={`flex items-center gap-2 ${emergencyActive ? "text-red-200" : ""}`}>
              <Share2 className="h-5 w-5" />
              Sharing Simulation Panel
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={handleAttemptShare}
              disabled={emergencyActive && false}
              variant={emergencyActive ? "destructive" : "default"}
              className="w-full"
            >
              <Share2 className="mr-2 h-4 w-4" />
              Attempt Share
            </Button>

            {shareStatus && (
              <div
                className={`rounded-md p-3 ${
                  shareStatus.includes("allowed") || shareStatus.includes("successfully")
                    ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                    : shareStatus.includes("restricted") || shareStatus.includes("blocked")
                      ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                      : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
                }`}
              >
                {shareStatus}
              </div>
            )}

            <div className="border-t pt-4">
              <h3 className={`mb-3 font-medium ${emergencyActive ? "text-red-200" : ""}`}>Current State</h3>
              <div className={`space-y-2 text-sm ${emergencyActive ? "text-red-300" : "text-muted-foreground"}`}>
                <p>
                  <strong>File:</strong> {fileName || "None"}
                </p>
                <p>
                  <strong>Consent Level:</strong> {consentLevel?.toUpperCase() || "Not set"}
                </p>
                <p>
                  <strong>Consent Bound:</strong> {isConsentBound ? "Yes" : "No"}
                </p>
                <p>
                  <strong>Emergency Mode:</strong>{" "}
                  <span className={emergencyActive ? "font-bold text-red-400" : ""}>
                    {emergencyActive ? "ACTIVE" : "Inactive"}
                  </span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Control Buttons */}
      <div className="mt-6 flex flex-wrap justify-center gap-4">
        <Button
          onClick={handleLeakDetection}
          variant="outline"
          className={`${emergencyActive ? "border-red-600 text-red-300 hover:bg-red-900/50" : ""}`}
        >
          <FileWarning className="mr-2 h-4 w-4" />
          Simulate Leak Detection
        </Button>

        <Button
          onClick={handleEmergencyMode}
          disabled={emergencyActive}
          variant="destructive"
          className="bg-red-600 px-8 hover:bg-red-700"
        >
          <Zap className="mr-2 h-4 w-4" />
          Emergency Mode
        </Button>

        <Button onClick={handleReset} variant="outline">
          Reset System
        </Button>
      </div>

      {/* Activity Log */}
      <Card className={`mt-6 ${emergencyActive ? "border-red-600 bg-red-900/50" : ""}`}>
        <CardHeader>
          <CardTitle className={`flex items-center gap-2 ${emergencyActive ? "text-red-200" : ""}`}>
            Activity Log
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className={`h-40 overflow-y-auto rounded-md border p-3 font-mono text-sm ${
              emergencyActive ? "border-red-600 bg-red-950" : "bg-muted/50"
            }`}
          >
            {logs.length === 0 ? (
              <p className={emergencyActive ? "text-red-400" : "text-muted-foreground"}>
                No activity yet. Start by uploading media and binding consent.
              </p>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className={`mb-1 ${
                    log.type === "danger"
                      ? "text-red-500"
                      : log.type === "warning"
                        ? "text-yellow-600 dark:text-yellow-400"
                        : emergencyActive
                          ? "text-red-300"
                          : "text-foreground"
                  }`}
                >
                  <span className="text-muted-foreground">[{log.timestamp}]</span> {log.message}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
