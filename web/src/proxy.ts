import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * With MAINTENANCE_MODE=1 set on the server, every public page shows the
 * maintenance page. The admin panel keeps working.
 *
 * For the admin panel: keeps the staff session cookie fresh and sends
 * signed-out visitors to the login page. Pages and actions still check the
 * session themselves; this is a convenience, not the security boundary.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith("/admin")) {
    if (process.env.MAINTENANCE_MODE !== "1") return NextResponse.next();
    if (pathname === "/maintenance") return NextResponse.next();
    return NextResponse.rewrite(new URL("/maintenance", request.url), {
      headers: { "Cache-Control": "no-store" },
    });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);
  const isLogin = request.nextUrl.pathname === "/admin/login";

  if (!signedIn && !isLogin) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  if (signedIn && isLogin) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }
  return response;
}

export const config = {
  // everything except Next.js assets and files with an extension (images, robots.txt)
  matcher: ["/((?!_next/|.*\\..*).*)"],
};
