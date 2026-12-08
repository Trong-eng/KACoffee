import { Activity } from "./lib.mjs";

// AD-UC006 Log In (UC007 is exported from ad_uc007.mjs)
export default function () {
  const d = new Activity("AD-UC006", {
    title: "Log In",
    pre: "The user has an active account: a customer account created through UC001, or an employee account provisioned by Admin or Manager.",
    post: "The user is authenticated and the work area of the user's role is displayed.",
    lanes: ["User", "KACoffee System"],
  });
  const U = 0, S = 1;
  d.start("s", U, 0);
  d.action("open", "Open the sign-in page of the user group", U, 1, { w: 190 });
  d.action("form", "Present the sign-in form", S, 1);
  d.decision("m", U, 2.1);
  d.action("enter", "Enter the credentials and submit", U, 3, { w: 190 });
  d.action("verify", "Verify that an active account matches the credentials", S, 4, { w: 200, h: 50 });
  d.decision("d1", S, 5);
  d.action("tok", "Issue access and refresh tokens; load the profile and role", S, 6, { w: 200, h: 50 });
  d.action("area", "Open the work area of the user's role", S, 7, { w: 230 });
  d.end("e", S, 8);

  d.flow("s", "open");
  d.flow("open", "form", "r", "l");
  d.flow("form", "m", "b", "r");
  d.flow("m", "enter");
  d.flow("enter", "verify", "r", "t");
  d.flow("verify", "d1");
  d.flow("d1", "tok", "b", "t", { label: "[valid]", lx: -0.2, ox: 28 });
  d.loop("d1", "m", d.cx(U) - 115, "l", "l", { label: "[invalid or\ninactive]", lx: -1, ox: -42, oy: -18 });
  d.flow("tok", "area");
  d.flow("area", "e");
  return d.finish(9);
}
