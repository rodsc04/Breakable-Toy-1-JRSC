package com.bt1rs.bt_backend.dto;

import com.bt1rs.bt_backend.model.Product;
import java.util.List;

public class PaginatedProductResponse {
    private List<Product> products;
    private int total;
    private int page;
    private int pageSize;

    public PaginatedProductResponse(List<Product> products, int total, int page, int pageSize) {
        this.products = products;
        this.total = total;
        this.page = page;
        this.pageSize = pageSize;
    }

    public List<Product> getProducts() { return products; }
    public int getTotal() { return total; }
    public int getPage() { return page; }
    public int getPageSize() { return pageSize; }
}
