import Image from "next/image"

/** The wordmark in the current theme's version. */
function Logo({ eager }: { eager?: boolean }) {
  const shared = {
    width: 856,
    height: 191,
    loading: eager ? ("eager" as const) : undefined,
    unoptimized: true,
  }
  return (
    <>
      <Image
        {...shared}
        alt="TEOS IT"
        src="/images/logo-dark.svg"
        className="h-[30px] w-auto light:hidden"
      />
      <Image
        {...shared}
        alt="TEOS IT"
        src="/images/logo-light.svg"
        className="hidden h-[30px] w-auto light:block"
      />
    </>
  )
}

export { Logo }
