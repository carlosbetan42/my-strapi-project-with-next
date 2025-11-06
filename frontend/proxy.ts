import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { STRAPI_BASE_URL } from "./lib/strapi";

const protectedRoutes = ["/dashboard"];

function checkIsProtectedRoute(path: string) {
  return protectedRoutes.includes(path);
}

export async function proxy(request: NextRequest) {
  const currentPath = request.nextUrl.pathname;

  const isProtectedRoute = checkIsProtectedRoute(currentPath);

  if (!isProtectedRoute) {
    return NextResponse.next();
  }

  try {
    // 1. validar si el susuario tiene el token jwt
    const cookieStore = await cookies();
    const jwt = cookieStore.get("jwt")?.value;

    if (!jwt) {
      return NextResponse.redirect(new URL("/signin", request.url));
    }

    // 2. si el usuario existe en la base de datos
    const response = await fetch(`${STRAPI_BASE_URL}/api/users/me`, {
      headers: {
        Authorization: `Bearer ${jwt}`,
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      return NextResponse.redirect(new URL("/signin", request.url));
    }

    const userResponse = await response.json();

    if (!userResponse) {
      return NextResponse.redirect(new URL("/signin", request.url));
    }

    // Si todo está bien, permitir el acceso a la ruta protegida
    return NextResponse.next();
  } catch (error) {
    console.log("Error verifying user authentication:", error);
    return NextResponse.redirect(new URL("/signin", request.url));
  }
}

export const config = {
  matcher: [
    "/((?=api|_next/static|_next/image|favicon.ico).*)",
    "/dashboard",
    "/dashboard/:path*"
  ]
};
