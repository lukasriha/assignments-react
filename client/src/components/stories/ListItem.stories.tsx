import type { Meta, StoryObj } from "@storybook/react-vite";

import { ListItem } from "../ListItem";

const meta = {
    title: "List Item",
    component: ListItem,
    argTypes: {
        onItemDelete: { action: "removed" },
        onItemLabelEdit: { action: "edited" },
        onItemDoneToggle: { action: "done toggled" },
    },
} satisfies Meta<typeof ListItem>;
export default meta;
type Story = StoryObj<typeof ListItem>;
export const ToDo: Story = {
    args: {
        label: "Lorem ipsum dolor",
        isDone: false,
    },
};
export const Done: Story = {
    args: {
        ...ToDo.args,
        isDone: true,
    },
};

/*
 * SB3: the action buttons are only visible while the row is hovered (UI3, `.item:hover .controls`).
 * A real :hover can't be triggered from a story, so `storybook-addon-pseudo-states` rewrites that rule to also
 * match a `pseudo-hover` class and puts it on the selected elements. Only the row itself is "hovered" (not the
 * buttons or checkbox inside it), which is exactly what a mouse resting on the label looks like.
 */
const HOVERED_ROW = "[data-hovered] > div";

export const Hovered: Story = {
    args: ToDo.args,
    decorators: [
        (Story) => (
            <div data-hovered>
                <Story />
            </div>
        ),
    ],
    parameters: { pseudo: { hover: [HOVERED_ROW] } },
};

/** The same item with and without hover, side by side. The top row also reacts to a real mouse hover. */
export const HoverComparison: Story = {
    args: ToDo.args,
    render: (args) => (
        <div style={{ display: "grid", gap: 16 }}>
            <div>
                <small>Not hovered (hover it to see the actions fade in)</small>
                <ListItem {...args} />
            </div>
            <div>
                <small>Hovered</small>
                <div data-hovered>
                    <ListItem {...args} />
                </div>
            </div>
        </div>
    ),
    parameters: { pseudo: { hover: [HOVERED_ROW] } },
};
