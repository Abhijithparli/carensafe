import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowDown, ArrowUp, Copy, CornerUpRight, EyeOff, ImagePlus, Link2, PackageOpen, SlidersHorizontal, Trash2 } from "lucide-react";
import { SITE_CONTENT_KEY } from "../../hooks/common/useContent";
import { isMessageFrom, sendMessage } from "../../utils/siteEditor";
import { editText } from "./editText";
import { findPart, optionsFor, selectPart, spotAt } from "./findSpots";

const send = (message) => sendMessage(window.parent, message);
const NAMES = { text: "Text", picture: "Picture", entry: "Item", section: "Section", product: "Product" };
const TOOLBAR_SPACE = 54;

const frameOf = (measurable, pad = 4) => {
  const { left, top, width, height } = measurable.getBoundingClientRect();
  return { left: left - pad, top: top - pad, width: width + pad * 2, height: height + pad * 2 };
};
// A text is outlined as wide as its words, not as its whole paragraph
const measurableOf = ({ kind, node }, element, input) => {
  if (kind !== "text") return element;
  if (input) return input;
  if (!node?.isConnected || !node.nodeValue) return element;
  const range = document.createRange();
  range.selectNodeContents(node);
  return range;
};
const isSameFrame = (a, b) => a === b || (a && b && ["left", "top", "width", "height"].every((side) => Math.abs(a[side] - b[side]) < 0.5));

// Closed tabs, questions and menus open on the first click; their text can be edited once they are open
const opensOnClick = (target) => {
  const control = target.closest("button, [role=tab], summary");
  if (!control || control.type === "submit") return false;
  const states = ["aria-expanded", "aria-pressed", "aria-selected"].map((name) => control.getAttribute(name));
  return states.includes("false") || (states.includes("true") && !control.textContent.trim());
};

const Tool = ({ icon: Icon, label, onClick, disabled, showLabel }) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    className="flex h-9 min-w-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-[13px] font-semibold text-white hover:bg-white/15 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
  >
    <Icon size={16} aria-hidden="true" />
    {showLabel && label}
  </button>
);

/**
 * The part of the website editor that runs on the website itself (only inside Admin › Website editor, see utils/siteEditor.js):
 * outlines what can be edited, lets texts be typed in place and offers what else can be done with the selected part. Every change is
 * sent to the editor page, which sends the new content back.
 */
