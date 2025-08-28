
"use client"

import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"
import { useToast } from "@/components/ui/use-toast"
import { ToasterClient } from "./toaster-client"

export function Toaster() {
  return (
    <ToasterClient />
  )
}
