import React, { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { IntelligenceCore } from "@/components/visual/IntelligenceCore";
import { motion } from "framer-motion";
import { Link } from "wouter";
import {
  ArrowRight, BarChart3, Brain, Cpu, Globe,
  Network, ShieldCheck, Zap, Award, Users, Play, GraduationCap,
  Building2, CheckCircle2
} from "lucide-react";
import { useLang, type Lang } from "@/contexts/LanguageContext";
import { trackViewContent, trackButtonClick } from "@/lib/tiktok";
import { useSeo, imageObjectSchema, CEREMONY_IMAGE_URL } from "@/lib/seo";
import {
  LAUNCH_I18N,
  PAGE_META,
  LAUNCH_PATH,
  launchFeatureImageSrc,
  CEREMONY_IMAGE_W,
  CEREMONY_IMAGE_H,
  LAUNCH_FEATURE_IMAGE_W,
  LAUNCH_FEATURE_IMAGE_H,
} from "@/data/launch";
import videoEN from "@assets/Modus_AI_Associates_Empowering_the_Future_with_AI_(1)_1776710555170.mp4";
import videoBM from "@assets/WhatsApp_Video_2026-04-21_at_2.38.14_AM_1776710603263.mp4";
import videoCN from "@assets/WhatsApp_Video_2026-04-21_at_2.38.36_AM_1776710603263.mp4";

const VIDEO_BY_LANG: Record<Lang, string> = {
  en: videoEN,
  bm: videoCN,
  cn: videoBM,
  id: videoCN,
  vn: videoEN,
  ar: videoEN,
  th: videoEN,
};

const content = {
  en: {
    badge: "MIIT CERTIFIED · CHINA AI ECOSYSTEM PARTNER · MALAYSIA",
    badgeSubtitle: "MIIT — Ministry of Industry, Information and Technology of the People's Republic of China",
    cta: "Start Your AI Transformation",
    coreMsgPrefix: "AI Adoption Is No Longer Optional —",
    coreMsgSuffix: "It Is the Core Driver of Future Business Survival and Growth.",
    exploreTitle: "Explore",
    exploreSubtitle: "Navigate to any section to learn more",
    trilingualLabel: "Trilingual interface",
    navItems: [
      { id: "about", title: "About Us", desc: "Our mission and global standards" },
      { id: "why-choose-us", title: "Why Choose Us", desc: "Certified and proven results" },
      { id: "services", title: "Our Services", desc: "End-to-end AI solutions" },
      { id: "courses", title: "Our Courses", desc: "12 AI certification programmes" },
      { id: "systems", title: "Our Systems", desc: "85 integrated AI systems" },
      { id: "activities", title: "Our Activities", desc: "Events and milestones" },
      { id: "get-started", title: "Get Started", desc: "Begin your transformation" },
    ],
    videoTitle: "AI Transformation",
    videoTitleHighlight: "in Action",
    videoSubtitle: "Empowering the Future with AI",
    statsTitle: "Measurable",
    statsTitleHighlight: "Impact",
    statsSubtitle: "Backed by China's largest AI training network — 2,600 universities, 300,000+ certified professionals.",
    stats: [
      { value: "3–10x", label: "Productivity Gain" },
      { value: "300K+", label: "Certified Graduates" },
      { value: "2,600", label: "Partner Universities" },
      { value: "100%", label: "Real-World Application" },
    ],
    testimonialTitle: "Client",
    testimonialTitleHighlight: "Success",
    testimonialSubtitle: "Real transformations from Malaysian businesses adopting MIIT-certified AI frameworks.",
    testimonials: [
      {
        quote: "MODUS AI completely overhauled our e-commerce supply chain. What used to take a team of 10 five days is now fully automated and predictive. The MIIT certification gives our team global credibility.",
        author: "Sarah L.",
        role: "Director of Operations, Quantum Retail",
      },
      {
        quote: "We thought AI was a buzzword until MODUS showed us China's real AI ecosystem. Our customer service response time dropped 80% while satisfaction soared — and our team is now AIGC certified.",
        author: "James Wong",
        role: "CEO, NEXA Logistics",
      },
    ],
    footerTitle: "Ready to Lead Malaysia's",
    footerTitleHighlight: "AI Revolution?",
    footerSubtitle: "Join the MODUS AI network — certified by MIIT, powered by China's No.1 AI training ecosystem.",
    footerCta: "Get in Touch",
  },
  bm: {
    badge: "BERTAULIAH MIIT · RAKAN EKOSISTEM AI CHINA · MALAYSIA",
    badgeSubtitle: "MIIT — Kementerian Industri, Maklumat dan Teknologi Republik Rakyat China",
    cta: "Mulakan Transformasi AI Anda",
    coreMsgPrefix: "Penggunaan AI Bukan Lagi Pilihan —",
    coreMsgSuffix: "Ia Adalah Pemacu Utama Kelangsungan dan Pertumbuhan Perniagaan Masa Depan.",
    exploreTitle: "Jelajahi",
    exploreSubtitle: "Pergi ke mana-mana bahagian untuk mengetahui lebih lanjut",
    trilingualLabel: "Antara muka tiga bahasa",
    navItems: [
      { id: "about", title: "Tentang Kami", desc: "Misi dan standard global kami" },
      { id: "why-choose-us", title: "Mengapa Pilih Kami", desc: "Hasil bersertifikasi dan terbukti" },
      { id: "services", title: "Perkhidmatan Kami", desc: "Penyelesaian AI menyeluruh" },
      { id: "courses", title: "Kursus Kami", desc: "12 program sijil AI" },
      { id: "systems", title: "Sistem Kami", desc: "85 sistem AI bersepadu" },
      { id: "activities", title: "Aktiviti Kami", desc: "Acara dan pencapaian" },
      { id: "get-started", title: "Mulakan", desc: "Mulakan transformasi anda" },
    ],
    videoTitle: "Transformasi AI",
    videoTitleHighlight: "dalam Tindakan",
    videoSubtitle: "Memperkasakan Masa Depan dengan AI",
    statsTitle: "Impak",
    statsTitleHighlight: "Terukur",
    statsSubtitle: "Disokong oleh rangkaian latihan AI terbesar China — 2,600 universiti, 300,000+ profesional bersijil.",
    stats: [
      { value: "3–10x", label: "Peningkatan Produktiviti" },
      { value: "300K+", label: "Graduan Bersijil" },
      { value: "2,600", label: "Universiti Rakan" },
      { value: "100%", label: "Aplikasi Dunia Nyata" },
    ],
    testimonialTitle: "Kejayaan",
    testimonialTitleHighlight: "Klien",
    testimonialSubtitle: "Transformasi sebenar daripada perniagaan Malaysia yang menggunakan rangka kerja AI bertauliah MIIT.",
    testimonials: [
      {
        quote: "MODUS AI telah mengubah sepenuhnya rantaian bekalan e-dagang kami. Apa yang memerlukan pasukan 10 orang selama lima hari kini diautomasikan sepenuhnya. Sijil MIIT memberikan pasukan kami kredibiliti global.",
        author: "Sarah L.",
        role: "Pengarah Operasi, Quantum Retail",
      },
      {
        quote: "Kami fikir AI hanyalah kata-kata trendi sehingga MODUS menunjukkan kepada kami ekosistem AI sebenar China. Masa tindak balas perkhidmatan pelanggan kami menurun 80% manakala kepuasan meningkat — dan pasukan kami kini bersijil AIGC.",
        author: "James Wong",
        role: "Ketua Pegawai Eksekutif, NEXA Logistics",
      },
    ],
    footerTitle: "Bersedia untuk Memimpin",
    footerTitleHighlight: "Revolusi AI Malaysia?",
    footerSubtitle: "Sertai rangkaian MODUS AI — disijilkan oleh MIIT, dikuasakan oleh ekosistem latihan AI No.1 China.",
    footerCta: "Hubungi Kami",
  },
  cn: {
    badge: "MIIT 认证 · 中国 AI 生态合作伙伴 · 马来西亚",
    badgeSubtitle: "MIIT —— 中华人民共和国工业和信息化部",
    cta: "开启您的 AI 转型",
    coreMsgPrefix: "AI 应用不再是可选项 ——",
    coreMsgSuffix: "它是未来商业生存与发展的核心驱动力。",
    exploreTitle: "探索",
    exploreSubtitle: "前往任意板块以了解更多",
    trilingualLabel: "三语界面",
    navItems: [
      { id: "about", title: "关于我们", desc: "我们的使命与全球标准" },
      { id: "why-choose-us", title: "为何选择我们", desc: "认证与已验证的成果" },
      { id: "services", title: "我们的服务", desc: "端到端AI解决方案" },
      { id: "courses", title: "我们的课程", desc: "12个AI认证项目" },
      { id: "systems", title: "我们的系统", desc: "85个集成 AI 系统" },
      { id: "activities", title: "我们的活动", desc: "活动与里程碑" },
      { id: "get-started", title: "立即开始", desc: "开启您的转型" },
    ],
    videoTitle: "AI 转型",
    videoTitleHighlight: "实战中",
    videoSubtitle: "用 AI 赋能未来",
    statsTitle: "可衡量的",
    statsTitleHighlight: "影响",
    statsSubtitle: "由中国最大的AI培训网络支持——2,600所大学，30万+认证专业人员。",
    stats: [
      { value: "3–10x", label: "生产力提升" },
      { value: "30万+", label: "认证毕业生" },
      { value: "2,600", label: "合作大学" },
      { value: "100%", label: "真实场景应用" },
    ],
    testimonialTitle: "客户",
    testimonialTitleHighlight: "成功",
    testimonialSubtitle: "马来西亚企业采用MIIT认证AI框架的真实转型。",
    testimonials: [
      { quote: "MODUS AI 彻底改造了我们的电商供应链。曾经需要10人团队5天完成的工作，现在已完全自动化和预测性。MIIT 认证赋予我们团队全球公信力。", author: "Sarah L.", role: "运营总监，Quantum Retail" },
      { quote: "在 MODUS 向我们展示中国真正的AI生态系统之前，我们以为AI只是个流行词。我们的客服响应时间下降80%，满意度飙升——团队现已获得AIGC认证。", author: "James Wong", role: "首席执行官，NEXA Logistics" },
    ],
    footerTitle: "准备引领马来西亚的",
    footerTitleHighlight: "AI 革命？",
    footerSubtitle: "加入 MODUS AI 网络——由 MIIT 认证，由中国第一AI培训生态系统提供动力。",
    footerCta: "立即联系",
  },
  id: {
    badge: "TERSERTIFIKASI MIIT · MITRA EKOSISTEM AI TIONGKOK · MALAYSIA",
    badgeSubtitle: "MIIT — Kementerian Industri, Informasi dan Teknologi Republik Rakyat Tiongkok",
    cta: "Mulai Transformasi AI Anda",
    coreMsgPrefix: "Adopsi AI Bukan Lagi Pilihan —",
    coreMsgSuffix: "Ini adalah Pendorong Utama Kelangsungan dan Pertumbuhan Bisnis Masa Depan.",
    exploreTitle: "Jelajahi",
    exploreSubtitle: "Navigasi ke bagian mana pun untuk mempelajari lebih lanjut",
    trilingualLabel: "Antarmuka tiga bahasa",
    navItems: [
      { id: "about", title: "Tentang Kami", desc: "Misi dan standar global kami" },
      { id: "why-choose-us", title: "Mengapa Memilih Kami", desc: "Hasil tersertifikasi dan terbukti" },
      { id: "services", title: "Layanan Kami", desc: "Solusi AI menyeluruh" },
      { id: "courses", title: "Kursus Kami", desc: "12 program sertifikasi AI" },
      { id: "systems", title: "Sistem Kami", desc: "85 sistem AI terintegrasi" },
      { id: "activities", title: "Aktivitas Kami", desc: "Acara dan tonggak" },
      { id: "get-started", title: "Mulai", desc: "Mulai transformasi Anda" },
    ],
    videoTitle: "Transformasi AI",
    videoTitleHighlight: "dalam Aksi",
    videoSubtitle: "Memberdayakan Masa Depan dengan AI",
    statsTitle: "Dampak",
    statsTitleHighlight: "Terukur",
    statsSubtitle: "Didukung oleh jaringan pelatihan AI terbesar Tiongkok — 2.600 universitas, 300.000+ profesional tersertifikasi.",
    stats: [
      { value: "3–10x", label: "Peningkatan Produktivitas" },
      { value: "300K+", label: "Lulusan Tersertifikasi" },
      { value: "2.600", label: "Universitas Mitra" },
      { value: "100%", label: "Penerapan Dunia Nyata" },
    ],
    testimonialTitle: "Sukses",
    testimonialTitleHighlight: "Klien",
    testimonialSubtitle: "Transformasi nyata dari bisnis Malaysia yang mengadopsi kerangka kerja AI tersertifikasi MIIT.",
    testimonials: [
      { quote: "MODUS AI sepenuhnya merombak rantai pasok e-commerce kami. Yang dulu membutuhkan tim 10 orang selama lima hari kini sepenuhnya otomatis dan prediktif. Sertifikasi MIIT memberi tim kami kredibilitas global.", author: "Sarah L.", role: "Direktur Operasi, Quantum Retail" },
      { quote: "Kami pikir AI adalah kata kosong sampai MODUS menunjukkan ekosistem AI nyata Tiongkok. Waktu respons layanan pelanggan kami turun 80% sementara kepuasan melonjak — dan tim kami sekarang tersertifikasi AIGC.", author: "James Wong", role: "CEO, NEXA Logistics" },
    ],
    footerTitle: "Siap Memimpin",
    footerTitleHighlight: "Revolusi AI Malaysia?",
    footerSubtitle: "Bergabunglah dengan jaringan MODUS AI — disertifikasi oleh MIIT, didukung oleh ekosistem pelatihan AI No.1 Tiongkok.",
    footerCta: "Hubungi Kami",
  },
  vn: {
    badge: "ĐƯỢC CHỨNG NHẬN MIIT · ĐỐI TÁC HỆ SINH THÁI AI TRUNG QUỐC · MALAYSIA",
    badgeSubtitle: "MIIT — Bộ Công nghiệp, Thông tin và Công nghệ của Cộng hòa Nhân dân Trung Hoa",
    cta: "Bắt Đầu Chuyển Đổi AI của Bạn",
    coreMsgPrefix: "Áp Dụng AI Không Còn Là Tùy Chọn —",
    coreMsgSuffix: "Đó là Động Lực Cốt Lõi cho Sự Tồn Tại và Tăng Trưởng Doanh Nghiệp trong Tương Lai.",
    exploreTitle: "Khám Phá",
    exploreSubtitle: "Điều hướng đến bất kỳ phần nào để tìm hiểu thêm",
    trilingualLabel: "Giao diện ba ngôn ngữ",
    navItems: [
      { id: "about", title: "Về Chúng Tôi", desc: "Sứ mệnh và tiêu chuẩn toàn cầu của chúng tôi" },
      { id: "why-choose-us", title: "Tại Sao Chọn Chúng Tôi", desc: "Kết quả được chứng nhận và đã chứng minh" },
      { id: "services", title: "Dịch Vụ", desc: "Giải pháp AI từ đầu đến cuối" },
      { id: "courses", title: "Khóa Học", desc: "12 chương trình chứng nhận AI" },
      { id: "systems", title: "Hệ Thống Của Chúng Tôi", desc: "85 hệ thống AI tích hợp" },
      { id: "activities", title: "Hoạt Động", desc: "Sự kiện và cột mốc" },
      { id: "get-started", title: "Bắt Đầu", desc: "Bắt đầu chuyển đổi của bạn" },
    ],
    videoTitle: "Chuyển Đổi AI",
    videoTitleHighlight: "Trong Hành Động",
    videoSubtitle: "Trao Quyền cho Tương Lai bằng AI",
    statsTitle: "Tác Động",
    statsTitleHighlight: "Có Thể Đo Lường",
    statsSubtitle: "Được hỗ trợ bởi mạng lưới đào tạo AI lớn nhất Trung Quốc — 2.600 trường đại học, 300.000+ chuyên gia được chứng nhận.",
    stats: [
      { value: "3–10x", label: "Tăng Năng Suất" },
      { value: "300K+", label: "Sinh Viên Tốt Nghiệp Có Chứng Chỉ" },
      { value: "2.600", label: "Trường Đại Học Đối Tác" },
      { value: "100%", label: "Ứng Dụng Thực Tế" },
    ],
    testimonialTitle: "Thành Công",
    testimonialTitleHighlight: "Khách Hàng",
    testimonialSubtitle: "Những chuyển đổi thực sự từ các doanh nghiệp Malaysia áp dụng khung AI được chứng nhận MIIT.",
    testimonials: [
      { quote: "MODUS AI đã cải tổ hoàn toàn chuỗi cung ứng thương mại điện tử của chúng tôi. Những gì từng cần một đội 10 người làm trong năm ngày giờ đây hoàn toàn tự động và dự đoán. Chứng nhận MIIT mang lại uy tín toàn cầu cho đội của chúng tôi.", author: "Sarah L.", role: "Giám Đốc Vận Hành, Quantum Retail" },
      { quote: "Chúng tôi nghĩ AI chỉ là một từ thông dụng cho đến khi MODUS cho chúng tôi thấy hệ sinh thái AI thực sự của Trung Quốc. Thời gian phản hồi dịch vụ khách hàng của chúng tôi giảm 80% trong khi sự hài lòng tăng vọt — và đội ngũ của chúng tôi giờ đây được chứng nhận AIGC.", author: "James Wong", role: "CEO, NEXA Logistics" },
    ],
    footerTitle: "Sẵn Sàng Dẫn Đầu",
    footerTitleHighlight: "Cuộc Cách Mạng AI Malaysia?",
    footerSubtitle: "Tham gia mạng lưới MODUS AI — được chứng nhận bởi MIIT, được hỗ trợ bởi hệ sinh thái đào tạo AI số 1 Trung Quốc.",
    footerCta: "Liên Hệ",
  },
  ar: {
    badge: "معتمد من MIIT · شريك منظومة AI الصينية · ماليزيا",
    badgeSubtitle: "MIIT — وزارة الصناعة والمعلومات والتكنولوجيا في جمهورية الصين الشعبية",
    cta: "ابدأ تحول الذكاء الاصطناعي الخاص بك",
    coreMsgPrefix: "اعتماد الذكاء الاصطناعي لم يعد اختيارياً —",
    coreMsgSuffix: "إنه المحرك الأساسي لبقاء ونمو الأعمال في المستقبل.",
    exploreTitle: "استكشف",
    exploreSubtitle: "انتقل إلى أي قسم لمعرفة المزيد",
    trilingualLabel: "واجهة ثلاثية اللغات",
    navItems: [
      { id: "about", title: "من نحن", desc: "مهمتنا والمعايير العالمية" },
      { id: "why-choose-us", title: "لماذا تختارنا", desc: "نتائج معتمدة ومثبتة" },
      { id: "services", title: "خدماتنا", desc: "حلول AI من البداية إلى النهاية" },
      { id: "courses", title: "دوراتنا", desc: "12 برنامج اعتماد AI" },
      { id: "systems", title: "أنظمتنا", desc: "85 نظام ذكاء اصطناعي متكامل" },
      { id: "activities", title: "أنشطتنا", desc: "الفعاليات والمعالم" },
      { id: "get-started", title: "ابدأ", desc: "ابدأ تحولك" },
    ],
    videoTitle: "تحول الذكاء الاصطناعي",
    videoTitleHighlight: "في العمل",
    videoSubtitle: "تمكين المستقبل بالذكاء الاصطناعي",
    statsTitle: "تأثير",
    statsTitleHighlight: "قابل للقياس",
    statsSubtitle: "مدعومة بأكبر شبكة تدريب AI في الصين — 2,600 جامعة، 300,000+ محترف معتمد.",
    stats: [
      { value: "3–10x", label: "زيادة الإنتاجية" },
      { value: "300K+", label: "خريجون معتمدون" },
      { value: "2,600", label: "جامعة شريكة" },
      { value: "100%", label: "تطبيق العالم الحقيقي" },
    ],
    testimonialTitle: "نجاح",
    testimonialTitleHighlight: "العملاء",
    testimonialSubtitle: "تحولات حقيقية من شركات ماليزية تتبنى أطر AI المعتمدة من MIIT.",
    testimonials: [
      { quote: "أعاد MODUS AI هيكلة سلسلة التوريد للتجارة الإلكترونية لدينا تماماً. ما كان يستغرق فريقاً من 10 أشخاص خمسة أيام أصبح الآن مؤتمتاً تماماً وتنبؤياً. تمنح شهادة MIIT فريقنا مصداقية عالمية.", author: "Sarah L.", role: "مدير العمليات، Quantum Retail" },
      { quote: "اعتقدنا أن AI كلمة طنانة حتى أرانا MODUS منظومة AI الحقيقية في الصين. انخفض وقت استجابة خدمة العملاء لدينا بنسبة 80٪ بينما ارتفعت الرضا — وفريقنا الآن معتمد من AIGC.", author: "James Wong", role: "الرئيس التنفيذي، NEXA Logistics" },
    ],
    footerTitle: "مستعد لقيادة",
    footerTitleHighlight: "ثورة AI في ماليزيا؟",
    footerSubtitle: "انضم إلى شبكة MODUS AI — معتمدة من MIIT، مدعومة بأكبر منظومة تدريب AI رقم 1 في الصين.",
    footerCta: "تواصل معنا",
  },
  th: {
    badge: "รับรองโดย MIIT · พันธมิตรระบบนิเวศ AI ของจีน · มาเลเซีย",
    badgeSubtitle: "MIIT — กระทรวงอุตสาหกรรม สารสนเทศ และเทคโนโลยีแห่งสาธารณรัฐประชาชนจีน",
    cta: "เริ่มต้นการเปลี่ยนผ่านสู่ AI ของคุณ",
    coreMsgPrefix: "การนำ AI มาใช้ไม่ใช่ทางเลือกอีกต่อไป —",
    coreMsgSuffix: "แต่เป็นแรงขับเคลื่อนหลักของการอยู่รอดและการเติบโตทางธุรกิจในอนาคต",
    exploreTitle: "สำรวจ",
    exploreSubtitle: "ไปยังส่วนใดก็ได้เพื่อเรียนรู้เพิ่มเติม",
    trilingualLabel: "อินเทอร์เฟซสามภาษา",
    navItems: [
      { id: "about", title: "เกี่ยวกับเรา", desc: "พันธกิจและมาตรฐานระดับโลกของเรา" },
      { id: "why-choose-us", title: "ทำไมต้องเลือกเรา", desc: "ผลลัพธ์ที่ผ่านการรับรองและพิสูจน์แล้ว" },
      { id: "services", title: "บริการของเรา", desc: "โซลูชัน AI แบบครบวงจร" },
      { id: "courses", title: "หลักสูตรของเรา", desc: "12 หลักสูตรประกาศนียบัตร AI" },
      { id: "systems", title: "ระบบของเรา", desc: "85 ระบบ AI ที่เชื่อมต่อกัน" },
      { id: "activities", title: "กิจกรรมของเรา", desc: "อีเวนต์และความสำเร็จ" },
      { id: "get-started", title: "เริ่มต้น", desc: "เริ่มต้นการเปลี่ยนผ่านของคุณ" },
    ],
    videoTitle: "การเปลี่ยนผ่านสู่ AI",
    videoTitleHighlight: "ในการปฏิบัติจริง",
    videoSubtitle: "ขับเคลื่อนอนาคตด้วย AI",
    statsTitle: "ผลกระทบที่",
    statsTitleHighlight: "วัดผลได้",
    statsSubtitle: "หนุนโดยเครือข่ายการฝึกอบรม AI ที่ใหญ่ที่สุดของจีน — 2,600 มหาวิทยาลัย, ผู้เชี่ยวชาญที่ผ่านการรับรองกว่า 300,000 คน",
    stats: [
      { value: "3–10x", label: "เพิ่มผลิตภาพ" },
      { value: "300K+", label: "ผู้สำเร็จการศึกษาที่ได้รับการรับรอง" },
      { value: "2,600", label: "มหาวิทยาลัยพันธมิตร" },
      { value: "100%", label: "การประยุกต์ใช้ในโลกจริง" },
    ],
    testimonialTitle: "ความสำเร็จของ",
    testimonialTitleHighlight: "ลูกค้า",
    testimonialSubtitle: "การเปลี่ยนแปลงจริงจากธุรกิจในมาเลเซียที่นำกรอบงาน AI ที่ได้รับการรับรองจาก MIIT มาใช้",
    testimonials: [
      {
        quote: "MODUS AI ปฏิรูปห่วงโซ่อุปทานอีคอมเมิร์ซของเราอย่างสมบูรณ์ สิ่งที่เคยใช้ทีม 10 คนทำงาน 5 วัน ตอนนี้เป็นอัตโนมัติและคาดการณ์ได้ทั้งหมด การรับรอง MIIT ทำให้ทีมของเรามีความน่าเชื่อถือระดับโลก",
        author: "Sarah L.",
        role: "ผู้อำนวยการฝ่ายปฏิบัติการ Quantum Retail",
      },
      {
        quote: "เราคิดว่า AI เป็นแค่คำพูดเท่ๆ จนกระทั่ง MODUS แสดงให้เราเห็นระบบนิเวศ AI ที่แท้จริงของจีน เวลาตอบสนองบริการลูกค้าของเราลดลง 80% ในขณะที่ความพึงพอใจพุ่งสูง — และทีมของเราตอนนี้ได้รับการรับรอง AIGC แล้ว",
        author: "James Wong",
        role: "ซีอีโอ NEXA Logistics",
      },
    ],
    footerTitle: "พร้อมที่จะนำ",
    footerTitleHighlight: "การปฏิวัติ AI ของมาเลเซียแล้วหรือยัง?",
    footerSubtitle: "เข้าร่วมเครือข่าย MODUS AI — รับรองโดย MIIT ขับเคลื่อนโดยระบบนิเวศการฝึกอบรม AI อันดับ 1 ของจีน",
    footerCta: "ติดต่อเรา",
  },
};

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  about: Globe,
  "why-choose-us": ShieldCheck,
  services: Cpu,
  courses: GraduationCap,
  systems: Building2,
  activities: Network,
  "get-started": Zap,
};

