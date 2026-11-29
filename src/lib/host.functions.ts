import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

export const getHost = createServerFn({ method: "GET" }).handler(async () => getRequestHeader("host") ?? "");
