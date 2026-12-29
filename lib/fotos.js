import "server-only";
import { ambiente } from "./supabase/ambiente";

export const BUCKET = "produtos";

export const urlDaFoto = (caminho) =>
  `${ambiente.url.replace(/\/+$/, "")}/storage/v1/object/public/${BUCKET}/${caminho}`;
