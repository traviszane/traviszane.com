import { createFileRoute } from "@tanstack/react-router";
import { PeluchePlayground } from "@/components/PeluchePlayground";
import { pelucheHead } from "@/lib/peluche-head";

export const Route = createFileRoute("/peluche")({
  head: pelucheHead,
  component: PeluchePlayground,
});