const EditorOverlay = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [isEditing, setIsEditing] = useState(true);
  const [hovered, setHovered] = useState(null);
  const [selected, setSelected] = useState(null);
  const [frames, setFrames] = useState({});
  const typing = useRef(null);

  const stopTyping = useCallback((isSaved = true) => {
    typing.current?.finish(isSaved);
    typing.current = null;
  }, []);

  const showPart = useCallback((key, path) => {
    const element = findPart(key, path);
    if (!element) return;
    const part = selectPart(key, path, element);
    part.element.scrollIntoView({ block: part.element.offsetHeight > window.innerHeight * 0.8 ? "start" : "center", behavior: "smooth" });
    setSelected(part);
  }, []);

  useEffect(() => {
    const handleMessage = (event) => {
      if (!isMessageFrom(event, window.parent)) return;
      const { type, content, path, key } = event.data;
      if (type === "content") queryClient.setQueryData(SITE_CONTENT_KEY, content);
      if (type === "go") {
        setSelected(null);
        navigate(path);
      }
      if (type === "show") showPart(key, path);
      if (type === "mode") {
        stopTyping();
        setIsEditing(event.data.isEditing);
        setHovered(null);
        setSelected(null);
      }
    };
    window.addEventListener("message", handleMessage);
    send({ type: "ready" });
    return () => window.removeEventListener("message", handleMessage);
  }, [navigate, queryClient, showPart, stopTyping]);

  useEffect(() => {
    send({ type: "route", path: pathname });
  }, [pathname]);

  useEffect(() => {
    if (!isEditing) return undefined;
    const isOurs = (event) => event.target instanceof Element && Boolean(event.target.closest("[data-site-editor]"));
    const isTyping = (event) => typing.current?.input.contains(event.target);

    const handleMove = (event) => setHovered(isOurs(event) || isTyping(event) ? null : spotAt(event.clientX, event.clientY));
    const handleLeave = () => setHovered(null);
    // Selecting text by dragging may end outside of it: that isn't a click on something else
    let beganInText = false;
    const handleDown = (event) => {
      beganInText = Boolean(isTyping(event));
    };

    const handleClick = (event) => {
      if (isOurs(event)) return;
      if (isTyping(event) || (beganInText && typing.current)) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      // Pressed with the keyboard: no place on the page belongs to it
      if (event.detail === 0 || opensOnClick(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
      stopTyping();
      const spot = spotAt(event.clientX, event.clientY);
      setSelected(spot);
      setHovered(null);
      if (!spot || spot.kind === "product") return;
      send({ type: "select", key: spot.key, path: spot.path });
      if (spot.kind !== "text") return;
      typing.current = editText(spot, (value) => {
        typing.current = null;
        if (value !== undefined) send({ type: "set", key: spot.key, path: spot.path, value });
      });
      // Can't be typed in place: its field opens beside the page
      if (!typing.current) send({ type: "open", key: spot.key, path: spot.path });
    };

    const handleKeyDown = (event) => {
      if (isOurs(event) || isTyping(event)) return;
      const isCommand = event.ctrlKey || event.metaKey;
      if (isCommand && ["z", "y"].includes(event.key.toLowerCase())) {
        event.preventDefault();
        send({ type: event.key.toLowerCase() === "y" || event.shiftKey ? "redo" : "undo" });
      } else if (event.key === "Escape") setSelected(null);
    };
    const block = (event) => event.preventDefault();

    document.addEventListener("pointermove", handleMove, true);
    document.addEventListener("pointerleave", handleLeave);
    document.addEventListener("pointerdown", handleDown, true);
    document.addEventListener("click", handleClick, true);
    document.addEventListener("keydown", handleKeyDown, true);
    document.addEventListener("submit", block, true);
    document.addEventListener("dragstart", block, true);
    return () => {
      document.removeEventListener("pointermove", handleMove, true);
      document.removeEventListener("pointerleave", handleLeave);
      document.removeEventListener("pointerdown", handleDown, true);
      document.removeEventListener("click", handleClick, true);
      document.removeEventListener("keydown", handleKeyDown, true);
      document.removeEventListener("submit", block, true);
      document.removeEventListener("dragstart", block, true);
    };
  }, [isEditing, stopTyping]);

  // Outlines follow the page while it scrolls, moves and is drawn again
  useEffect(() => {
    if (!hovered && !selected) return undefined;
    let request;
    let current = selected?.element;
    let missing = 0;
    const update = () => {
      if (selected && !current?.isConnected) {
        current = selected.key ? findPart(selected.key, selected.path) : null;
        missing = current ? 0 : missing + 1;
      }
      const next = {
        hovered: hovered?.element.isConnected ? frameOf(measurableOf(hovered, hovered.element)) : null,
        selected: current ? frameOf(measurableOf(selected, current, typing.current?.input)) : null,
      };
      setFrames((old) => (isSameFrame(old.hovered, next.hovered) && isSameFrame(old.selected, next.selected) ? old : next));
      // Deleted or hidden
      if (missing > 30) setSelected(null);
      else request = requestAnimationFrame(update);
    };
    request = requestAnimationFrame(update);
    return () => cancelAnimationFrame(request);
  }, [hovered, selected]);

  if (!isEditing) return null;

  const { entry, entryCount, linkGroup, canHide } = selected ? optionsFor(selected) : {};
  const act = (message) => {
    stopTyping();
    send({ key: selected.key, ...message });
  };
  const changeEntry = (action, nextIndex) => {
    act({ type: action, path: entry, step: nextIndex - entry.at(-1) });
    setSelected(null);
    // Once the page shows the new order
    if (nextIndex !== null) setTimeout(() => showPart(selected.key, [...entry.slice(0, -1), nextIndex]), 250);
  };
  const index = entry?.at(-1);
  const place = selected && frames.selected;
  // Nothing is drawn for a part that is scrolled out of view
  const box = place && place.top < window.innerHeight && place.top + place.height > 0 ? place : null;
  const isAbove = box && box.top > TOOLBAR_SPACE + 8;
  const toolbarTop = box && (isAbove ? box.top - TOOLBAR_SPACE + 4 : Math.min(Math.max(box.top + box.height + 8, 8), window.innerHeight - TOOLBAR_SPACE));

  return (
    <div data-site-editor className="font-sans">
      {hovered && frames.hovered && hovered.element !== selected?.element && (
        <div style={frames.hovered} className="pointer-events-none fixed z-[400] rounded-md border-2 border-dashed border-sky-500">
          <span className="absolute -top-6 left-0 whitespace-nowrap rounded-md bg-sky-600 px-2 py-0.5 text-[11px] font-semibold text-white">{NAMES[hovered.kind]}</span>
        </div>
      )}
      {box && (
        <>
          <div style={box} className="pointer-events-none fixed z-[400] rounded-md border-2 border-sky-600" />
          <div
            role="toolbar"
            aria-label={`${NAMES[selected.kind]} tools`}
            // Keeps the cursor in the text while a tool is pressed
            onMouseDown={(event) => event.preventDefault()}
            style={{ top: toolbarTop, left: Math.max(8, Math.min(box.left, window.innerWidth - 340)) }}
            className="fixed z-[401] flex max-w-[calc(100vw-16px)] items-center gap-0.5 overflow-x-auto rounded-xl bg-slate-900 p-1 shadow-xl"
          >
            <span className="px-2 text-[12px] font-semibold text-white/60">{NAMES[selected.kind]}</span>
            {selected.kind === "picture" && <Tool icon={ImagePlus} label="Change picture" showLabel onClick={() => act({ type: "picture", path: selected.path })} />}
            {selected.kind === "product" && (
              <Tool icon={PackageOpen} label="Edit product" showLabel onClick={() => send({ type: "product", productId: selected.productId })} />
            )}
            {linkGroup && <Tool icon={Link2} label="Link" showLabel onClick={() => act({ type: "open", path: linkGroup })} />}
            {entry && (
              <>
                <Tool icon={ArrowUp} label="Move back" disabled={index === 0} onClick={() => changeEntry("move", index - 1)} />
                <Tool icon={ArrowDown} label="Move forward" disabled={index >= entryCount - 1} onClick={() => changeEntry("move", index + 1)} />
                <Tool icon={Copy} label="Add a copy" onClick={() => changeEntry("copy", index + 1)} />
                <Tool icon={Trash2} label="Delete item" onClick={() => changeEntry("remove", null)} />
              </>
            )}
            {selected.kind !== "product" && <Tool icon={SlidersHorizontal} label="All settings" onClick={() => act({ type: "open", path: entry || [] })} />}
            {canHide && <Tool icon={EyeOff} label="Hide section" onClick={() => act({ type: "set", path: ["visible"], value: false })} />}
            {selected.link && <Tool icon={CornerUpRight} label="Open this page" onClick={() => {
              stopTyping();
              setSelected(null);
              navigate(selected.link);
            }} />}
          </div>
        </>
      )}
    </div>
  );
};

export default EditorOverlay;
