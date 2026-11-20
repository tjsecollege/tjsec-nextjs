"use client";

import { useRef, useState } from "react";
import { ZoomOverlay } from "../../components/AlbumGallery";

// The biggest file in an <img>'s srcset (WordPress puts a smaller size in src).
function largestSrc(img) {
  let best = img.currentSrc || img.src;
  let bestWidth = 0;
  for (const part of (img.getAttribute("srcset") || "").split(",")) {
    const [url, width] = part.trim().split(/\s+/);
    const w = parseInt(width, 10) || 0;
    if (url && w > bestWidth) {
      best = url;
      bestWidth = w;
    }
  }
  return best;
}

// A post's body as written in the WordPress editor. Clicking a photo opens it
// full size (arrows step through the post's other photos); linked photos keep their link.
export default function PostContent({ html }) {
  const ref = useRef(null);
  const [photos, setPhotos] = useState([]);
  const [index, setIndex] = useState(null);

  function onClick(e) {
    const img = e.target.closest?.("img");
    if (!img || img.closest("a")) return;
    const imgs = [...ref.current.querySelectorAll("img")].filter((i) => !i.closest("a"));
    setPhotos(imgs.map((i) => ({ url: largestSrc(i), alt: i.alt })));
    setIndex(imgs.indexOf(img));
  }

  return (
    <>
      <div ref={ref} className="tjs-post-content" onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />
      <ZoomOverlay photos={photos} index={index} onChange={setIndex} fallbackAlt="Photo" />
    </>
  );
}
