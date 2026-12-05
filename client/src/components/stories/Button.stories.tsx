import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckIcon, Cross1Icon, Pencil1Icon, PlusIcon, TrashIcon } from "@radix-ui/react-icons";

import { Button } from "../Button";

const icons = {
    plus: <PlusIcon />,
    check: <CheckIcon />,
    pencil: <Pencil1Icon />,
    cross: <Cross1Icon />,
    trash: <TrashIcon />,
};

const meta = {
    title: "Button",
    component: Button,
    argTypes: {
        variant: {
            control: "inline-radio",
            options: ["primary", "secondary", "danger"],
        },
        // Pick the icon from a list instead of editing raw JSX in the controls panel.
        children: {
            control: "select",
            options: Object.keys(icons),
            mapping: icons,
        },
        onClick: { action: "clicked" },
    },
} satisfies Meta<typeof Button>;
export default meta;

type Story = StoryObj<typeof meta>;

/** Main or confirming action, e.g. adding an item or submitting a form. */
export const Primary: Story = {
    args: {
        variant: "primary",
        children: "plus",
    },
};

/** Neutral action, e.g. editing a label or cancelling a form. */
export const Secondary: Story = {
    args: {
        variant: "secondary",
        children: "pencil",
    },
};

/** Destructive action, e.g. deleting an item. */
export const Danger: Story = {
    args: {
        variant: "danger",
        children: "trash",
    },
};

/** Every variant with the icons it is used with in the app. */
export const AllVariants: Story = {
    args: { children: "plus" },
    argTypes: {
        variant: { table: { disable: true } },
        children: { table: { disable: true } },
    },
    render: (args) => (
        <div style={{ display: "inline-grid", gridTemplateColumns: "auto auto auto", gap: 12, alignItems: "center" }}>
            <span>primary</span>
            <Button {...args} variant="primary">
                <PlusIcon />
            </Button>
            <Button {...args} variant="primary">
                <CheckIcon />
            </Button>

            <span>secondary</span>
            <Button {...args} variant="secondary">
                <Pencil1Icon />
            </Button>
            <Button {...args} variant="secondary">
                <Cross1Icon />
            </Button>

            <span>danger</span>
            <Button {...args} variant="danger">
                <TrashIcon />
            </Button>
        </div>
    ),
};
