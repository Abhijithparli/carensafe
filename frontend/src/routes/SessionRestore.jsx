import { useEffect, useState } from "react";
import { restoreSessions } from "../api/axios";

/**
 * Access tokens are kept in memory only. After a reload, a remembered customer / admin session is restored from its
 * HttpOnly refresh cookie before any route renders, so route guards see the real session state (no flash of the
 * login page, no request without a token).
 */
const SessionRestore = ({ children }) => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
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
