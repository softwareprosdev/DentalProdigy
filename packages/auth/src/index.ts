import {
  createClientComponentClient,
  createServerComponentClient,
  createMiddlewareClient,
} from "@supabase/auth-helpers-nextjs";
import { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";

// This is the client-side client
export const createSupabaseBrowserClient = () =>
  createClientComponentClient({
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!,
  });

// This is the server-side client for server components
export const createSupabaseServerComponentClient = (cookiesFn: () => ReadonlyRequestCookies) => {
  return createServerComponentClient(
    { cookies: () => cookiesFn() },
    {
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
      supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!,
    },
  );
};

// This is for middleware
export const createSupabaseMiddlewareClient = (req: any, res: any) => {
  return createMiddlewareClient(
    { req, res },
    {
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
      supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!,
    },
  );
};
