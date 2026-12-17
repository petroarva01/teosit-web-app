"use client"

import * as React from "react"
import { MotionConfig, motion, type Variants } from "motion/react"

const ease = [0.2, 0.7, 0.2, 1] as const

/** Disables transform animations app-wide when the OS asks for reduced motion. */
function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

const revealVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease, staggerChildren: 0.06 },
  },
}

/** Fades a section in once it scrolls into view; RevealItem children stagger by 60ms. */
function Reveal({
  className,
  children,
  ...props
}: React.ComponentProps<typeof motion.section>) {
  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={revealVariants}
      className={className}
      {...props}
    >
      {children}
    </motion.section>
  )
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
}

function RevealItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof motion.div>) {
  return (
    <motion.div variants={itemVariants} className={className} {...props}>
      {children}
    </motion.div>
  )
}

export { MotionProvider, Reveal, RevealItem }
