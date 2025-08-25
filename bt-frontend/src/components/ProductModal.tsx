import React, { useState, useEffect } from "react";
import { Modal, Box, TextField, Button, Autocomplete, FormControlLabel, Checkbox } from "@mui/material";
import { Product } from "../types/Product";

type Props = {
    open: boolean;
    onClose: () => void;
    onSave: (prod: Omit<Product, "id">) => void;
    categories: string[];
    initial?: Partial<Product>;
};

const style = {
    position: 'absolute' as const,
    top: '50%', left: '50%',
    transform: 'translate(-50%, -50%)',
    bgcolor: 'background.paper',
    borderRadius: 2,
    boxShadow: 24,
    p: 4,
    minWidth: 400,
};

const ProductModal: React.FC<Props> = ({ open, onClose, onSave, categories, initial }) => {
    const [name, setName] = useState(initial?.name || "");
    const [category, setCategory] = useState(initial?.category || "");
    const [quantity, setQuantity] = useState(initial?.quantity ?? 10);
    const [price, setPrice] = useState(initial?.price ?? 1);
    const [expirationDate, setExpirationDate] = useState(initial?.expirationDate || "");
    const [noExpiration, setNoExpiration] = useState(!initial?.expirationDate);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    useEffect(() => {
        setName(initial?.name || "");
        setCategory(initial?.category || "");
        setQuantity(initial?.quantity ?? 10);
        setPrice(initial?.price ?? 1);
        setExpirationDate(initial?.expirationDate || "");
        setNoExpiration(!initial?.expirationDate);
        setErrors({});
    }, [initial, open]);

    const validate = () => {
        const newErrors: { [key: string]: string } = {};
        if (!name.trim()) newErrors.name = "Product name is required";
        if (!category.trim()) newErrors.category = "Category is required";
        if (price <= 0) newErrors.price = "Price must be greater than 0";
        if (quantity < 0) newErrors.quantity = "Stock cannot be negative";
        if (!noExpiration && !expirationDate) newErrors.expirationDate = "Expiration date required or select 'No Expiration'";
        // Optional: date in the past
        if (!noExpiration && expirationDate) {
            const today = new Date();
            const exp = new Date(expirationDate);
            if (exp < new Date(today.toISOString().slice(0, 10))) {
                newErrors.expirationDate = "Expiration cannot be in the past";
            }
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = () => {
        if (!validate()) return;
        onSave({
            name: name.trim(),
            category: category.trim(),
            price,
            quantity,
            expirationDate: noExpiration ? null : expirationDate
        });
        onClose();
    };

    return (
        <Modal open={open} onClose={onClose}>
            <Box sx={style} display="flex" flexDirection="column" gap={2}>
                <TextField
                    label="Name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    error={!!errors.name}
                    helperText={errors.name}
                />
                <Autocomplete
                    freeSolo
                    options={categories}
                    value={category}
                    onInputChange={(event, newInputValue) => setCategory(newInputValue)}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            label="Category"
                            required
                            error={!!errors.category}
                            helperText={errors.category}
                        />
                    )}
                />
                <TextField
                    label="Stock"
                    type="number"
                    value={quantity}
                    onChange={e => setQuantity(Number(e.target.value))}
                    required
                    error={!!errors.quantity}
                    helperText={errors.quantity}
                />
                <TextField
                    label="Unit Price"
                    type="number"
                    value={price}
                    onChange={e => setPrice(Number(e.target.value))}
                    required
                    error={!!errors.price}
                    helperText={errors.price}
                />
                <FormControlLabel
                    control={
                        <Checkbox
                            checked={noExpiration}
                            onChange={e => setNoExpiration(e.target.checked)}
                        />
                    }
                    label="No Expiration Date"
                />
                <TextField
                    label="Expiration Date"
                    type="date"
                    value={noExpiration ? "" : (expirationDate ?? "")}
                    onChange={e => setExpirationDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    disabled={noExpiration}
                    error={!!errors.expirationDate}
                    helperText={errors.expirationDate}
                />
                <Box display="flex" gap={2} mt={1}>
                    <Button variant="contained" color="primary" onClick={handleSave}>Save</Button>
                    <Button variant="outlined" onClick={onClose}>Cancel</Button>
                </Box>
            </Box>
        </Modal>
    );
};

export default ProductModal;