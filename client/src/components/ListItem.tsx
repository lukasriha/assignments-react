import { Pencil1Icon, TrashIcon } from "@radix-ui/react-icons";
import React, { useState } from "react";
import styles from "./ListItem.module.css";

import { Checkbox } from "./Checkbox";
import { Button } from "./Button";
import { Form } from "./form";

export type LiteeItemProp = {
    label: string;
    isDone: boolean;
    onItemLabelEdit: (label: string) => void;
    onItemDoneToggle: (isDone: boolean) => void;
    onItemDelete: () => void;
};

export const ListItem = (props: LiteeItemProp) => {
    const { label, isDone, onItemLabelEdit, onItemDoneToggle, onItemDelete } = props;
    // Local view state only: whether the label or the edit form is shown. Persisting is up to `onItemLabelEdit`.
    const [isEditing, setIsEditing] = useState(false);

    return (
        <div className={styles.item}>
            <Checkbox checked={isDone} onCheckedChange={onItemDoneToggle} />
            {isEditing ? (
                <div className={styles.editForm}>
                    <Form
                        initialValue={label}
                        onSubmit={(value) => {
                            const newLabel = value.trim();
                            // Ignore blank submissions and keep the form open.
                            if (!newLabel) return;
                            if (newLabel !== label) {
                                onItemLabelEdit(newLabel);
                            }
                            setIsEditing(false);
                        }}
                        onCancel={() => setIsEditing(false)}
                    />
                </div>
            ) : (
                <>
                    <label className={styles.label}>{label}</label>
                    <div className={styles.controls}>
                        <Button variant="danger" onClick={() => onItemDelete()}>
                            <TrashIcon />
                        </Button>
                        <Button variant="secondary" onClick={() => setIsEditing(true)}>
                            <Pencil1Icon />
                        </Button>
                    </div>
                </>
            )}
        </div>
    );
};
