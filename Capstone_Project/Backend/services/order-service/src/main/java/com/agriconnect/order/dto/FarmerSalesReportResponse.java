package com.agriconnect.order.dto;

import java.math.BigDecimal;
import java.util.List;

public record FarmerSalesReportResponse(
        long totalOrders,
        long activeOrders,
        long deliveredOrders,
        BigDecimal totalRevenue,
        List<TopProductSales> topProducts,
        List<DailyRevenue> dailyRevenue
) {
    public record TopProductSales(
            Long productId,
            String productName,
            long unitsSold,
            BigDecimal revenue
    ) {}

    public record DailyRevenue(
            String date,
            BigDecimal revenue,
            long orderCount
    ) {}
}
