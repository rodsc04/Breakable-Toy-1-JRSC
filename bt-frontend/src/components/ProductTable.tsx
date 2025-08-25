import React from "react";
import {
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Tooltip,
    Switch,
    Box,
    Typography
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import InventoryIcon from "@mui/icons-material/Inventory";
import { Product } from "../types/Product";
import { getStockColor, getExpirationColor } from "../utils/colorUtils";

interface ProductTableProps {
    products: Product[];
    onEdit: (prod: Product) => void;
    onDelete: (id: number) => void;
    onStockToggle: (prod: Product, checked: boolean) => void;
    sortBy: string;
    sortOrder: "asc" | "desc";
    onSort: (column: string) => void;
}

const headCells = [
    { id: "name", label: "Name" },
    { id: "category", label: "Category" },
    { id: "price", label: "Price" },
    { id: "quantity", label: "Quantity" },
    { id: "expirationDate", label: "Expiration" },
    { id: "availability", label: "In Stock" },
    { id: "actions", label: "Actions", disableSort: true }
];

const ProductTable: React.FC<ProductTableProps> = ({
                                                       products,
                                                       onEdit,
                                                       onDelete,
                                                       onStockToggle,
                                                       sortBy,
                                                       sortOrder,
                                                       onSort,
                                                       // loading
                                                   }) => (
    <TableContainer
        component={Paper}
        elevation={3}
        sx={{
            borderRadius: 3,
            background: "rgba(248,250,255,0.95)",
            boxShadow: "0 4px 24px 0 rgba(60,60,60,0.07)",
            mb: 2,
        }}
    >
        <Table>
            <TableHead>
                <TableRow
                    sx={{
                        background: "linear-gradient(90deg, #6366f1 40%, #38bdf8 100%)",
                    }}
                >
                    {headCells.map(cell => (
                        <TableCell
                            key={cell.id}
                            onClick={() => !cell.disableSort && onSort(cell.id)}
                            sx={{
                                color: "#fff",
                                fontWeight: 700,
                                cursor: cell.disableSort ? "default" : "pointer",
                                letterSpacing: 0.5,
                                transition: "background 0.2s",
                                userSelect: "none",
                                "&:hover": !cell.disableSort ? {
                                    background: "rgba(255,255,255,0.07)"
                                } : {},
                            }}
                            align={cell.id === "actions" ? "center" : "left"}
                        >
                            {cell.label}
                            {!cell.disableSort && sortBy === cell.id && (
                                <Box component="span" sx={{ ml: 1, fontSize: 16 }}>
                                    {sortOrder === "asc" ? "▲" : "▼"}
                                </Box>
                            )}
                        </TableCell>
                    ))}
                </TableRow>
            </TableHead>
            <TableBody>
                {products.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={headCells.length} align="center" sx={{ py: 4, color: "#888" }}>
                            <Box display="flex" flexDirection="column" alignItems="center">
                                <InventoryIcon sx={{ fontSize: 40, color: "#c7d2fe" }} />
                                <Typography variant="subtitle1" mt={1}>
                                    No products found.
                                </Typography>
                            </Box>
                        </TableCell>
                    </TableRow>
                ) : (
                    products.map((p, idx) => {
                        const outOfStock = p.quantity === 0;
                        return (
                            <TableRow
                                key={p.id}
                                hover
                                sx={{
                                    backgroundColor: outOfStock
                                        ? "#fee2e2"
                                        : getStockColor(p.quantity) ||
                                        (idx % 2 === 0 ? "#f7fafc" : "#e0e7ff"),
                                    transition: "background 0.2s",
                                    ...(outOfStock && {
                                        textDecoration: "line-through",
                                        color: "#b91c1c",
                                        opacity: 0.7,
                                    }),
                                    "&:hover": {
                                        backgroundColor: outOfStock
                                            ? "#fecaca"
                                            : "#c7d2fe",
                                    },
                                }}
                            >
                                <TableCell sx={{
                                    fontWeight: 600,
                                    ...(outOfStock && {
                                        textDecoration: "line-through",
                                        color: "#b91c1c"
                                    })
                                }}>
                                    {p.name}
                                </TableCell>
                                <TableCell>{p.category}</TableCell>
                                <TableCell>${p.price.toFixed(2)}</TableCell>
                                <TableCell
                                    sx={{
                                        backgroundColor: getStockColor(p.quantity),
                                        ...(outOfStock && {
                                            textDecoration: "line-through",
                                            color: "#b91c1c"
                                        })
                                    }}
                                >
                                    {p.quantity}
                                </TableCell>
                                <TableCell
                                    sx={{
                                        backgroundColor: getExpirationColor(
                                            p.expirationDate ? String(p.expirationDate) : null
                                        )
                                    }}
                                >
                                    {p.expirationDate
                                        ? new Date(p.expirationDate).toLocaleDateString()
                                        : <span style={{ color: '#bbb' }}>N/A</span>}
                                </TableCell>
                                <TableCell>
                                    <Switch
                                        color="primary"
                                        checked={outOfStock}
                                        onChange={(_, checked) => onStockToggle(p, checked)}
                                        inputProps={{ "aria-label": "Stock Toggle" }}
                                    />
                                </TableCell>
                                <TableCell align="center">
                                    <Tooltip title="Edit">
                                        <IconButton
                                            color="primary"
                                            size="small"
                                            onClick={() => onEdit(p)}
                                            sx={{
                                                mx: 0.5,
                                                borderRadius: 2,
                                                transition: "background 0.2s",
                                                "&:hover": { background: "#e0e7ff" }
                                            }}
                                        >
                                            <EditIcon />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Delete">
                                        <IconButton
                                            color="error"
                                            size="small"
                                            onClick={() => onDelete(p.id)}
                                            sx={{
                                                mx: 0.5,
                                                borderRadius: 2,
                                                transition: "background 0.2s",
                                                "&:hover": { background: "#fee2e2" }
                                            }}
                                        >
                                            <DeleteIcon />
                                        </IconButton>
                                    </Tooltip>
                                </TableCell>
                            </TableRow>
                        );
                    })
                )}
            </TableBody>
        </Table>
    </TableContainer>
);

export default ProductTable;