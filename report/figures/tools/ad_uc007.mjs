import { Activity } from "./lib.mjs";

// AD-UC007 Log Out
export default function () {
  const d = new Activity("AD-UC007", {
    title: "Log Out",
    pre: "The user is signed in.",
    post: "The refresh token of the session is revoked and the session is ended on the browser.",
    lanes: ["User", "KACoffee System"],
    laneW: 260,
  });
  const U = 0, S = 1;
  d.start("s", U, 0);
  d.action("sel", "Select “Log Out”", U, 1);
  d.action("rev", "Revoke the refresh token of the session", S, 1, { w: 200, h: 50 });
  d.action("clear", "Remove the stored tokens and profile from the browser", S, 2, { w: 200, h: 50 });
  d.action("show", "Show the signed-out header; protected pages redirect to sign-in", S, 3, { w: 200, h: 54 });
  d.end("e", S, 4);
  d.flow("s", "sel");
  d.flow("sel", "rev", "r", "l");
  d.flow("rev", "clear");
  d.flow("clear", "show");
  d.flow("show", "e");
  return d.finish(5);
}
