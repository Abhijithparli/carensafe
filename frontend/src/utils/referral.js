// The referral link a visitor arrived through (/r/:code), remembered until they sign up (30 days, last link wins).
// localStorage can be unavailable (private mode, blocked storage): then referrals simply aren't remembered.
const KEY = "cns_referral";
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

// Any referral code, generated (7KQ2M9XA) or chosen by the member (PRIYA2026), once normalized
export const REFERRAL_CODE_PATTERN = /^[A-Z0-9]{4,20}$/;

export const normalizeReferralCode = (value) => String(value || "").toUpperCase().replace(/[\s-]/g, "");

// { code, referrerFirstName }
export const saveReferral = ({ code, referrerFirstName }) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ code: normalizeReferralCode(code), referrerFirstName, savedAt: Date.now() }));
  } catch {
    // Storage unavailable
  }
};

// { code, referrerFirstName } or null (none / expired / unreadable)
export const getReferral = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!saved?.code || Date.now() - saved.savedAt > MAX_AGE_MS) return null;
    return { code: saved.code, referrerFirstName: saved.referrerFirstName || null };
  } catch {
    return null;
  }
};

export const clearReferral = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage unavailable
  }
};

// The shareable link of a code on this site
export const referralLink = (code) => `${window.location.origin}/r/${code}`;
