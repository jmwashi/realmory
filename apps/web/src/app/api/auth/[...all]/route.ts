import { toNextJsHandler } from "better-auth/next-js";

import { getAuth } from "@/lib/auth";

const handler = async (request: Request) => getAuth().handler(request);

export const dynamic = "force-dynamic";

export const { DELETE, GET, PATCH, POST, PUT } = toNextJsHandler(handler);
