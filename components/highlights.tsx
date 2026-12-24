"use client";
import { useState } from "react";
import { Button } from "./ui/button";
import type { Wedding } from "@/lib/data";
export function Highlights({ w }: { w: Wedding }) {
  const [files, pick] = useState<File[]>([]),
    [running, lock] = useState(false),
    [msg, note] = useState("");
  async function render() {
    if (
      typeof MediaRecorder === "undefined" ||
      !MediaRecorder.isTypeSupported("video/webm")
    )
      return note("Use a browser with WebM recording support.");
    lock(true);
    let recorder: MediaRecorder | undefined;
    try {
      const c = document.createElement("canvas");
      c.width = 1280;
      c.height = 720;
      const ctx = c.getContext("2d")!,
        parts: Blob[] = [];
      const stream = c.captureStream(24);
      recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
      recorder.ondataavailable = (e) => {
        if (e.data.size) parts.push(e.data);
      };
      const done = new Promise<void>((resolve, reject) => {
        recorder!.onstop = () => resolve();
        recorder!.onerror = () => reject(Error());
      });
      for (const [i, file] of files.entries()) {
        note(
          "Rendering photo " +
            (i + 1) +
            " of " +
            files.length +
            ". Keep this tab open.",
        );
        const image = await createImageBitmap(file, { resizeWidth: 1600 });
        const scale = Math.max(1280 / image.width, 720 / image.height);
        ctx.fillStyle = "#172a20";
        ctx.fillRect(0, 0, 1280, 720);
        ctx.drawImage(
          image,
          (1280 - image.width * scale) / 2,
          (720 - image.height * scale) / 2,
          image.width * scale,
          image.height * scale,
        );
        image.close();
        const gradient = ctx.createLinearGradient(0, 430, 0, 720);
        gradient.addColorStop(0, "transparent");
        gradient.addColorStop(1, "#000d");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 430, 1280, 290);
        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.font = "italic 62px Georgia";
        ctx.fillText(w.bride + " & " + w.groom, 640, 615, 1180);
        ctx.font = "24px Arial";
        ctx.fillText(w.date + "   •   " + w.studio.name, 640, 672, 1180);
        if (i === 0) recorder.start();
        await new Promise((r) => setTimeout(r, 2600));
      }
      ctx.fillRect(0, 0, 1, 1);
      await new Promise((r) => setTimeout(r, 150));
      recorder.stop();
      await done;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob(parts, { type: "video/webm" }));
      link.download = "WedLive-highlights.webm";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      note("Reel exported. Upload to your video host to share.");
    } catch {
      note("Could not export. Try smaller JPEG or PNG photos.");
    } finally {
      if (recorder?.state === "recording") recorder.stop();
      recorder?.stream.getTracks().forEach((t) => t.stop());
      lock(false);
    }
  }
  return (
    <details>
      <summary className="cursor-pointer font-semibold">
        Create photo highlights
      </summary>
      <p>
        Choose 2–20 photos to export a silent widescreen reel. Images stay on
        this device.
      </p>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        disabled={running}
        onChange={(e) => pick(Array.from(e.target.files || []))}
      />
      <Button
        disabled={running || files.length < 2 || files.length > 20}
        variant="outline"
        onClick={render}
      >
        Export WebM
      </Button>
      <p role="status">{msg}</p>
    </details>
  );
}
export function Help({ w }: { w: Wedding }) {
  const [lang, set] = useState(0);
  const words = [
    [
      "Guest information",
      "When does it start?",
      "Where is the event?",
      "How do I watch?",
      "Open the video on this page at the scheduled time.",
    ],
    [
      "అతిథుల సమాచారం",
      "వేడుక ఎప్పుడు?",
      "వేదిక ఎక్కడ?",
      "ఎలా చూడాలి?",
      "నిర్ణీత సమయానికి ఈ పేజీలో వీడియో తెరవండి.",
    ],
    [
      "अतिथि जानकारी",
      "कार्यक्रम कब है?",
      "स्थान कहाँ है?",
      "कैसे देखें?",
      "निर्धारित समय पर इस पेज पर वीडियो खोलें।",
    ],
  ][lang];
  return (
    <section className="panel guestbook text-left">
      <div className="flex flex-wrap gap-3 justify-between">
        <strong>{words[0]}</strong>
        <select
          aria-label="Guest information language"
          onChange={(e) => set(Number(e.target.value))}
        >
          <option value="0">English</option>
          <option value="1">తెలుగు</option>
          <option value="2">हिन्दी</option>
        </select>
      </div>
      {[
        w.date + " " + w.time + " IST",
        [w.venue, w.city].filter(Boolean).join(", ") || "—",
        words[4],
      ].map((a, i) => (
        <details key={i}>
          <summary className="cursor-pointer">{words[i + 1]}</summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
}
