import { useEffect, useRef, useState } from "react";
import { EDITOR_FRAME } from "../../../utils/siteEditor";

const DESKTOP_WIDTH = 1440;
const PHONE = { width: 390, height: 844 };

/** The website in a frame. "Desktop" is always laid out for a wide screen and made smaller when there is less room. */
const EditorCanvas = ({ frameRef, path, isPhone }) => {
  const areaRef = useRef(null);
  const [area, setArea] = useState(null);

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => setArea({ width: contentRect.width, height: contentRect.height }));
    observer.observe(areaRef.current);
    return () => observer.disconnect();
  }, []);

  let frame = null;
  if (area) {
    const width = isPhone ? PHONE.width : Math.max(DESKTOP_WIDTH, area.width);
    const height = isPhone ? Math.min(PHONE.height, area.height) : area.height;
    const scale = Math.min(1, area.width / width);
    frame = { width, height: isPhone ? height : height / scale, transform: `scale(${scale})`, left: Math.max(0, (area.width - width * scale) / 2) };
  }

  return (
    <div className={`min-h-0 min-w-0 flex-1 bg-slate-200 ${isPhone ? "py-4" : ""}`}>
      <div ref={areaRef} className="relative h-full overflow-hidden">
        {frame && (
          <iframe
            ref={frameRef}
            name={EDITOR_FRAME}
            title="Your website"
            src={path}
            style={frame}
            className={`absolute top-0 origin-top-left border-0 bg-white ${isPhone ? "rounded-2xl shadow-2xl" : ""}`}
          />
        )}
      </div>
    </div>
  );
};

export default EditorCanvas;
