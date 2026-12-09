"use client";
import { useState } from "react";

export type FieldErrors = Record<string, string>;

/** JSON form gönderimi: yükleniyor / hata / başarı durumlarını yönetir. */
export function useSubmit<T = unknown>(url: string) {
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState<string>("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [data, setData] = useState<T | null>(null);

  async function submit(body: unknown | FormData): Promise<T | null> {
    setState("loading");
    setErrors({});
    setMessage("");
    try {
      const isForm = body instanceof FormData;
      const res = await fetch(url, {
        method: "POST",
        headers: isForm ? undefined : { "Content-Type": "application/json" },
        body: isForm ? body : JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(json.fieldErrors ?? {});
        setMessage(json.error ?? "Bir sorun oluştu. Lütfen tekrar deneyin.");
        setState("error");
        return null;
      }
      setData(json as T);
      setMessage(json.message ?? "");
      setState("success");
      return json as T;
    } catch {
      setMessage("Bağlantı kurulamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.");
      setState("error");
      return null;
    }
  }

  return { state, message, errors, data, submit, loading: state === "loading", reset: () => setState("idle") };
}
