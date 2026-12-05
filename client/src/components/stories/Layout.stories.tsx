import type { Meta, StoryObj } from "@storybook/react-vite";
import { action } from "storybook/actions";

import { Container } from "../Container";
import { Error as ErrorMessage } from "../Error";
import { Footer } from "../Footer";
import { Header } from "../Header";
import { Layout } from "../Layout";
import { List } from "../List";
import { ListItem } from "../ListItem";
import { Loading } from "../Loading";

type DemoItem = { id: number; label: string; isDone: boolean };

const itemHandlers = {
    onItemLabelEdit: action("Edit requested"),
    onItemDoneToggle: action("Done state change requested"),
    onItemDelete: action("Removal requested"),
};

const renderItems = (items: DemoItem[]) => (
    <List>
        {items.map((item) => (
            <ListItem key={item.id} {...itemHandlers} label={item.label} isDone={item.isDone} />
        ))}
    </List>
);

const countFooter = (items: DemoItem[]) => (
    <Footer todoItems={items.filter((i) => !i.isDone).length} doneItems={items.filter((i) => i.isDone).length} />
);

const header = <Header onItemAdd={action("Add requested")}>To Do app</Header>;

const fewItems: DemoItem[] = [
    { id: 1, label: "Lorem ipsum dolor", isDone: false },
    { id: 2, label: "Nullam Adipiscing Ridiculus Fusce", isDone: false },
    { id: 3, label: "Mattis Tristique Parturient", isDone: true },
];

const manyItems: DemoItem[] = Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    label: `Todo item number ${i + 1}`,
    isDone: i % 4 === 0,
}));

/**
 * `Layout` is the app's main card. It stacks its children vertically and pushes the last
 * child (the `Footer`) to the bottom, even when there is little content (B2).
 * Stories render it inside `Container`, the same way as the app does.
 */
const meta = {
    title: "Layout",
    component: Layout,
    parameters: { layout: "fullscreen" },
    decorators: [
        (Story) => (
            <Container>
                <Story />
            </Container>
        ),
    ],
} satisfies Meta<typeof Layout>;
export default meta;

type Story = StoryObj<typeof meta>;

/** No content between header and footer: the footer stays pinned to the bottom. */
export const Empty: Story = {
    args: {
        children: (
            <>
                {header}
                <Footer />
            </>
        ),
    },
};

export const WithItems: Story = {
    args: {
        children: (
            <>
                {header}
                {renderItems(fewItems)}
                {countFooter(fewItems)}
            </>
        ),
    },
};

/** Content taller than the layout's min-height: the layout grows and the footer follows the content. */
export const ManyItems: Story = {
    args: {
        children: (
            <>
                {header}
                {renderItems(manyItems)}
                {countFooter(manyItems)}
            </>
        ),
    },
};

export const LoadingState: Story = {
    name: "Loading",
    args: {
        children: (
            <>
                {header}
                <Loading />
                <Footer />
            </>
        ),
    },
};

export const ErrorState: Story = {
    name: "Error",
    args: {
        children: (
            <>
                {header}
                <ErrorMessage label="An error occurred while loading items." />
                <Footer />
            </>
        ),
    },
};
