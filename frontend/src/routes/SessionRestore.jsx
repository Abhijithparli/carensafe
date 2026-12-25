import { useEffect, useState } from "react";
import { restoreSessions } from "../api/axios";
import { IS_EDITING } from "../utils/siteEditor";

/**
 * Access tokens are kept in memory only. After a reload, a remembered customer / admin session is restored from its
 * HttpOnly refresh cookie before any route renders, so route guards see the real session state (no flash of the
 * login page, no request without a token). The website inside the admin's editor always shows the guest view.
 */
const SessionRestore = ({ children }) => {
  const [ready, setReady] = useState(IS_EDITING);

  useEffect(() => {
    if (IS_EDITING) return undefined;
    let active = true;
    restoreSessions().finally(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  return ready ? children : null;
};

export default SessionRestore;
