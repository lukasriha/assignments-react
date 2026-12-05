import { PlusIcon } from "@radix-ui/react-icons";
import React, { useState } from "react";
import styles from "./Header.module.css";
import { Button } from "./Button";
import { Form } from "./form";

type HeaderProps = {
    children: React.ReactNode;
    onItemAdd: (label: string) => void;
};

export const Header = (props: HeaderProps) => {
    const { children, onItemAdd } = props;
    // Local view state only: whether the "add" button or the form is shown. Persisting is up to `onItemAdd`.
    const [isAdding, setIsAdding] = useState(false);

    return (
        <header className={styles.header}>
            <h1>{children}</h1>
            {isAdding ? (
                <Form
                    initialValue=""
                    onSubmit={(value) => {
                        const label = value.trim();
                        // Ignore blank submissions and keep the form open.
                        if (!label) return;
                        onItemAdd(label);
                        setIsAdding(false);
                    }}
                    onCancel={() => setIsAdding(false)}
                />
            ) : (
                <Button onClick={() => setIsAdding(true)}>
                    <PlusIcon />
                </Button>
            )}
        </header>
    );
};
