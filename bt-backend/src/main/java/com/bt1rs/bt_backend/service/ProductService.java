package com.bt1rs.bt_backend.service;

import com.bt1rs.bt_backend.model.Product;
import com.bt1rs.bt_backend.dto.PaginatedProductResponse;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
public class ProductService {

    private final Map<Long, Product> products = new ConcurrentHashMap<>();
    private final AtomicLong idCounter = new AtomicLong(1);

    public List<Product> getAllProducts() {
        return new ArrayList<>(products.values());
    }

    public Product createProduct(Product request) {
        Product product = new Product();
        product.setId(idCounter.getAndIncrement());
        product.setName(request.getName());
        product.setCategory(request.getCategory());
        product.setPrice(request.getPrice());
        product.setExpirationDate(request.getExpirationDate());
        product.setQuantity(request.getQuantity());
        LocalDateTime now = LocalDateTime.now();
        product.setCreateDate(now);
        product.setUpdateDate(now);

        products.put(product.getId(), product);
        return product;
    }

    public Product updateProduct(Long id, Product request) {
        Product product = products.get(id);
        if (product == null) throw new NoSuchElementException("Product not found");
        product.setName(request.getName());
        product.setCategory(request.getCategory());
        product.setPrice(request.getPrice());
        product.setExpirationDate(request.getExpirationDate());
        product.setQuantity(request.getQuantity());
        product.setUpdateDate(LocalDateTime.now());
        return product;
    }

    public void deleteProduct(Long id) {
        Product product = products.get(id);
        if (product == null) throw new NoSuchElementException("Product not found");
        products.remove(id);
    }

    public Product markOutOfStock(Long id) {
        Product product = products.get(id);
        if (product == null) throw new NoSuchElementException("Product not found");
        product.setQuantity(0);
        product.setUpdateDate(LocalDateTime.now());
        return product;
    }

    public Product markInStock(Long id) {
        Product product = products.get(id);
        if (product == null) throw new NoSuchElementException("Product not found");
        product.setQuantity(10);
        product.setUpdateDate(LocalDateTime.now());
        return product;
    }

    public PaginatedProductResponse getProductsPaginated(int page, int size, String name, String category, String availability, String sortBy, String sortOrder) {
        // Filtering
        List<Product> filtered = products.values().stream()
                .filter(p -> name.isEmpty() || p.getName().toLowerCase().contains(name.toLowerCase()))
                .filter(p -> category.isEmpty() || p.getCategory().equals(category))
                .filter(p -> availability.equals("all") ||
                        (availability.equals("in") && p.getQuantity() > 0) ||
                        (availability.equals("out") && p.getQuantity() == 0))
                .collect(Collectors.toList());

        // Sorting
        Comparator<Product> comparator = (a, b) -> 0;
        if (!sortBy.isEmpty()) {
            int direction = sortOrder.equalsIgnoreCase("asc") ? 1 : -1;
            switch (sortBy) {
                case "name":
                case "category":
                    comparator = Comparator.comparing(p -> ((String) (sortBy.equals("name") ? p.getName() : p.getCategory())).toLowerCase());
                    break;
                case "price":
                    comparator = Comparator.comparing(Product::getPrice);
                    break;
                case "quantity":
                    comparator = Comparator.comparing(Product::getQuantity);
                    break;
                case "expirationDate":
                    if (sortOrder.equalsIgnoreCase("asc")) {
                        comparator = Comparator.comparingLong(p -> {
                            Date exp = p.getExpirationDate();
                            return exp != null ? exp.getTime() : Long.MAX_VALUE;
                        });
                    } else {
                        comparator = Comparator.comparingLong(p -> {
                            Date exp = p.getExpirationDate();
                            // For descending, nulls should be smallest (so they come first)
                            return exp != null ? exp.getTime() : Long.MIN_VALUE;
                        });
                    }
                    break;
            }
            if (direction == -1) comparator = comparator.reversed();
        }
        filtered.sort(comparator);

        // Pagination
        int total = filtered.size();
        int fromIndex = Math.max((page - 1) * size, 0);
        int toIndex = Math.min(fromIndex + size, total);
        List<Product> paginated = filtered.subList(fromIndex, toIndex);

        return new PaginatedProductResponse(paginated, total, page, size);
    }
}


