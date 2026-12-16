"use client";

import { useActionState, useState } from "react";
import { login } from "@/app/admin/actions";
import { inputClass, labelClass, primaryButton } from "./ui";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, "");
  /* Controlled, so a wrong password does not clear the address too. */
  const [email, setEmail] = useState("");
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className={labelClass}>Adresse e-mail</span>
        <input name="email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required className={inputClass} />
      </label>
      <label className="block">
        <span className={labelClass}>Mot de passe</span>
        <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </label>
      {error && <p role="alert" className="text-[14px] font-medium text-[#b42318]">{error}</p>}
      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
