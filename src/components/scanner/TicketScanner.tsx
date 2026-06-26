import { useCallback, useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { useForm } from "react-hook-form";
import { Camera, CameraOff, CheckCircle2, XCircle, KeyRound, RotateCcw } from "lucide-react";
import { Card } from "../common/Card";
import { Input } from "../common/Input";
import { Select } from "../common/Input";
import { Button } from "../common/Button";
import { useToast } from "../../context/ToastContext";
import { registrationService } from "../../services/registration.service";
import { getApiErrorMessage } from "../../lib/api";
import { formatEventDateTime } from "../../utils/date";
import type { EventDTO, ScanResultDTO } from "../../types";

interface ManualForm {
  ticketCode: string;
}

interface TicketScannerProps {
  events: EventDTO[];
  eventsLoading?: boolean;
}

export function TicketScanner({ events, eventsLoading = false }: TicketScannerProps) {
  const { showToast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const scanningLockRef = useRef(false);

  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const selectedEventIdRef = useRef(selectedEventId);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResultDTO | null>(null);
  const [scanning, setScanning] = useState(false);

  const { register, handleSubmit, reset } = useForm<ManualForm>();

  // If the event list changes (e.g. switching "mine" / "others" scope in the
  // parent) drop any selection that no longer exists in the new list.
  useEffect(() => {
    if (selectedEventId && !events.some((e) => String(e.id) === selectedEventId)) {
      setSelectedEventId("");
    }
  }, [events, selectedEventId]);

  useEffect(() => {
    selectedEventIdRef.current = selectedEventId;
  }, [selectedEventId]);

  const stopCamera = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const submitScan = useCallback(
    async (eventId: string, ticketCode: string) => {
      if (!eventId) {
        showToast("Choose an event before scanning.", "error");
        return;
      }
      setScanning(true);
      try {
        const res = await registrationService.scanTicket(eventId, { ticketCode });
        setResult(res);
        showToast(res.valid ? "Ticket accepted." : res.message, res.valid ? "success" : "error");
      } catch (err) {
        showToast(getApiErrorMessage(err, "Couldn't process this scan."), "error");
      } finally {
        setScanning(false);
        scanningLockRef.current = false;
      }
    },
    [showToast]
  );

  const tickRef = useRef<() => void>(() => {});

  useEffect(() => {
    tickRef.current = () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
        rafRef.current = requestAnimationFrame(() => tickRef.current());
        return;
      }
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        rafRef.current = requestAnimationFrame(() => tickRef.current());
        return;
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert",
      });

      if (code && code.data && !scanningLockRef.current) {
        scanningLockRef.current = true;
        submitScan(selectedEventIdRef.current, code.data);
      }

      rafRef.current = requestAnimationFrame(() => tickRef.current());
    };
  }, [submitScan]);

  const startCamera = async () => {
    if (!selectedEventId) {
      showToast("Choose an event first.", "error");
      return;
    }
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraOn(true);
      rafRef.current = requestAnimationFrame(() => tickRef.current());
    } catch {
      setCameraError("Couldn't access the camera. Check permissions or use manual entry below.");
    }
  };

  const onManualSubmit = async (values: ManualForm) => {
    await submitScan(selectedEventId, values.ticketCode);
    reset({ ticketCode: "" });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="p-6">
        <Select
          label="Event"
          value={selectedEventId}
          disabled={eventsLoading}
          onChange={(e) => {
            setSelectedEventId(e.target.value);
            setResult(null);
          }}
        >
          <option value="">{eventsLoading ? "Loading events…" : "Select an event…"}</option>
          {events.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title}
            </option>
          ))}
        </Select>

        <div className="mt-5 rounded-xl border border-border bg-bg overflow-hidden relative aspect-square max-w-sm mx-auto">
          <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
          <canvas ref={canvasRef} className="hidden" />
          {!cameraOn && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-text-secondary text-sm px-6 text-center">
              <Camera size={28} className="text-text-secondary/40" />
              Camera preview will appear here
            </div>
          )}
          {cameraOn && (
            <div className="absolute inset-6 border-2 border-gold/60 rounded-xl pointer-events-none" />
          )}
        </div>

        <div className="flex justify-center gap-3 mt-5">
          {!cameraOn ? (
            <Button leftIcon={<Camera size={16} />} onClick={startCamera} disabled={!selectedEventId}>
              Start camera
            </Button>
          ) : (
            <Button variant="secondary" leftIcon={<CameraOff size={16} />} onClick={stopCamera}>
              Stop camera
            </Button>
          )}
        </div>
        {cameraError && <p className="text-xs text-red-400 text-center mt-3">{cameraError}</p>}
      </Card>

      <div className="space-y-6">
        {result && (
          <Card
            className={`p-6 border-2 ${
              result.valid ? "border-emerald-500/40 bg-emerald-500/5" : "border-red-500/40 bg-red-500/5"
            }`}
          >
            <div className="flex items-start gap-3">
              {result.valid ? (
                <CheckCircle2 size={28} className="text-emerald-400 shrink-0" />
              ) : (
                <XCircle size={28} className="text-red-400 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="font-display font-semibold text-text text-lg">
                  {result.valid ? "Checked in" : "Scan rejected"}
                </p>
                <p className="text-sm text-text-secondary mt-1">{result.message}</p>
                {result.valid && (
                  <div className="mt-3 space-y-1 text-sm">
                    <p className="text-text">{result.attendeeName}</p>
                    <p className="text-text-secondary text-xs">{result.attendeeEmail}</p>
                    {result.eventDateTime && (
                      <p className="text-text-secondary text-xs">
                        {formatEventDateTime(result.eventDateTime)}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="mt-4"
              leftIcon={<RotateCcw size={14} />}
              onClick={() => setResult(null)}
            >
              Scan another
            </Button>
          </Card>
        )}

        <Card className="p-6">
          <h2 className="font-display text-base font-semibold text-text mb-1 flex items-center gap-2">
            <KeyRound size={16} className="text-gold" /> Manual entry
          </h2>
          <p className="text-sm text-text-secondary mb-4">
            No camera? Paste the ticket code directly.
          </p>
          <form onSubmit={handleSubmit(onManualSubmit)} className="space-y-4">
            <Select
              label="Event"
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
            >
              <option value="">Select an event…</option>
              {events.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title}
                </option>
              ))}
            </Select>
            <Input
              label="Ticket code"
              placeholder="e.g. 3fa85f64-5717-4562-b3fc-2c963f66afa6"
              {...register("ticketCode", { required: true })}
            />
            <Button type="submit" isLoading={scanning} fullWidth>
              Submit scan
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}