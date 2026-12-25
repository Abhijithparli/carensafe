import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { AlertCircle, ArrowLeft, Eye, Loader2, Monitor, PanelRight, Pencil, Redo2, Smartphone, Undo2 } from "lucide-react";
import EditorCanvas from "../../../components/Admin/Content/EditorCanvas";
import EditorPanel from "../../../components/Admin/Content/EditorPanel";
import PictureDialog from "../../../components/Admin/Content/PictureDialog";
import { PicturePickerContext } from "../../../components/Admin/Content/picturePicker";
import { ADMIN_SECONDARY_BUTTON } from "../../../components/Admin/Orders/adminOrderStyles";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import { FRONTEND_ROUTES, adminProductPath, productDetailPath } from "../../../constants/frontendRoutes";
import { EDITOR_PAGES, pageByPath, sectionByKey } from "../../../content/editorPages";
import { useGetEditedContent, useSaveContent } from "../../../hooks/Admin/ContentHooks";
import { keepDrafts, useContentDrafts } from "../../../hooks/Admin/SiteEditorHooks";
import { useGetProducts } from "../../../hooks/Products/ProductHooks";
import { usePageTitle } from "../../../hooks/common/usePageTitle";
import { mergeContent } from "../../../utils/content";
import { copyEntry, getAt, moveEntry, removeEntry, setAt } from "../../../utils/contentEdit";
import { contentProblem } from "../../../utils/contentForm";
import { getErrorMessage } from "../../../utils/errorMessage";
import { isMessageFrom, sendMessage } from "../../../utils/siteEditor";

const BAR_BUTTON =
  "inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-lg px-2.5 text-[13.5px] font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70";
const BAR_ON = "bg-white/15 text-white";
const PAGE_GROUPS = ["Health guides", "Policies"];
const isUpload = (text) => /^https:\/\/res\.cloudinary\.com\//.test(text);
const uploadsIn = (value) => (typeof value === "string" ? [value].filter(isUpload) : value && typeof value === "object" ? Object.values(value).flatMap(uploadsIn) : []);

const Choice = ({ label, options, value, onChange }) => (
  <div role="group" aria-label={label} className="flex rounded-xl bg-white/5 p-0.5">
    {options.map(({ key, name, icon: Icon }) => (
      <button key={String(key)} type="button" aria-pressed={value === key} aria-label={name} title={name} onClick={() => onChange(key)} className={`${BAR_BUTTON} h-9 ${value === key ? BAR_ON : ""}`}>
        <Icon size={17} aria-hidden="true" />
        <span className="hidden xl:inline">{name}</span>
      </button>
    ))}
  </div>
);

/**
 * Website editor: the real website in a frame, edited by clicking on it (components/SiteEditor runs inside the frame). Changes are
 * kept here as drafts with undo until they are published, one section at a time.
 */
