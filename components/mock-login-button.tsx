"use client";

import { signIn } from "next-auth/react";

export function MockLoginButton() {
  return (
    <button className="button-secondary mt-3 w-full" type="button" onClick={() => signIn("credentials", { name: "ROOC jogador de desenvolvimento", callbackUrl: "/builds/create" })}>
      Entrar como jogador de desenvolvimento
    </button>
  );
}
