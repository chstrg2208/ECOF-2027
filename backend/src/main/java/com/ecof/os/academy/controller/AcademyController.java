package com.ecof.os.academy.controller;

import com.ecof.os.common.api.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * Ownership Academy 8 Competency Domains & 6-Tier Career Ladder (BE 3 domain reference).
 */
@RestController
@RequestMapping("/api/v1/academy")
public class AcademyController {

    public record CareerTierDto(int order, String code, String title, String typicalDuration, String privileges, boolean equityEligible) {}

    @GetMapping("/roadmap")
    public ApiResponse<Map<String, Object>> roadmap() {
        List<CareerTierDto> tiers = List.of(
                new CareerTierDto(1, "ASSOCIATE", "Associate", "0–3 tháng", "Học việc, lương & đánh giá năng lực", false),
                new CareerTierDto(2, "CERTIFIED_BARISTA", "Certified Barista", "3–6 tháng", "Chứng nhận nội bộ, thưởng hiệu suất", false),
                new CareerTierDto(3, "BARISTA_PARTNER", "Barista Partner", "6–18 tháng", "Đủ điều kiện mở Ví cổ phần & tích lũy vốn (tổng nhóm NV đến 15%)", true),
                new CareerTierDto(4, "STORE_MANAGING_PARTNER", "Store Managing Partner", "18–30 tháng", "Quản lý P&L, nhân sự, chất lượng; sở hữu đến 20%", true),
                new CareerTierDto(5, "FRANCHISE_PARTNER", "Franchise Partner", "30–48 tháng", "Xét hỗ trợ đồng đầu tư mở cửa hàng mới qua Cell Replication", true),
                new CareerTierDto(6, "AREA_DEVELOPMENT_PARTNER", "Area Development Partner", "Sau 48 tháng", "Phát triển cụm cửa hàng & đào tạo đội ngũ kế cận", true)
        );
        List<String> competencies = List.of(
                "Kỹ năng pha chế chuẩn hóa",
                "Trải nghiệm khách hàng",
                "Vận hành & Tồn kho (BOM)",
                "Hiểu biết tài chính (P&L)",
                "Quyền & Nghĩa vụ đồng sở hữu",
                "Quản lý nhân sự cửa hàng",
                "Marketing địa phương",
                "Quản lý & Phát triển nhượng quyền"
        );
        return ApiResponse.ok(Map.of(
                "promotionPolicy", "Thăng cấp dựa trên năng lực thực tế, KPI vận hành và đào tạo người kế nhiệm — KHÔNG tự động theo thâm niên.",
                "careerTiers", tiers,
                "competencyDomains", competencies
        ));
    }
}
