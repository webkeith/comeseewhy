import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { resolveHref } from "@/lib/links";

type Props = Omit<ComponentPropsWithoutRef<"a">, "href"> & { href: string };

export function SmartLink({ href, children, ...rest }: Props) {
  const resolved = resolveHref(href);
  if (resolved.startsWith("/")) {
    return (
      <Link href={resolved} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={resolved} {...rest}>
      {children}
    </a>
  );
}
