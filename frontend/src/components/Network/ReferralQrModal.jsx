import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { AlertCircle, Download, Loader2, Share2 } from "lucide-react";
import Modal from "../common/Modal";
import { FOCUS_RING } from "../../constants/customerTheme";
import { canvasToBlob, referralCardFileName, renderReferralCard } from "../../utils/referralQr";

const PRIMARY =
  "inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3b2a8a] via-[#7c3aed] to-[#d6008a] px-5 text-[14px] font-bold text-white shadow-[0_6px_18px_rgba(124,58,237,0.28)] hover:opacity-90 disabled:opacity-50";
const SECONDARY =
  "inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-pink-200 bg-white px-5 text-[14px] font-bold text-[#d6008a] hover:bg-[#fff5fa] disabled:opacity-50";

// The card is drawn in the browser (no API); cached per link so reopening is instant
const useReferralCard = (link, code, enabled) =>
  useQuery({
    queryKey: ["referral_card", link, code],
    queryFn: async () => {
      const canvas = await renderReferralCard({ link, code });
      const blob = await canvasToBlob(canvas);
      if (!blob) throw new Error("Couldn't create the image");
      return { dataUrl: canvas.toDataURL("image/png"), blob };
    },
    enabled,
    staleTime: Infinity,
    retry: false,
  });

/** A downloadable / shareable QR card of the member's referral link. */
const ReferralQrModal = ({ open, onClose, link, code }) => {
  const { data, isLoading, isError, refetch } = useReferralCard(link, code, open);
  const fileName = referralCardFileName(code);
  const file = data && typeof File === "function" ? new File([data.blob], fileName, { type: "image/png" }) : null;
  const canShareFile = Boolean(file && navigator.canShare?.({ files: [file] }));

  const download = () => {
    const url = URL.createObjectURL(data.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success("QR code downloaded");
  };

  const share = () =>
    navigator.share({ files: [file], title: "Care N Safe", text: `Join my team on Care N Safe: ${link}` }).catch((error) => {
      if (error?.name !== "AbortError") toast.error("Couldn't share the image. Download it instead.");
    });

  return (
    <Modal open={open} onClose={onClose} title="Your referral QR code" description="Show it, print it or post it: scanning it opens your invite link.">
      <div className="mx-auto w-full max-w-[320px]">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#3b2a8a] via-[#7c3aed] to-[#d6008a] shadow-[0_12px_32px_-12px_rgba(59,42,138,0.45)]">
          {data && <img src={data.dataUrl} alt={`QR code for referral link ${link}, code ${code}`} className="h-full w-full object-contain" />}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 size={28} aria-hidden="true" className="animate-spin text-white" />
              <span className="sr-only">Creating your QR code…</span>
            </div>
          )}
          {isError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/95 p-6 text-center">
              <AlertCircle size={26} aria-hidden="true" className="text-rose-500" />
              <p className="text-[13.5px] font-semibold text-rose-600">Couldn't create the QR code.</p>
              <button type="button" onClick={() => refetch()} className={`rounded-lg px-3 py-1.5 text-[13px] font-bold text-[#d6008a] hover:bg-[#fff5fa] ${FOCUS_RING}`}>
                Try again
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <button type="button" onClick={download} disabled={!data} className={`${PRIMARY} ${FOCUS_RING}`}>
          <Download size={17} aria-hidden="true" /> Download PNG
        </button>
        {canShareFile && (
          <button type="button" onClick={share} className={`${SECONDARY} ${FOCUS_RING}`}>
            <Share2 size={17} aria-hidden="true" /> Share image
          </button>
        )}
      </div>
    </Modal>
  );
};

export default ReferralQrModal;
