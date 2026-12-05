import { Container } from "./components/Container";
import { Layout } from "./components/Layout";
import { List } from "./components/List";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import "./global.css";
import { ListItem } from "./components/ListItem";
import { Loading } from "./components/Loading";
import { Error } from "./components/Error";
import { useListItems } from "./hooks";

export const App = () => {
    const { error, isLoading, items, addItem, editItemLabel, toggleItemDone, deleteItem } = useListItems();
    const completedItemsCount = items.filter((item) => item.isDone).length;
    const todoItemsCount = items.filter((item) => !item.isDone).length;

    return (
        <Container>
            <Layout>
                <Header onItemAdd={addItem}>To Do app</Header>
                <List>
                    {items?.map((item) => (
                        <ListItem
                            key={item.id}
                            isDone={item.isDone}
                            label={item.label}
                            onItemDelete={() => deleteItem(item.id)}
                            onItemDoneToggle={(isDone) => toggleItemDone(item, isDone)}
                            onItemLabelEdit={(label) => editItemLabel(item, label)}
                        />
                    ))}
                </List>
                {isLoading && <Loading />}
                {error && <Error label={error} />}
                <Footer doneItems={completedItemsCount} todoItems={todoItemsCount} />
            </Layout>
        </Container>
    );
};
