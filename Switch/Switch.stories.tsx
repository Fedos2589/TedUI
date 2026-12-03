import type { Meta, StoryObj } from '@storybook/react'
import { fn } from 'storybook/test'
import { useState } from 'react'
import { Switch } from './index'

const meta = {
  title: 'UI-KIT/Switch',
  component: Switch,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: {
    label: 'Email reminders',
    checked: false,
    onCheckedChange: fn(),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    labelPlacement: { control: 'inline-radio', options: ['start', 'end'] },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 360 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Off: Story = {}

export const On: Story = { args: { checked: true } }

export const AllSizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {(['small', 'medium', 'large'] as const).map((size) => (
        <div
          key={size}
          style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
        >
          <Switch {...args} size={size} label={size} checked={false} />
          <Switch {...args} size={size} label={`${size}, on`} checked />
          <Switch {...args} size={size} label={`${size}, pending`} pending />
        </div>
      ))}
    </div>
  ),
}

export const LabelAtEnd: Story = { args: { labelPlacement: 'end' } }

export const WithHint: Story = {
  args: { hint: 'We send one a day before the visit' },
}

export const Disabled: Story = { args: { disabled: true } }

export const DisabledOn: Story = { args: { disabled: true, checked: true } }

export const Pending: Story = { args: { pending: true } }

export const LongLabel: Story = {
  args: {
    label:
      'Send me a reminder by email and by text message before every visit I have booked, including the ones I book for friends',
  },
}

// The parent owns «on»: it flips after a fake request, the switch is busy meanwhile.
export const Controlled: Story = {
  render: (args) => {
    const [checked, setChecked] = useState(false)
    const [pending, setPending] = useState(false)

    return (
      <Switch
        {...args}
        checked={checked}
        pending={pending}
        onCheckedChange={(next) => {
          setPending(true)
          setTimeout(() => {
            setChecked(next)
            setPending(false)
          }, 1000)
        }}
      />
    )
  },
}
