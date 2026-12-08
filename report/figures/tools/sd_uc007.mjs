import { Sequence } from "./seq.mjs";

// SD-UC007 Log Out
export default function () {
  const s = new Sequence("SD-UC007", {
    title: "UC007",
    parts: [
      { id: "u", kind: "actor", name: "User" },
      { id: "hdr", kind: "boundary", name: "AppHeader" },
      { id: "pg", kind: "boundary", name: "ProtectedPage" },
      { id: "ses", kind: "control", name: "SessionController" },
      { id: "lc", kind: "control", name: "LoginController" },
      { id: "tok", kind: "entity", name: "RefreshToken" },
    ],
    gaps: [110, 110, 110, 110, 110],
  });
  s.call("u", "hdr", "selectLogOut()");
  s.call("hdr", "ses", "logOut()", { at: "near" });
  // the browser-side session controller asks the server to revoke the token
  s.call("ses", "lc", "logOut(refreshToken)");
  s.callRet("lc", "tok", "findValid(tokenHash)", "token | null");
  s.opt("token found", () => s.callRet("lc", "tok", "revoke()", "revoked"));
  s.ret("lc", "ses", "logged out");
  s.self("ses", "clearTokensAndProfile()");
  s.ret("ses", "hdr", "session cleared", { at: "near" });
  // the header, not the controller, tells the open page that the session ended
  s.opt("the current page is protected", () => {
    s.call("hdr", "pg", "sessionEnded()");
    s.self("pg", "redirectToSignIn()");
    s.ret("pg", "hdr", "redirected");
  });
  s.ret("hdr", "u", "signed-out header");
  return s.finish();
}
