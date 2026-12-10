"use client"

import { createActorContext } from "@xstate/react"

import { converterMachine } from "@/lib/convert/machine"

// One actor for upload → conversion → result. Leaves read their slice via
// ConverterContext.useSelector; useActorRef() never re-renders on its own.
export const ConverterContext = createActorContext(converterMachine)
