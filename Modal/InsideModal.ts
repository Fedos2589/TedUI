import { createContext } from 'react'

// True under a `Modal`. A component that would open a sheet of its own on a phone
// (the Combobox) reads it: a sheet over a dialog is a dialog over a dialog.
export const InsideModal = createContext(false)
