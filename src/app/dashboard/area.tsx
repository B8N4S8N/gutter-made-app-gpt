"use client";
import { useEffect, useRef, useState } from "react";
import type { Map as Atlas, Circle } from "leaflet";
import "leaflet/dist/leaflet.css";
import { LocateFixed } from "lucide-react";
type Point = [number, number];
export default function Area({
  lat,
  lng,
  miles,
  pro,
}: {
  lat?: number;
  lng?: number;
  miles?: number;
  pro: boolean;
}) {
  const host = useRef<HTMLDivElement>(null),
    map = useRef<Atlas | null>(null),
    ring = useRef<Circle | null>(null);
  const [point, setPoint] = useState<Point | null>(
    lat != null && lng != null ? [lat, lng] : null,
  );
  const [radius, setRadius] = useState(miles || 20);
  const [error, warn] = useState("");
  useEffect(() => {
    let closed = false;
    import("leaflet")
      .then((L) => {
        if (closed || !host.current) return;
        const m = (map.current = L.map(host.current, {
          scrollWheelZoom: false,
          worldCopyJump: true,
        }).setView([39, -98], 4));
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution:
            '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(m);
        const marker = L.circleMarker([0, 0], {
          radius: 7,
          color: "white",
          fillColor: "#ff681c",
          fillOpacity: 1,
        });
        const circle = (ring.current = L.circle([0, 0], {
          radius: 1,
          color: "#ff6515",
          weight: 3,
          fillOpacity: 0.22,
        }));
        m.on("click", (e) => {
          const p = e.latlng.wrap();
          setPoint([p.lat, p.lng]);
          warn("");
        });
        m.on("place", (e) => {
          const { center, size } = e as unknown as {
            center: Point;
            size: number;
          };
          marker.setLatLng(center).addTo(m);
          if (pro) {
            circle
              .setLatLng(center)
              .setRadius(size * 1609.344)
              .addTo(m);
            m.fitBounds(circle.getBounds(), {
              padding: [14, 14],
              animate: false,
            });
          } else
            m.setView(center, Math.max(16, m.getZoom()), { animate: false });
        });
        m.fire("loadedArea");
      })
      .catch(() => warn("Map unavailable. Reload to retry."));
    return () => {
      closed = true;
      map.current?.remove();
      map.current = null;
    };
  }, [pro]);
  useEffect(() => {
    if (!point) return;
    const place = () =>
      map.current?.fire("place", { center: point, size: radius });
    if (map.current) {
      place();
      return;
    }
    const timer = setInterval(() => {
      if (map.current) {
        place();
        clearInterval(timer);
      }
    }, 100);
    return () => clearInterval(timer);
  }, [point, radius]);
  function locate() {
    if (!navigator.geolocation)
      return warn("Tap the map to choose a location.");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPoint([coords.latitude, coords.longitude]);
        warn("");
      },
      () => warn("Location unavailable. Tap the map instead."),
      { timeout: 10000 },
    );
  }
  async function find() {
    const zip = host.current
      ?.closest("form")
      ?.querySelector<HTMLInputElement>("[name=zip]")?.value;
    if (!zip?.match(/^\d{5}$/)) return warn("Enter a five-digit ZIP first.");
    try {
      const data = await (
        await fetch("https://api.zippopotam.us/us/" + zip)
      ).json();
      const p = data.places[0];
      setPoint([Number(p.latitude), Number(p.longitude)]);
      warn("ZIP centered. Tap the map to refine your pin.");
    } catch {
      warn("ZIP lookup unavailable. Tap the map instead.");
    }
  }
  return (
    <>
      <div className="tools">
        <button type="button" onClick={find}>
          Find ZIP
        </button>
        <button type="button" onClick={locate}>
          <LocateFixed size={16} /> Use my location
        </button>
      </div>
      <p>
        {error ||
          (pro
            ? "Tap the center of your work area."
            : "Zoom in and tap your home to place the pin.")}
      </p>
      <div className="geo" ref={host} />
      <input name="lat" type="hidden" value={point?.[0] ?? ""} />
      <input name="lng" type="hidden" value={point?.[1] ?? ""} />
      {pro && (
        <label>
          Service radius · {radius} miles
          <input
            type="range"
            name="miles"
            min="5"
            max="100"
            step="5"
            value={radius}
            onChange={(e) => setRadius(+e.target.value)}
          />
        </label>
      )}
      <label className="confirm">
        <input key={String(point)} required type="checkbox" disabled={!point} />{" "}
        {point
          ? "I confirm this pin is correct."
          : "Choose a location before saving."}
      </label>
    </>
  );
}