const Editor = ({ published }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const frameRef = useRef(null);
  const [{ drafts, past, future }, dispatch] = useContentDrafts();
  const [startPath] = useState(() => (EDITOR_PAGES.find(({ id }) => id === params.get("page")) || EDITOR_PAGES[0]).path || FRONTEND_ROUTES.LANDING);
  const [path, setPath] = useState(startPath);
  const [part, setPart] = useState(null); // { key, path } open in the panel
  const [isEditing, setIsEditing] = useState(true);
  const [isPhone, setIsPhone] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false); // small screens
  const [picture, setPicture] = useState(null); // { current, onChoose }
  const [isDiscarding, setIsDiscarding] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const save = useSaveContent();
  const { data: products } = useGetProducts({ limit: 1 });
  const productId = products?.data?.[0]?._id;

  const page = pageByPath(path);
  const changed = Object.keys(drafts);
  const content = useMemo(() => ({ ...published, ...drafts }), [published, drafts]);
  const publishedOf = useCallback((key) => mergeContent(sectionByKey(key).value, published[key]), [published]);
  const valueOf = (key) => drafts[key] ?? publishedOf(key);

  const send = useCallback((message) => sendMessage(frameRef.current?.contentWindow, message), []);
  const edit = useCallback(
    (key, change, isTyping = false) => dispatch({ type: "edit", key, saved: publishedOf(key), edit: change, isTyping, time: Date.now() }),
    [dispatch, publishedOf]
  );
  const openPart = (key, partPath, isFromPage = false) => {
    setPart({ key, path: partPath });
    setIsPanelOpen(true);
    if (!isFromPage) send({ type: "show", key, path: partPath });
  };

  // The website shows every change at once
  useEffect(() => {
    send({ type: "content", content });
    keepDrafts(drafts);
  }, [content, drafts, send]);

  useEffect(() => {
    if (changed.length === 0) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed.length]);

  useEffect(() => {
    const handleMessage = (event) => {
      if (!isMessageFrom(event, frameRef.current?.contentWindow)) return;
      const { type, key, path: place, value, step } = event.data;
      if (type === "ready") {
        send({ type: "content", content });
        send({ type: "mode", isEditing });
      } else if (type === "route") {
        setPath(place);
        setPart(null);
      } else if (type === "undo" || type === "redo") dispatch({ type });
      else if (type === "product") window.open(adminProductPath(event.data.productId), "_blank", "noopener");
      if (!sectionByKey(key)) return;
      if (type === "set") edit(key, (old) => setAt(old, place, value));
      if (type === "move") edit(key, (old) => moveEntry(old, place, step));
      if (type === "copy") edit(key, (old) => copyEntry(old, place));
      if (type === "remove") {
        edit(key, (old) => removeEntry(old, place));
        setPart(null);
      }
      if (type === "open") openPart(key, place, true);
      // An open form follows what is clicked on the page
      if (type === "select" && part && part.key !== key) setPart({ key, path: [] });
      if (type === "picture") setPicture({ current: getAt(valueOf(key), place), onChoose: (address) => edit(key, (old) => setAt(old, place, address)) });
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  });

  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key.toLowerCase();
      // Fields keep their own undo
      if (!(event.ctrlKey || event.metaKey) || !["z", "y"].includes(key) || event.target.closest?.("input, textarea")) return;
      event.preventDefault();
      dispatch({ type: key === "y" || event.shiftKey ? "redo" : "undo" });
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dispatch]);

  const choosePage = (id) => {
    const next = EDITOR_PAGES.find((item) => item.id === id);
    setPart(null);
    send({ type: "go", path: next.path || productDetailPath(productId) });
  };
  const chooseMode = (next) => {
    setIsEditing(next);
    send({ type: "mode", isEditing: next });
  };

  const publish = async () => {
    const broken = changed.map((key) => ({ key, problem: contentProblem(sectionByKey(key).value, drafts[key]) })).find(({ problem }) => problem);
    if (broken) {
      toast.error(`${sectionByKey(broken.key).label}: ${broken.problem}`);
      openPart(broken.key, []);
      return;
    }
    setIsPublishing(true);
    try {
      for (const key of changed) {
        await save.mutateAsync({ key, value: drafts[key] });
        dispatch({ type: "published", key });
      }
      toast.success("Your changes are live");
    } catch (error) {
      toast.error(getErrorMessage(error, "Couldn't publish everything. Please try again."));
    }
    setIsPublishing(false);
  };

  const options = (group) =>
    EDITOR_PAGES.filter((item) => item.group === group && (item.path || productId)).map(({ id, label }) => (
      <option key={id} value={id} className="text-slate-900">
        {label}
      </option>
    ));

  return (
    <PicturePickerContext value={(current, onChoose) => setPicture({ current, onChoose })}>
      <div data-admin className="flex h-dvh flex-col overflow-hidden bg-slate-100 font-sans text-slate-900">
        <header className="flex flex-wrap items-center gap-x-2 gap-y-1 bg-slate-900 px-2 py-1.5 text-white sm:px-3">
          <button type="button" onClick={() => navigate(FRONTEND_ROUTES.ADMIN_DASHBOARD)} className={BAR_BUTTON}>
            <ArrowLeft size={18} aria-hidden="true" /> <span className="hidden md:inline">Admin</span>
          </button>
          <h1 className="sr-only">Website editor</h1>
          <select
            aria-label="Page"
            value={page?.id || ""}
            onChange={(event) => choosePage(event.target.value)}
            className="h-10 min-w-0 max-w-[15rem] flex-1 rounded-lg border border-white/15 bg-white/5 px-3 text-[14px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 md:flex-none"
          >
            {!page && (
              <option value="" className="text-slate-900">
                Other page
              </option>
            )}
            {options(undefined)}
            {PAGE_GROUPS.map((group) => (
              <optgroup key={group} label={group} className="text-slate-900">
                {options(group)}
              </optgroup>
            ))}
          </select>
          <div className="flex items-center gap-2 lg:mx-auto">
            <Choice
              label="Mode"
              value={isEditing}
              onChange={chooseMode}
              options={[
                { key: true, name: "Edit", icon: Pencil },
                { key: false, name: "Preview", icon: Eye },
              ]}
            />
            <Choice
              label="Screen"
              value={isPhone}
              onChange={setIsPhone}
              options={[
                { key: false, name: "Desktop", icon: Monitor },
                { key: true, name: "Phone", icon: Smartphone },
              ]}
            />
          </div>
          <div className="ml-auto flex items-center gap-1">
            <button type="button" aria-label="Undo" title="Undo" disabled={!past.length || isPublishing} onClick={() => dispatch({ type: "undo" })} className={BAR_BUTTON}>
              <Undo2 size={18} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Redo" title="Redo" disabled={!future.length || isPublishing} onClick={() => dispatch({ type: "redo" })} className={BAR_BUTTON}>
              <Redo2 size={18} aria-hidden="true" />
            </button>
            {changed.length > 0 && (
              <button type="button" disabled={isPublishing} onClick={() => setIsDiscarding(true)} className={BAR_BUTTON}>
                Discard
              </button>
            )}
            <button
              type="button"
              disabled={!changed.length || isPublishing}
              onClick={publish}
              className="ml-1 inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-[14px] font-bold text-white transition-colors hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {isPublishing && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
              {changed.length || isPublishing ? "Publish" : "Published"}
            </button>
            <button type="button" aria-label="Sections" title="Sections" aria-expanded={isPanelOpen} onClick={() => setIsPanelOpen(!isPanelOpen)} className={`${BAR_BUTTON} lg:hidden`}>
              <PanelRight size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="relative flex min-h-0 flex-1">
          <EditorCanvas frameRef={frameRef} path={startPath} isPhone={isPhone} />
          <aside
            aria-label="Sections and settings"
            className={`${isPanelOpen ? "block" : "hidden"} absolute inset-y-0 right-0 z-10 w-full max-w-[360px] border-l border-slate-200 bg-white shadow-2xl lg:static lg:block lg:w-[340px] lg:shadow-none`}
          >
            <EditorPanel page={page} part={part} valueOf={valueOf} drafts={drafts} onOpen={openPart} onClose={() => setPart(null)} onEdit={edit} />
          </aside>
        </div>

        {picture && (
          <PictureDialog
            current={picture.current}
            uploaded={[...new Set(uploadsIn(content))]}
            onClose={() => setPicture(null)}
            onChoose={(address) => {
              picture.onChoose(address);
              setPicture(null);
            }}
          />
        )}
        <ConfirmDialog
          open={isDiscarding}
          title="Discard your changes?"
          description="Everything you haven't published goes back to what is on the website now."
          confirmLabel="Discard changes"
          onCancel={() => setIsDiscarding(false)}
          onConfirm={() => {
            dispatch({ type: "discard" });
            setPart(null);
            setIsDiscarding(false);
          }}
        />
      </div>
    </PicturePickerContext>
  );
};

const AdminContentPage = () => {
  usePageTitle("Admin · Website editor");
  const { data, isLoading, isError, refetch } = useGetEditedContent();
  const published = useMemo(() => Object.fromEntries((data?.data || []).map(({ key, value }) => [key, value])), [data]);

  if (isLoading) {
    return (
      <div className="grid h-dvh place-items-center">
        <Loader2 size={32} aria-label="Loading" className="animate-spin text-indigo-600" />
      </div>
    );
  }
  if (isError) {
    return (
      <div role="alert" data-admin className="grid h-dvh place-content-center justify-items-center gap-3 px-6 text-center font-sans">
        <AlertCircle size={32} aria-hidden="true" className="text-rose-500" />
        <p className="text-[15px] font-semibold text-slate-800">Couldn’t load the website content</p>
        <button type="button" onClick={() => refetch()} className={ADMIN_SECONDARY_BUTTON}>
          Try again
        </button>
      </div>
    );
  }
  return <Editor published={published} />;
};

export default AdminContentPage;
