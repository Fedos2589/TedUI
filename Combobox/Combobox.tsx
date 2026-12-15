'use client'

import { Combobox as BaseCombobox } from '@base-ui/react/combobox'
import { useContext, useState } from 'react'
import { useTranslation } from 'react-i18next'
import useBreakpoints from '../hooks/useBreakpoints'
import { InsideModal } from '../Modal/InsideModal'
import { ComboboxDesktop } from './ComboboxDesktop'
import { ComboboxMobile } from './ComboboxMobile'
import type { ComboboxProps } from './Combobox.types'

export function Combobox<Value = string>(props: ComboboxProps<Value>) {
  const { t } = useTranslation('ui-kit')
  const { isMobile: viewportIsMobile } = useBreakpoints()
  // Under a Modal the list opens beside the field, never as a sheet over the dialog.
  const insideModal = useContext(InsideModal)
  const isMobile = props.forceMobile ?? (viewportIsMobile && !insideModal)
  const [open, setOpen] = useState(false)
  const [resetKey, setResetKey] = useState(0)
  // The sheet's search needs a reset on open, so on a phone without an
  // `inputValue` prop the root's input is ours. On desktop it stays Base UI's:
  // a controlled input would not show the chosen option's label.
  const [ownInput, setOwnInput] = useState('')
  const inputValue = props.inputValue ?? (isMobile ? ownInput : undefined)
  const onInputValueChange = (next: string) => {
    setOwnInput(next)
    props.onInputValueChange?.(next)
  }
  // The sheet's search opens empty: the chosen option is marked in the list, not typed in
  const setSheetOpen = (next: boolean) => {
    if (next && isMobile) onInputValueChange('')
    setOpen(next)
  }

  // The mobile modal has always been controlled; `openOnFocus` needs control on
  // desktop too. Everyone else stays uncontrolled, so their behaviour is
  // untouched by this prop existing.
  const isOpenControlled = isMobile || !!props.openOnFocus

  // A suggestions-style combobox has nothing to say when the list is empty, so
  // don't open an empty popup — base-ui would render the "no options" message
  // over the field. Selects that do want that message stay uncontrolled and are
  // unaffected. The mobile modal keeps opening: it is where the list is shown.
  const resolvedOpen =
    isMobile || props.trigger ? open : open && props.options.length > 0

  const wrappedOnClear = props.onClear
    ? () => {
        setResetKey((k) => k + 1)
        props.onClear!()
      }
    : undefined

  const childProps: ComboboxProps<Value> = {
    ...props,
    onClear: wrappedOnClear,
    // `null` is a deliberate "show nothing", so only `undefined` gets the default
    emptyValue:
      props.emptyValue === undefined
        ? t('common.text.noOptions')
        : props.emptyValue,
    emptyInputValue:
      props.emptyInputValue ?? t('common.text.startTypingToSeeSuggestions'),
    searchPlaceholder:
      props.searchPlaceholder ?? String(t('common.placeholder.search')),
  }

  return (
    <BaseCombobox.Root<Value>
      // A new root per mode: the phone controls the input, the desktop leaves it to
      // Base UI, and a root switched between the two keeps an empty field.
      key={`${resetKey}-${isMobile}`}
      items={props.options}
      value={props.value}
      inputValue={inputValue}
      onValueChange={props.onValueChange}
      onInputValueChange={onInputValueChange}
      itemToStringLabel={props.itemToStringLabel}
      isItemEqualToValue={props.isItemEqualToValue}
      filter={props.filter}
      disabled={props.disabled}
      open={isOpenControlled ? resolvedOpen : undefined}
      onOpenChange={isOpenControlled ? setSheetOpen : undefined}
    >
      {isMobile ? (
        <ComboboxMobile
          {...childProps}
          inputValue={inputValue}
          open={open}
          setOpen={setSheetOpen}
        />
      ) : (
        <ComboboxDesktop {...childProps} setOpen={setOpen} />
      )}
    </BaseCombobox.Root>
  )
}