const statIcons = [BarChart3, Users, Network, Brain];


export default function Home() {
  const { lang } = useLang();
  const t = content[lang];
  const li = LAUNCH_I18N[lang];
  const meta = PAGE_META[lang];

  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const videoSrc = VIDEO_BY_LANG[lang];

  // Single stable <h1> (the value proposition) — a rotating primary heading is
  // a weak signal for search and AI crawlers, which index the first/consistent
  // h1. The launch/governor credential still lives in the badge + subheadline.
  const heroHeadline = li.heroHeadline2;

  useSeo({
    title: meta.home.title,
    description: meta.home.description,
    path: "/",
    image: CEREMONY_IMAGE_URL,
    imageAlt: li.imageAlt,
    jsonLd: [
      imageObjectSchema({
        url: CEREMONY_IMAGE_URL,
        caption: li.imageCaption,
        width: CEREMONY_IMAGE_W,
        height: CEREMONY_IMAGE_H,
      }),
    ],
  });

  useEffect(() => {
    trackViewContent({ contentId: "homepage", contentName: "Homepage", contentType: "service" });
  }, []);

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const timer = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }, 200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setIsVideoPlaying(false);
  }, [lang]);

  const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.12 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      <Navbar />
      <main id="main">

      {/* ── Hero ── */}
      <section className="relative overflow-hidden pt-28 pb-16 md:pt-40 md:pb-24">
        {/* Light: white to ivory to champagne, three slow washes, and a grid
            that fades out toward the edges. */}
        <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0 bg-[linear-gradient(160deg,#ffffff_0%,#fcfaf7_38%,#f1ede7_78%,#e9ded1_100%)]" />
          <div className="aurora aurora-a top-[-12%] end-[-8%] h-[58vw] w-[58vw] max-h-[820px] max-w-[820px]" />
          <div className="aurora aurora-b top-[18%] start-[-12%] h-[46vw] w-[46vw] max-h-[640px] max-w-[640px]" />
          <div className="aurora aurora-c bottom-[-18%] end-[18%] h-[40vw] w-[40vw] max-h-[560px] max-w-[560px]" />
          <div className="absolute inset-0 bg-grid mask-radial" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-background" />
        </div>

        <div className="container relative z-10 mx-auto px-4 md:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10">
            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="max-w-2xl">
              <motion.div variants={itemVariants} className="mb-6 flex items-start gap-3">
                <Award aria-hidden="true" className="mt-px h-4 w-4 shrink-0 text-secondary" />
                <span className="eyebrow">{t.badge}</span>
              </motion.div>

              {/* The headline is the page's largest paint: it is never held at
                  opacity 0, so nothing delays it. */}
              <h1 className="mb-6 font-display text-[2rem] font-semibold leading-[1.12] text-foreground sm:text-[2.5rem] lg:text-[2.75rem] xl:text-[3.25rem] xl:leading-[1.08]">
                {heroHeadline}
              </h1>

              <motion.p
                variants={itemVariants}
                className="mb-8 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg"
              >
                {li.heroSubheadline}
              </motion.p>

              <motion.ul variants={itemVariants} className="mb-10 grid gap-3">
                {li.heroTrust.map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm font-medium text-foreground md:text-base">
                    <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0 text-secondary" />
                    <span>{item}</span>
                  </li>
                ))}
              </motion.ul>

              <motion.div variants={itemVariants} className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/details"
                  onClick={() =>
                    trackButtonClick({
                      contentId: "start-ai-transformation",
                      contentName: "Start Your AI Transformation",
                      contentType: "lead",
                    })
                  }
                  className="btn btn-lg btn-primary"
                  data-testid="hero-cta-start"
                >
                  {t.cta}
                  <ArrowRight aria-hidden="true" className="h-5 w-5 rtl:rotate-180" />
                </Link>
                <Link
                  href={LAUNCH_PATH}
                  onClick={() =>
                    trackButtonClick({
                      contentId: "view-official-launch",
                      contentName: "View Official Launch",
                      contentType: "service",
                    })
                  }
                  className="btn btn-lg btn-glass"
                  data-testid="hero-cta-launch"
                >
                  {li.secondaryCta}
                  <ArrowRight aria-hidden="true" className="h-5 w-5 rtl:rotate-180" />
                </Link>
              </motion.div>
            </motion.div>

            {/* The intelligence structure, with the launch photograph set into
                a pane of glass in front of it. */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, ease: "easeOut", delay: 0.1 }}
              className="relative mx-auto aspect-square w-full max-w-[420px] sm:max-w-[520px] lg:max-w-[600px]"
            >
              <IntelligenceCore className="absolute inset-0 h-full w-full" />
              <figure className="glass absolute bottom-[2%] start-0 m-0 w-[54%] rounded-xl p-1.5 sm:w-[46%]">
                <img
                  src={launchFeatureImageSrc()}
                  alt={li.signingAlt}
                  title={li.imageTitle}
                  width={LAUNCH_FEATURE_IMAGE_W}
                  height={LAUNCH_FEATURE_IMAGE_H}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="aspect-[16/10] w-full rounded-lg object-cover"
                />
                <figcaption className="flex items-center gap-2 px-1.5 pb-1 pt-2">
                  <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-bronze" />
                  <span className="eyebrow !text-[0.64rem]">{li.page.breadcrumbCurrent}</span>
                </figcaption>
              </figure>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Official Launch Ceremony ── */}
      <section id="official-launch" className="relative z-20 py-20 md:py-28">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <motion.figure
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="surface relative m-0 overflow-hidden rounded-2xl p-2 shadow-xl"
            >
              <img
                src={launchFeatureImageSrc()}
                alt={li.signingAlt}
                title={li.imageTitle}
                width={LAUNCH_FEATURE_IMAGE_W}
                height={LAUNCH_FEATURE_IMAGE_H}
                loading="lazy"
                decoding="async"
                className="h-auto w-full rounded-xl object-cover"
              />
              <figcaption className="px-3 pb-2 pt-3 text-xs text-muted-foreground md:text-sm">
                {li.imageCaption}
              </figcaption>
            </motion.figure>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <div className="mb-5 flex items-center gap-3">
                <span aria-hidden="true" className="h-px w-10 bg-bronze" />
                <span className="eyebrow">{li.page.breadcrumbCurrent}</span>
              </div>
              <h2 className="mb-4 font-display text-3xl font-semibold text-foreground md:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
                {li.sectionTitle}
              </h2>
              <p className="mb-6 font-medium text-secondary">{li.sectionSubtitle}</p>
              <p className="mb-8 max-w-xl text-lg leading-relaxed text-muted-foreground">
                {li.sectionBody}
              </p>
              <Link
                href={LAUNCH_PATH}
                onClick={() =>
                  trackButtonClick({
                    contentId: "ceremony-read-more",
                    contentName: "Official Launch — Read More",
                    contentType: "service",
                  })
                }
                className="btn btn-lg btn-outline"
                data-testid="ceremony-learn-more"
              >
                {li.learnMore}
                <ArrowRight aria-hidden="true" className="h-5 w-5 rtl:rotate-180" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Core Messaging ── */}
      <section className="band relative z-20 py-20 md:py-24">
        <div aria-hidden="true" className="light-trail absolute inset-x-0 top-0" />
        <div className="container mx-auto px-4 text-center">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mx-auto max-w-4xl font-display text-2xl font-semibold leading-snug tracking-tight text-foreground md:text-[2.25rem] md:leading-[1.2]"
          >
            {t.coreMsgPrefix}{" "}
            <span className="text-secondary">{t.coreMsgSuffix}</span>
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="mt-8 flex justify-center"
          >
            <span
              data-testid="trilingual-badge"
              className="surface inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-lg px-4 py-2.5 text-sm text-muted-foreground"
            >
              <Globe aria-hidden="true" className="h-4 w-4 shrink-0 text-secondary" />
              <span className="font-semibold text-foreground">{t.trilingualLabel}</span>
              <span aria-hidden="true" className="text-foreground/25">—</span>
              <span dir="ltr">English · Bahasa Malaysia · 中文</span>
            </span>
          </motion.div>
        </div>
        <div aria-hidden="true" className="rule-bronze absolute inset-x-0 bottom-0 opacity-50" />
      </section>

      {/* ── Icon Navigation ── */}
      <section id="explore" className="relative overflow-hidden py-24 md:py-28">
        <div className="container mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12 max-w-2xl"
          >
            <h2 className="mb-3 font-display text-3xl font-semibold md:text-[2.75rem] md:leading-[1.1]">
              {t.exploreTitle} <span className="text-secondary">MODUS AI</span>
            </h2>
            <p className="text-lg text-muted-foreground">{t.exploreSubtitle}</p>
          </motion.div>

          {/* Seven entries: the first takes a double cell, so the grid closes
              as two full rows of four with no orphan. */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {t.navItems.map((item, index) => {
              const Icon = iconMap[item.id];
              const lead = index === 0;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.06 }}
                  className={lead ? "col-span-2" : ""}
                >
                  <Link
                    href={`/details#${item.id}`}
                    onClick={() =>
                      trackButtonClick({
                        contentId: `explore-${item.id}`,
                        contentName: `Explore: ${item.title}`,
                        contentType: "service",
                      })
                    }
                    className={`surface surface-hover group relative flex h-full min-h-[148px] flex-col justify-between overflow-hidden rounded-xl p-5 md:min-h-[176px] md:p-6 ${
                      lead ? "band-champagne" : ""
                    }`}
                    data-testid={`icon-nav-${item.id}`}
                  >
                    {lead && <span aria-hidden="true" className="absolute inset-0 bg-grid-fine mask-radial" />}
                    <div className="relative flex items-start justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-bronze/40 bg-white/70 text-secondary transition-colors duration-300 group-hover:border-umber group-hover:bg-umber group-hover:text-ivory">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="index-num">{String(index + 1).padStart(2, "0")}</span>
                    </div>
                    <div className="relative mt-6">
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-base font-semibold text-foreground md:text-lg">{item.title}</h3>
                        <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 -translate-x-1 text-secondary opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 rtl:rotate-180" />
                      </div>
                      <span className="mt-1 hidden text-sm text-muted-foreground md:block">{item.desc}</span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Video Section ── */}
      <section className="band relative overflow-hidden py-24 md:py-28">
        <div aria-hidden="true" className="rule-bronze absolute inset-x-0 top-0 opacity-50" />
        <div className="container mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12 text-center md:mb-16"
          >
            <h2 className="mb-4 font-display text-3xl font-semibold md:text-[2.75rem] md:leading-[1.1]">
              {t.videoTitle} <span className="text-secondary">{t.videoTitleHighlight}</span>
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">{t.videoSubtitle}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="surface group mx-auto max-w-4xl rounded-2xl p-2 shadow-xl"
          >
            <div className="relative aspect-video overflow-hidden rounded-xl bg-ink">
              {isVideoPlaying ? (
                <video
                  key={videoSrc}
                  src={videoSrc}
                  controls
                  autoPlay
                  playsInline
                  className="absolute inset-0 h-full w-full bg-ink object-contain"
                  data-testid="video-player"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <video
                    key={`${videoSrc}-poster`}
                    aria-hidden="true"
                    tabIndex={-1}
                    src={videoSrc}
                    muted
                    playsInline
                    preload="metadata"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/10 to-ink/20" />
                  <button
                    onClick={() => setIsVideoPlaying(true)}
                    data-testid="video-play"
                    aria-label="Play video"
                    className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border border-ivory/70 bg-ivory/90 shadow-xl backdrop-blur-md transition-transform duration-300 hover:scale-105 active:scale-95"
                  >
                    <Play aria-hidden="true" className="ml-1 h-7 w-7 fill-umber text-umber" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
        <div aria-hidden="true" className="rule-bronze absolute inset-x-0 bottom-0 opacity-50" />
      </section>

      {/* ── Stats ── */}
      <section className="relative py-24 md:py-28">
        <div className="container relative z-10 mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-14 max-w-2xl"
          >
            <h2 className="mb-4 font-display text-3xl font-semibold md:text-[2.75rem] md:leading-[1.1]">
              {t.statsTitle} <span className="text-secondary">{t.statsTitleHighlight}</span>
            </h2>
            <p className="text-lg text-muted-foreground">{t.statsSubtitle}</p>
          </motion.div>

          {/* Figures on hairlines rather than in boxes. */}
          <div className="grid grid-cols-2 border-t border-border lg:grid-cols-4">
            {t.stats.map((stat, i) => {
              const Icon = statIcons[i];
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className={`border-b border-border px-1 py-8 sm:px-6 lg:border-b-0 lg:py-10 ${
                    i % 2 === 1 ? "border-s ps-5" : ""
                  } ${i > 0 ? "lg:border-s lg:ps-6" : "lg:ps-0"}`}
                >
                  <Icon aria-hidden="true" className="mb-6 h-5 w-5 text-bronze" />
                  <div className="mb-2 font-display text-4xl font-semibold tracking-tight text-primary tabular-nums md:text-5xl">
                    {stat.value}
                  </div>
                  <div className="text-sm font-medium text-muted-foreground">{stat.label}</div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="band relative overflow-hidden py-24 md:py-28">
        <div aria-hidden="true" className="rule-bronze absolute inset-x-0 top-0 opacity-50" />
        <div className="container relative z-10 mx-auto px-4 md:px-8">
          <div className="mb-14 text-center">
            <h2 className="mb-4 font-display text-3xl font-semibold md:text-[2.75rem] md:leading-[1.1]">
              {t.testimonialTitle} <span className="text-secondary">{t.testimonialTitleHighlight}</span>
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">{t.testimonialSubtitle}</p>
          </div>

          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">
            {t.testimonials.map((testimonial, i) => (
              <motion.figure
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className="surface m-0 flex flex-col justify-between rounded-2xl p-8 md:p-10"
              >
                <blockquote className="m-0">
                  <span aria-hidden="true" className="mb-4 block font-serif text-5xl leading-none text-bronze">“</span>
                  <p className="text-lg leading-relaxed text-foreground">{testimonial.quote}</p>
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-4 border-t border-border pt-6">
                  <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-lg border border-bronze/40 bg-sand font-display font-semibold text-primary">
                    {testimonial.author.charAt(0)}
                  </span>
                  <span>
                    <span className="block font-semibold text-foreground">{testimonial.author}</span>
                    <span className="block text-sm text-muted-foreground">{testimonial.role}</span>
                  </span>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer CTA ── */}
      <section className="relative px-4 py-20 md:px-8 md:py-28">
        <div className="band-champagne relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-bronze/30 px-6 py-16 text-center shadow-lg md:px-12 md:py-20">
          <div aria-hidden="true" className="absolute inset-0 bg-grid mask-radial" />
          <div aria-hidden="true" className="light-trail absolute inset-x-0 top-0" />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative z-10"
          >
            <h2 className="mb-4 font-display text-3xl font-semibold md:text-[2.75rem] md:leading-[1.1]">
              {t.footerTitle}{" "}
              <span className="text-secondary">{t.footerTitleHighlight}</span>
            </h2>
            <p className="mx-auto mb-8 max-w-xl text-lg text-foreground/80">{t.footerSubtitle}</p>
            <Link href="/details#get-started" className="btn btn-lg btn-primary" data-testid="footer-cta">
              {t.footerCta} <ArrowRight aria-hidden="true" className="h-5 w-5 rtl:rotate-180" />
            </Link>
          </motion.div>
        </div>
      </section>
      </main>
    </div>
  );
}
