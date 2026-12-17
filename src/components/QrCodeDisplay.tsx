"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";

interface QrCodeDisplayProps {
  value: string;
  size?: number;
  label?: string;
}

export function QrCodeDisplay({
  value,
  size = 136,
  label,
}: QrCodeDisplayProps) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 2,
      color: {
        dark: "#081629",
        light: "#FFFFFF",
      },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        // fallback text shown below
      });
    return () => {
      cancelled = true;
    };
  }, [value, size]);

  return (
    <div className="inline-flex flex-col items-center gap-1.5 rounded-[10px] bg-white p-2.5 border border-hairline">
      {dataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={dataUrl}
          alt={label ?? `QR code for ${value}`}
          width={size}
          height={size}
          className="rounded-[6px]"
        />
      ) : (
        <div
          style={{ width: size, height: size }}
          className="animate-pulse rounded-[6px] bg-ivory-100"
        />
      )}
      <span className="font-mono text-[11px] font-semibold tracking-wider text-navy-900">
        {value}
      </span>
    </div>
  );
}
