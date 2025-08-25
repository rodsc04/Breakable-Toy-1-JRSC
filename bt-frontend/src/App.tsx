import React, { useEffect, useState } from "react";
import {
    Container,
    Button,
    Typography,
    Paper,
    Box,
    Stack
} from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ProductTable from "./components/ProductTable";
import ProductModal from "./components/ProductModal";
import SearchBar from "./components/SearchBar";
import MetricsPanel from "./components/MetricsPanel";
import PaginationControl from "./components/PaginationControl";
import * as api from "./api/products";
import { Product } from "./types/Product";

const PAGE_SIZE = 10;

const Main = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [total, setTotal] = useState(0);
    const [open, setOpen] = useState(false);
    const [editProduct, setEditProduct] = useState<Product | undefined>(undefined);
    const [filter, setFilter] = useState({ name: "", category: "", availability: "all" });
    const [page, setPage] = useState(1);
    const [sortBy, setSortBy] = useState<"name" | "category" | "price" | "quantity" | "expirationDate" | "">("");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await api.fetchProducts({
                    page,
                    size: PAGE_SIZE,
                    name: filter.name,
                    category: filter.category,
                    availability: filter.availability,
                    sortBy,
                    sortOrder,
                });
                setProducts(res.products ?? []);
                setTotal(res.total ?? 0);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [page, filter, sortBy, sortOrder]);

    // If you want all categories for the filter dropdown, consider fetching separately from backend
    const categories = Array.from(new Set(products.map(p => p.category))).filter(Boolean);
    const pageCount = Math.ceil(total / PAGE_SIZE);

    const refreshPage = async () => {
        setLoading(true);
        const res = await api.fetchProducts({
            page,
            size: PAGE_SIZE,
            name: filter.name,
            category: filter.category,
            availability: filter.availability,
            sortBy,
            sortOrder,
        });
        setProducts(res.products ?? []);
        setTotal(res.total ?? 0);
        setLoading(false);
    };

    const handleSave = async (prod: Omit<Product, "id">) => {
        if (editProduct) await api.updateProduct(editProduct.id, prod);
        else await api.createProduct(prod);
        setEditProduct(undefined);
        await refreshPage();
    };

    const handleEdit = (prod: Product) => {
        setEditProduct(prod);
        setOpen(true);
    };

    const handleDelete = async (id: number) => {
        await api.deleteProduct(id);
        await refreshPage();
    };

    const handleStockToggle = async (prod: Product, checked: boolean) => {
        if (checked) await api.markOutOfStock(prod.id);
        else await api.markInStock(prod.id);
        await refreshPage();
    };

    // Fix: allow any string to match ProductTableProps
    const handleSort = (column: string) => {
        if (sortBy === column) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortBy(column as typeof sortBy);
            setSortOrder("asc");
        }
        setPage(1);
    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                background: "linear-gradient(135deg, #e0e7ff 0%, #fef6e4 100%)",
                py: 4,
            }}
        >
            <Container maxWidth="md">
                <Paper
                    elevation={4}
                    sx={{
                        borderRadius: 4,
                        px: { xs: 2, sm: 4 },
                        py: { xs: 3, sm: 5 },
                        boxShadow: "0 6px 32px 0 rgba(60,60,60,0.10)",
                        background: "rgba(255,255,255,0.95)",
                        backdropFilter: "blur(2px)",
                    }}
                >
                    <Stack alignItems="center" spacing={2} mb={2}>
                        <Inventory2OutlinedIcon fontSize="large" color="primary" />
                        <Typography
                            variant="h4"
                            align="center"
                            fontWeight={700}
                            color="primary"
                        >
                            Product Inventory
                        </Typography>
                    </Stack>
                    <SearchBar
                        onSearch={params => { setFilter(params); setPage(1); }}
                        categories={categories}
                    />
                    <Box display="flex" justifyContent="flex-end" mt={2} mb={2}>
                        <Button
                            variant="contained"
                            color="secondary"
                            startIcon={<AddCircleOutlineIcon />}
                            onClick={() => { setEditProduct(undefined); setOpen(true); }}
                            sx={{
                                px: 3,
                                borderRadius: 2,
                                boxShadow: 2,
                                transition: "background 0.2s",
                                "&:hover": {
                                    background: "linear-gradient(90deg,#fbbf24,#f59e42)",
                                    color: "#fff",
                                },
                            }}
                        >
                            New Product
                        </Button>
                    </Box>
                    <ProductTable
                        products={products ?? []}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        onStockToggle={handleStockToggle}
                        sortBy={sortBy}
                        sortOrder={sortOrder}
                        onSort={handleSort}
                        // loading={loading}
                    />
                    <PaginationControl
                        page={page}
                        pageCount={pageCount}
                        onChange={(_, value) => setPage(value)}
                    />
                    <Box mt={4}>
                        <MetricsPanel products={products ?? []} />
                    </Box>
                </Paper>
                <ProductModal
                    open={open}
                    onClose={() => setOpen(false)}
                    onSave={handleSave}
                    categories={categories}
                    initial={editProduct}
                />
            </Container>
        </Box>
    );
};

export default Main;