"""Sinh file baocaonhom6.docx — báo cáo TTCN nhóm 06 — đề tài Xây dựng ứng dụng web bán quần áo.
Cập nhật theo Đề cương thực tập nhóm 06.
"""
import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

from docx import Document
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

doc = Document()

# Default font: Times New Roman 13
style = doc.styles['Normal']
style.font.name = 'Times New Roman'
style.font.size = Pt(13)
rpr = style.element.get_or_add_rPr()
rfonts = rpr.find(qn('w:rFonts'))
if rfonts is None:
    rfonts = OxmlElement('w:rFonts')
    rpr.append(rfonts)
rfonts.set(qn('w:ascii'), 'Times New Roman')
rfonts.set(qn('w:hAnsi'), 'Times New Roman')
rfonts.set(qn('w:cs'), 'Times New Roman')

for section in doc.sections:
    section.top_margin = Cm(2)
    section.bottom_margin = Cm(2)
    section.left_margin = Cm(3)
    section.right_margin = Cm(2)


def add_para(text='', bold=False, italic=False, size=13, align=None, space_after=6):
    p = doc.add_paragraph()
    if align is not None:
        p.alignment = align
    pf = p.paragraph_format
    pf.space_after = Pt(space_after)
    pf.line_spacing = 1.5
    if text:
        run = p.add_run(text)
        run.font.name = 'Times New Roman'
        run.font.size = Pt(size)
        run.bold = bold
        run.italic = italic
    return p


def add_heading(text, level=1):
    sizes = {1: 16, 2: 14, 3: 13}
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.line_spacing = 1.5
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(sizes.get(level, 13))
    run.bold = True
    return p


def add_centered(text, bold=False, italic=False, size=14):
    return add_para(text, bold=bold, italic=italic, size=size, align=WD_ALIGN_PARAGRAPH.CENTER)


def style_table(tbl, font_size=12):
    for r in tbl.rows:
        for c in r.cells:
            for p in c.paragraphs:
                for run in p.runs:
                    run.font.name = 'Times New Roman'
                    run.font.size = Pt(font_size)


# ════════════════════════════════════════════════════════════════
# TRANG BÌA
# ════════════════════════════════════════════════════════════════
add_centered('HỌC VIỆN NÔNG NGHIỆP VIỆT NAM', bold=True, size=14)
add_centered('KHOA CÔNG NGHỆ THÔNG TIN', bold=True, size=14)
for _ in range(6):
    add_centered('')
add_centered('BÁO CÁO THỰC TẬP CHUYÊN NGÀNH', bold=True, size=18)
add_centered('')
add_centered('ĐỀ TÀI: "XÂY DỰNG ỨNG DỤNG WEB', bold=True, size=16)
add_centered('BÁN QUẦN ÁO"', bold=True, size=16)
for _ in range(8):
    add_centered('')
add_centered('HÀ NỘI – 2026', bold=True, size=14)

doc.add_page_break()

# Trang bìa 2
add_centered('HỌC VIỆN NÔNG NGHIỆP VIỆT NAM', bold=True, size=13)
add_centered('KHOA CÔNG NGHỆ THÔNG TIN', bold=True, size=13)
add_centered('CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM', bold=True, size=13)
add_centered('Độc lập - Tự do - Hạnh phúc', bold=True, italic=True, size=13)
for _ in range(2):
    add_para('')
add_centered('BÁO CÁO THỰC TẬP CHUYÊN NGÀNH', bold=True, size=16)
add_centered('ĐỀ TÀI: "XÂY DỰNG ỨNG DỤNG WEB BÁN QUẦN ÁO"', bold=True, size=14)
add_para('')
add_para('Nhóm sinh viên thực hiện: Nhóm 06', bold=True)

# Bảng thành viên nhóm — 5 thành viên đúng theo đề cương
tbl = doc.add_table(rows=6, cols=4)
tbl.style = 'Table Grid'
hdr = tbl.rows[0].cells
hdr[0].text, hdr[1].text, hdr[2].text, hdr[3].text = 'STT', 'Họ tên', 'Mã SV', 'Mã lớp'
members = [
    ('1', 'Nguyễn Văn Tú',      '671987', 'K67CNPMC'),
    ('2', 'Biện Văn Minh',      '671673', 'K67CNPMC'),
    ('3', 'Nguyễn Đăng Nguyên', '671740', 'K67CNPMC'),
    ('4', 'Đoàn Diệu Anh',      '671167', 'K67CNPMA'),
    ('5', 'Nguyễn Ngọc Hải',    '671397', 'K67CNPMC'),
]
for i, (stt, name, ms, lop) in enumerate(members, start=1):
    row = tbl.rows[i].cells
    row[0].text, row[1].text, row[2].text, row[3].text = stt, name, ms, lop
for r in tbl.rows:
    for c in r.cells:
        for p in c.paragraphs:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
style_table(tbl, 13)

add_para('')
add_para('Giảng viên hướng dẫn: ThS. Vũ Thị Lưu', bold=True)
for _ in range(4):
    add_centered('')
add_centered('HÀ NỘI – 2026', bold=True, size=14)

doc.add_page_break()

# ════════════════════════════════════════════════════════════════
# NHẬN XÉT CỦA GIÁO VIÊN
# ════════════════════════════════════════════════════════════════
add_centered('NHẬN XÉT CỦA GIÁO VIÊN', bold=True, size=16)
for _ in range(20):
    add_para('')

doc.add_page_break()

# ════════════════════════════════════════════════════════════════
# MỤC LỤC
# ════════════════════════════════════════════════════════════════
add_centered('MỤC LỤC', bold=True, size=16)
toc_items = [
    'LỜI CẢM ƠN',
    'PHẦN I: MỞ ĐẦU',
    '1.1 Tên đề tài',
    '1.2 Đặt vấn đề',
    '1.3 Mục đích và yêu cầu',
    '   1.3.1 Mục đích',
    '   1.3.2 Yêu cầu',
    'PHẦN II: TỔNG QUAN TÌNH HÌNH NGHIÊN CỨU TRONG VÀ NGOÀI NƯỚC',
    '2.1 Tình hình nghiên cứu trong nước',
    '2.2 Tình hình nghiên cứu ngoài nước',
    '2.3 Tên đề tài, tính thời sự và tầm quan trọng của đề tài',
    'PHẦN III: NỘI DUNG VÀ PHƯƠNG PHÁP NGHIÊN CỨU',
    '3.1 Địa điểm và thời gian nghiên cứu',
    '3.2 Nội dung nghiên cứu',
    '3.3 Phương pháp nghiên cứu',
    'PHẦN IV: KẾT QUẢ VÀ THẢO LUẬN',
    '4.1 Tổng quan lý thuyết',
    '   4.1.1 HTML',
    '   4.1.2 CSS',
    '   4.1.3 ReactJS & Vite',
    '   4.1.4 Node.js & Express',
    '   4.1.5 SQL Server',
    '   4.1.6 Tailwind CSS',
    '   4.1.7 Zustand',
    '4.2 Phân tích hệ thống',
    '   4.2.1 Đặc tả yêu cầu chức năng',
    '   4.2.2 Đặc tả yêu cầu phi chức năng',
    '4.3 Phân tích thiết kế hệ thống',
    '   4.3.1 Biểu đồ Use Case',
    '   4.3.2 Biểu đồ tuần tự',
    '   4.3.3 Thiết kế cơ sở dữ liệu',
    '4.4 Kết quả xây dựng chương trình',
    '   4.4.1 Trang chủ',
    '   4.4.2 Trang danh sách sản phẩm',
    '   4.4.3 Trang chi tiết sản phẩm',
    '   4.4.4 Trang quản lý sản phẩm với Color Picker (Admin)',
    '   4.4.5 Trang đăng ký / đăng nhập',
    '   4.4.6 Giỏ hàng & Checkout',
    '   4.4.7 Thanh toán VNPAY',
    '   4.4.8 Trang tài khoản cá nhân',
    '   4.4.9 Trang quản trị (Admin Dashboard)',
    '4.5 Các tính năng nâng cao đã bổ sung',
    '   4.5.1 Quản lý màu sắc bằng Color Picker (HEX)',
    '   4.5.2 Hiển thị tên màu tiếng Việt thông minh',
    '   4.5.3 Chức năng giảm giá sản phẩm',
    '   4.5.4 Trang "Sản phẩm mới" (NEW) với bộ lọc',
    '   4.5.5 Trang khuyến mãi (SALE) với bộ lọc',
    '   4.5.6 Hệ thống Voucher (mã giảm giá)',
    '   4.5.7 Voucher hoàn tiền tự động kèm email',
    '   4.5.8 Cấu hình API URL bằng biến môi trường',
    '   4.5.9 Đăng nhập bằng tài khoản Google (OAuth 2.0)',
    'PHẦN V: KẾ HOẠCH VÀ KẾT QUẢ ĐẠT ĐƯỢC',
    'PHẦN VI: TỔNG KẾT KẾT QUẢ THỰC TẬP',
    'PHẦN VII: TÀI LIỆU THAM KHẢO',
]
for it in toc_items:
    add_para(it, size=13)

doc.add_page_break()

# ════════════════════════════════════════════════════════════════
# LỜI CẢM ƠN
# ════════════════════════════════════════════════════════════════
add_heading('LỜI CẢM ƠN', level=1)
add_para('Trước tiên, chúng em xin bày tỏ lòng biết ơn sâu sắc đến Ban Giám đốc Học viện Nông nghiệp Việt Nam và các thầy cô trong Khoa Công nghệ Thông tin, những người đã tận tình giảng dạy và tạo điều kiện tốt nhất để chúng em có thể tham gia kỳ thực tập chuyên ngành này.')
add_para('Đặc biệt, chúng em xin gửi lời cảm ơn chân thành đến cô ThS. Vũ Thị Lưu — giảng viên hướng dẫn của nhóm — đã tận tình chỉ bảo, định hướng và góp ý trong suốt quá trình thực tập và hoàn thành báo cáo. Sự tận tâm và những ý kiến quý báu của Cô đã giúp chúng em hiểu rõ hơn về quy trình phát triển phần mềm thực tế và hoàn thiện sản phẩm web bán quần áo theo yêu cầu của đề tài.')
add_para('Chúng em cũng xin gửi lời cảm ơn đến Công ty Cổ phần CN và TNMT Thành Nam đã cho nhóm cơ hội thực tập, làm việc trong môi trường chuyên nghiệp và trực tiếp hỗ trợ, hướng dẫn nhóm trong suốt 12 tuần thực tập.')
add_para('Cuối cùng, chúng em xin cảm ơn gia đình và bạn bè đã luôn ở bên, động viên, ủng hộ chúng em trong suốt quá trình học tập và thực tập.')
add_para('Nhờ sự giúp đỡ và động viên từ tất cả mọi người, nhóm 06 đã hoàn thành tốt kỳ thực tập này và tích lũy được nhiều kinh nghiệm quý báu cho hành trang nghề nghiệp tương lai.')
add_para('')
add_centered('Chúng em xin chân thành cảm ơn!', italic=True)
add_centered('Nhóm 06 — sinh viên thực hiện đề tài', italic=True)

doc.add_page_break()

# ════════════════════════════════════════════════════════════════
# PHẦN I: MỞ ĐẦU
# ════════════════════════════════════════════════════════════════
add_heading('PHẦN I: MỞ ĐẦU', level=1)

add_heading('1.1 Tên đề tài', level=2)
add_para('Đề tài: "Xây dựng ứng dụng web bán quần áo".')

add_heading('1.2 Đặt vấn đề', level=2)
add_para('Trong bối cảnh nền kinh tế số phát triển mạnh mẽ, thương mại điện tử tại Việt Nam đang trở thành xu hướng tiêu dùng tất yếu. Nhu cầu mua sắm quần áo trực tuyến của người tiêu dùng ngày càng tăng cao, đòi hỏi sự tiện lợi, nhanh chóng và trực quan. Tuy nhiên, nhiều website bán hàng hiện nay vẫn gặp hạn chế về tốc độ tải trang, trải nghiệm người dùng (UX/UI) và khả năng gợi ý sản phẩm cá nhân hóa.')
add_para('Do đó, việc xây dựng một hệ thống bán quần áo hiện đại, sử dụng các công nghệ mạnh mẽ như Node.js (Express) cho Backend và ReactJS (Vite) cho Frontend là cần thiết để tối ưu hóa hiệu suất, đảm bảo tính thời gian thực và nâng cao trải nghiệm mua sắm cho người dùng. Nhóm 06 lựa chọn đề tài này nhằm áp dụng các kiến thức đã học vào một sản phẩm thương mại điện tử thực tế, đồng thời rèn luyện kỹ năng làm việc nhóm theo quy trình phát triển phần mềm chuyên nghiệp.')

add_heading('1.3 Mục đích và yêu cầu', level=2)

add_heading('1.3.1 Mục đích', level=3)
add_para('Về kiến thức:', bold=True)
add_para('• Củng cố và vận dụng kiến thức về phát triển ứng dụng web hiện đại.')
add_para('• Hiểu rõ và áp dụng thành thạo mô hình kiến trúc phân lớp (Controller — Service — Repository) trong thực tế.')
add_para('Về kỹ năng:', bold=True)
add_para('• Rèn luyện kỹ năng phân tích thiết kế hệ thống.')
add_para('• Kỹ năng lập trình full-stack với Node.js (Express) phía Backend và ReactJS (Vite) phía Frontend.')
add_para('• Kỹ năng quản lý mã nguồn bằng Git/GitHub và làm việc theo quy trình phát triển phần mềm.')
add_para('Về sản phẩm:', bold=True)
add_para('• Xây dựng hoàn thiện website bán quần áo với đầy đủ các tính năng từ duyệt sản phẩm đến thanh toán trực tuyến.')

add_heading('1.3.2 Yêu cầu', level=3)
add_para('Yêu cầu chức năng:', bold=True)
add_para('• Hệ thống phục vụ 2 nhóm đối tượng: Khách hàng và Quản trị viên (Admin).')
add_para('• Các chức năng chính: Đăng ký/Đăng nhập, Quản lý sản phẩm (thêm/sửa/xóa), Giỏ hàng, Đặt hàng, Tìm kiếm và lọc sản phẩm theo danh mục, Quản lý đơn hàng.')

add_para('Yêu cầu công nghệ:', bold=True)
add_para('• Backend: Sử dụng Node.js (Express) để xây dựng hệ thống phía server. Áp dụng mô hình kiến trúc phân lớp (Controller — Service — Repository) để xử lý API và logic nghiệp vụ.')
add_para('• Frontend: Sử dụng ReactJS (Vite) để xây dựng giao diện người dùng theo mô hình SPA (Single Page Application), đảm bảo tương tác nhanh và trải nghiệm mượt mà.')
add_para('• Cơ sở dữ liệu: Sử dụng hệ quản trị cơ sở dữ liệu quan hệ SQL Server để lưu trữ và quản lý dữ liệu.')

add_para('Yêu cầu phi chức năng:', bold=True)
for it in [
    'Bảo mật: mã hóa mật khẩu, xác thực JWT, validate đầu vào phía server.',
    'Hiệu năng: thời gian phản hồi API dưới 300ms cho các thao tác đọc, hỗ trợ phân trang.',
    'Khả năng mở rộng: kiến trúc 3 tầng dễ dàng bổ sung tính năng mới.',
    'Tương thích: giao diện responsive trên mọi kích thước màn hình từ mobile đến desktop.',
    'Khả năng bảo trì: codebase có cấu trúc rõ ràng, tách biệt frontend và backend.',
]:
    add_para('• ' + it)

doc.add_page_break()

# ════════════════════════════════════════════════════════════════
# PHẦN II: TỔNG QUAN
# ════════════════════════════════════════════════════════════════
add_heading('PHẦN II: TỔNG QUAN TÌNH HÌNH NGHIÊN CỨU TRONG VÀ NGOÀI NƯỚC', level=1)

add_heading('2.1 Tình hình nghiên cứu trong nước', level=2)
add_para('Tại Việt Nam, lĩnh vực thương mại điện tử (E-commerce) ngành thời trang đang bùng nổ với sự dẫn dắt của các sàn lớn (Shopee, TikTok Shop) và các thương hiệu nội địa có nền tảng web riêng (Canifa, Coolmate, Routine).')
add_para('Ưu điểm:', bold=True)
add_para('• Có nguồn dữ liệu khách hàng phong phú, am hiểu sâu sắc thói quen mua sắm và quy trình vận hành của doanh nghiệp Việt Nam.')
add_para('• Tích hợp tốt các đơn vị vận chuyển và phương thức thanh toán phổ biến tại địa phương như VNPAY, MoMo, ZaloPay, COD.')
add_para('Hạn chế:', bold=True)
add_para('• Một số nền tảng xây dựng cũ đang đối mặt với vấn đề nợ kỹ thuật (technical debt), giao diện chưa thực sự tối ưu cho trải nghiệm người dùng hiện đại (Mobile-first).')
add_para('• Việc ứng dụng các kiến trúc mới để tách biệt rõ ràng giữa Frontend và Backend nhằm tăng tốc độ tải trang đôi khi chưa đồng bộ, dẫn đến trải nghiệm chưa mượt mà.')

add_heading('2.2 Tình hình nghiên cứu ngoài nước', level=2)
add_para('Trên thế giới, các nền tảng như Amazon, ASOS hay Zara là điển hình cho việc ứng dụng công nghệ Microservices và các thuật toán gợi ý sản phẩm thông minh để giữ chân khách hàng. Việc học hỏi các chuẩn thiết kế (Design Patterns) từ các hệ thống này giúp xây dựng ứng dụng dễ bảo trì và mở rộng.')
add_para('Xu hướng:', bold=True)
add_para('• Các hệ thống này không chỉ dừng lại ở việc đăng tin mà còn tích hợp mạnh mẽ các công nghệ gợi ý (Recommendation System), phân tích dữ liệu lớn và tối ưu hóa trải nghiệm người dùng bằng các Framework Frontend hiện đại (React, Vue, Angular).')
add_para('Bài học kinh nghiệm:', bold=True)
add_para('• Việc nghiên cứu các hệ thống nước ngoài giúp sinh viên học hỏi được cách tổ chức kiến trúc hệ thống bài bản (Microservices/Monolith), đảm bảo tính ổn định khi có lượng truy cập lớn trong các đợt khuyến mãi.')
add_para('• Hiểu rõ quy trình xử lý nghiệp vụ bán hàng chuyên nghiệp và tầm quan trọng của việc áp dụng các chuẩn thiết kế (Design Patterns) để hệ thống dễ dàng bảo trì và mở rộng quy mô kinh doanh.')

add_heading('2.3 Tên đề tài, tính thời sự và tầm quan trọng của đề tài', level=2)
add_para('Tên đề tài: XÂY DỰNG ỨNG DỤNG WEB BÁN QUẦN ÁO', bold=True)
add_para('Tính thời sự:', bold=True)
add_para('• Sự chuyển dịch mạnh mẽ sang các nền tảng web hiện đại (Single Page Application, Server Side Rendering) đang là xu hướng tất yếu.')
add_para('• Nhu cầu tuyển dụng nhân sự IT am hiểu cả Backend (Node.js/Express) và Frontend (React/Vite) đang rất cao. Đề tài trực tiếp đáp ứng yêu cầu thực tế của thị trường lao động trong lĩnh vực thương mại điện tử hiện nay.')
add_para('Tầm quan trọng:', bold=True)
add_para('• Giúp sinh viên hệ thống hóa lý thuyết để tạo ra một sản phẩm bán hàng thực tế có thể vận hành được.')
add_para('• Việc làm chủ mô hình 3 lớp (Controller — Service — Repository) và công nghệ Full-stack JavaScript là nền tảng vững chắc để sinh viên phát triển các hệ thống phức tạp hơn trong tương lai, đồng thời cung cấp giải pháp mua sắm trực tuyến hiệu quả với giao diện thân thiện cho người dùng.')

doc.add_page_break()

# ════════════════════════════════════════════════════════════════
# PHẦN III
# ════════════════════════════════════════════════════════════════
add_heading('PHẦN III: NỘI DUNG VÀ PHƯƠNG PHÁP NGHIÊN CỨU', level=1)

add_heading('3.1 Địa điểm và thời gian nghiên cứu', level=2)
add_para('• Địa điểm: Công ty Cổ phần CN và TNMT Thành Nam.')
add_para('• Thời gian: Dự kiến 12 tuần.')

add_heading('3.2 Nội dung nghiên cứu', level=2)
add_para('1. Nghiên cứu lý thuyết:', bold=True)
add_para('   • Tìm hiểu về kiến trúc ứng dụng web và Mô hình 3 lớp (3-Layer Architecture).')
add_para('   • Nghiên cứu công nghệ Node.js (Express) và ReactJS (Vite).')
add_para('   • Nghiên cứu về thiết kế cơ sở dữ liệu quan hệ với SQL Server.')

add_para('2. Phân tích và thiết kế hệ thống:', bold=True)
add_para('   • Khảo sát và phân tích yêu cầu nghiệp vụ của hệ thống bán quần áo.')
add_para('   • Vẽ các biểu đồ Use Case, biểu đồ lớp (Class Diagram), biểu đồ tuần tự (Sequence Diagram).')
add_para('   • Thiết kế cơ sở dữ liệu (ERD) cho các thực thể chính: Sản phẩm, Người dùng, Đơn hàng, Giỏ hàng.')

add_para('3. Xây dựng ứng dụng:', bold=True)
add_para('   • Thiết kế Backend: Xây dựng các API theo chuẩn RESTful, tổ chức code theo 3 tầng:')
add_para('       - Repository Layer: Tương tác trực tiếp với CSDL.')
add_para('       - Service Layer: Chứa các logic xử lý nghiệp vụ chính.')
add_para('       - Controller Layer: Xử lý các HTTP request và trả về response.')
add_para('   • Thiết kế Frontend: Xây dựng giao diện người dùng (UI) tương thích với máy tính và điện thoại.')
add_para('   • Tích hợp: Kết nối Frontend và Backend, kết nối API và xử lý luồng thanh toán (VNPAY/COD).')

add_para('4. Kiểm thử:', bold=True)
add_para('   • Kiểm thử chức năng và kiểm thử luồng nghiệp vụ.')

add_heading('3.3 Phương pháp nghiên cứu', level=2)
for it in [
    'Phương pháp nghiên cứu lý luận: Đọc tài liệu lý thuyết về Node.js, Express, ReactJS, SQL Server, các bài viết kỹ thuật trên MDN, react.dev, các khóa học trực tuyến.',
    'Phương pháp nghiên cứu thực nghiệm: Khảo sát các website thời trang thực tế (Coolmate, Canifa, Routine) để xác định các yêu cầu chức năng và phi chức năng cần có.',
    'Phương pháp chuyên gia: Tham vấn ý kiến giảng viên hướng dẫn ThS. Vũ Thị Lưu để xác định mô hình kiến trúc, lựa chọn công nghệ, phương pháp thiết kế và kiểm thử.',
    'Phương pháp phát triển lặp (Iterative): Triển khai theo các sprint nhỏ, sau mỗi sprint có demo và đánh giá để điều chỉnh kịp thời.',
]:
    add_para('• ' + it)

doc.add_page_break()

# ════════════════════════════════════════════════════════════════
# PHẦN IV: KẾT QUẢ VÀ THẢO LUẬN
# ════════════════════════════════════════════════════════════════
add_heading('PHẦN IV: KẾT QUẢ VÀ THẢO LUẬN', level=1)

add_heading('4.1 Tổng quan lý thuyết', level=2)

add_heading('4.1.1 HTML', level=3)
add_para('HTML (HyperText Markup Language) là ngôn ngữ đánh dấu siêu văn bản tiêu chuẩn để tạo các trang web. HTML mô tả cấu trúc của trang web bằng các phần tử (element), được biểu diễn bởi các thẻ (tag). Trong dự án này, HTML5 được sử dụng để xây dựng nền tảng cấu trúc cho toàn bộ giao diện, kết hợp với JSX trong React để tạo nên các component có thể tái sử dụng.')

add_heading('4.1.2 CSS', level=3)
add_para('CSS (Cascading Style Sheets) là ngôn ngữ định kiểu được dùng để mô tả cách trình bày các tài liệu HTML. Dự án sử dụng Tailwind CSS — một utility-first CSS framework — thay vì viết CSS thuần. Tailwind cung cấp các class tiện ích như flex, grid, text-xl, bg-black, hover:bg-gray-800… giúp tăng tốc quá trình phát triển giao diện và đảm bảo tính nhất quán trong design system.')

add_heading('4.1.3 ReactJS & Vite', level=3)
add_para('ReactJS là thư viện JavaScript mã nguồn mở do Meta phát triển, dùng để xây dựng giao diện người dùng dựa trên các component. Vite là một build tool thế hệ mới, sử dụng ES Modules native trong quá trình phát triển và Rollup để build production, mang lại tốc độ khởi động và hot-reload cực nhanh.')
add_para('Những ưu điểm của ReactJS + Vite trong dự án:')
for it in [
    'Component-based: Toàn bộ UI được chia nhỏ thành các component tái sử dụng (Header, ProductCard, CartDrawer…).',
    'Virtual DOM: Tối ưu hiệu năng render, chỉ cập nhật những phần thay đổi.',
    'Hot Module Replacement: Sửa code và thấy thay đổi ngay lập tức mà không mất state.',
    'Hệ sinh thái phong phú: React Router (định tuyến), TanStack Query (data fetching), Zustand (state management).',
    'Mô hình SPA (Single Page Application): trải nghiệm mượt mà, không reload toàn trang khi điều hướng.',
]:
    add_para('• ' + it)

add_heading('4.1.4 Node.js & Express', level=3)
add_para('Node.js là môi trường runtime JavaScript phía server, được xây dựng trên V8 engine của Chrome. Express.js là framework web tối giản và linh hoạt cho Node.js, cung cấp các tính năng mạnh mẽ cho ứng dụng web và API.')
add_para('Trong dự án, Express được tổ chức theo kiến trúc phân lớp (3-Layer Architecture):')
for it in [
    'Routes: Định nghĩa các endpoint API (/api/products, /api/orders, /api/payment…).',
    'Controllers: Xử lý request/response, gọi đến service tương ứng.',
    'Services: Chứa business logic (kiểm tra tồn kho, tính tổng tiền, tạo URL VNPAY…).',
    'Repositories: Tương tác với SQL Server thông qua các thư viện driver.',
    'Middlewares: Xác thực JWT, kiểm tra quyền admin, xử lý upload file (Multer).',
]:
    add_para('• ' + it)

add_heading('4.1.5 SQL Server', level=3)
add_para('Microsoft SQL Server là hệ quản trị cơ sở dữ liệu quan hệ (RDBMS) do Microsoft phát triển, hỗ trợ chuẩn SQL, có hiệu năng cao, tính bảo mật và độ tin cậy hàng đầu. SQL Server được sử dụng rộng rãi trong các hệ thống doanh nghiệp với khả năng xử lý khối lượng dữ liệu lớn, hỗ trợ giao dịch (transaction) tuân thủ chuẩn ACID.')
add_para('Dự án sử dụng SQL Server để lưu trữ toàn bộ dữ liệu nghiệp vụ: tài khoản người dùng, sản phẩm (với mảng colors lưu dưới dạng chuỗi JSON chứa các mã HEX), đơn hàng, chi tiết đơn hàng, đánh giá và lịch sử thanh toán. Các truy vấn được tối ưu bằng index trên các cột thường được tìm kiếm như category, subcategory, user_id.')

add_heading('4.1.6 Tailwind CSS', level=3)
add_para('Tailwind CSS là một utility-first CSS framework cho phép viết CSS trực tiếp trong HTML/JSX thông qua các class tiện ích nhỏ. Khác với Bootstrap (cung cấp component dựng sẵn), Tailwind cung cấp các "khối xây dựng" (building blocks) giúp lập trình viên tự do tạo design tùy chỉnh mà không bị gò bó.')
add_para('Dự án áp dụng design tokens của Tailwind kết hợp với palette màu lấy cảm hứng từ Coolmate: đen primary (#1a1a1a), đỏ accent (#e63946), nền trắng và xám nhạt. Hệ thống breakpoints sm/md/lg/xl đảm bảo responsive trên mọi thiết bị.')

add_heading('4.1.7 Zustand', level=3)
add_para('Zustand là một thư viện quản lý state cho React với API cực kỳ đơn giản, không cần Provider, không cần boilerplate như Redux. Zustand được dùng trong dự án để quản lý hai store chính: useCartStore (giỏ hàng — sản phẩm, số lượng, mở/đóng drawer) và useAuthStore (xác thực — token, thông tin user, modal đăng nhập). State được persist vào localStorage để duy trì giỏ hàng giữa các phiên truy cập.')

add_heading('4.2 Phân tích hệ thống', level=2)

add_heading('4.2.1 Đặc tả yêu cầu chức năng', level=3)
add_para('Bảng 1: Danh sách các chức năng chính', italic=True)

# Bảng chức năng
tbl2 = doc.add_table(rows=1, cols=3)
tbl2.style = 'Table Grid'
hdr = tbl2.rows[0].cells
hdr[0].text = 'Vai trò người dùng'
hdr[1].text = 'Nhóm chức năng'
hdr[2].text = 'Mô tả chi tiết'
chuc_nang = [
    ('Khách (Guest)', 'Xem & Tìm kiếm', 'Xem danh sách sản phẩm có phân trang, lọc theo danh mục/màu/size/giá, xem chi tiết sản phẩm.'),
    ('', 'Tài khoản', 'Đăng ký tài khoản mới với vai trò Khách hàng.'),
    ('Khách hàng', 'Quản lý tài khoản', 'Đăng nhập, đăng xuất, đổi mật khẩu, cập nhật thông tin cá nhân.'),
    ('', 'Giỏ hàng', 'Thêm/sửa/xóa sản phẩm trong giỏ, chọn màu/size/số lượng.'),
    ('', 'Đặt hàng', 'Checkout với thông tin giao hàng, chọn thanh toán COD hoặc VNPAY.'),
    ('', 'Theo dõi đơn', 'Xem lịch sử đơn hàng, theo dõi trạng thái, yêu cầu hoàn tiền.'),
    ('', 'Đánh giá', 'Đánh giá sản phẩm đã mua (rating 1–5 sao + comment).'),
    ('Quản trị viên', 'Quản lý sản phẩm', 'CRUD sản phẩm, upload nhiều ảnh, chọn màu bằng Color Picker (HEX).'),
    ('', 'Quản lý đơn hàng', 'Xem danh sách, duyệt đơn, hoàn thành, hủy đơn (tự động hoàn kho).'),
    ('', 'Hoàn tiền', 'Duyệt/từ chối yêu cầu hoàn tiền, tự động nhập kho khi duyệt.'),
    ('', 'Thống kê', 'Dashboard tổng doanh thu, số đơn, tồn kho, sản phẩm sắp hết.'),
]
for vt, nh, mt in chuc_nang:
    row = tbl2.add_row().cells
    row[0].text, row[1].text, row[2].text = vt, nh, mt
style_table(tbl2, 12)

add_para('')
add_para('Đặc tả chi tiết các use case quan trọng:', bold=True)

usecases = [
    ('Use case 1: Xem danh sách sản phẩm (F1.1)', [
        ('ID', 'F1.1'),
        ('Actor', 'Guest, Khách hàng, Admin'),
        ('Mô tả', 'Cho phép bất kỳ người dùng nào cũng có thể xem danh sách các sản phẩm đang được bán trên hệ thống. Kết quả trả về theo dạng grid với phân trang và bộ lọc.'),
        ('Điều kiện tiên quyết', 'Không có.'),
        ('Luồng chính', '1. Người dùng truy cập trang chủ hoặc trang danh sách. 2. Frontend gửi GET /api/products. 3. Backend truy vấn SQL Server và trả về danh sách. 4. Frontend hiển thị grid sản phẩm với ProductCard.'),
        ('Đầu vào', 'Tùy chọn: query params category, subcategory, page, size.'),
        ('Đầu ra', 'JSON gồm mảng products và metadata phân trang.'),
    ]),
    ('Use case 2: Thêm vào giỏ hàng (F2.2.1)', [
        ('ID', 'F2.2.1'),
        ('Actor', 'Khách (Guest), Khách hàng'),
        ('Mô tả', 'Cho phép người dùng thêm sản phẩm vào giỏ hàng kèm chọn màu sắc, kích cỡ và số lượng. Giỏ hàng được lưu vào localStorage thông qua Zustand persist.'),
        ('Điều kiện tiên quyết', 'Sản phẩm tồn tại và còn hàng.'),
        ('Luồng chính', '1. User vào trang chi tiết sản phẩm. 2. Chọn màu (Color Picker — mã HEX), chọn size, chọn số lượng. 3. Click "Thêm vào giỏ". 4. Zustand cập nhật state và persist. 5. CartDrawer mở ra hiển thị sản phẩm vừa thêm.'),
        ('Đầu vào', 'productId, selectedColor (HEX), selectedSize, quantity.'),
        ('Đầu ra', 'Giỏ hàng được cập nhật, drawer mở ra.'),
    ]),
    ('Use case 3: Đặt hàng & Thanh toán VNPAY (F2.2.2)', [
        ('ID', 'F2.2.2'),
        ('Actor', 'Khách hàng đã đăng nhập'),
        ('Mô tả', 'Cho phép khách hàng đặt hàng và thanh toán qua cổng VNPAY hoặc COD. Sau khi đặt hàng thành công, hệ thống trừ tồn kho và tạo bản ghi trong bảng orders.'),
        ('Điều kiện tiên quyết', 'Người dùng đã đăng nhập, giỏ hàng không rỗng.'),
        ('Luồng chính', '1. Khách hàng vào trang Checkout, điền thông tin giao hàng. 2. Chọn phương thức (COD/VNPAY). 3. Click "Đặt hàng". 4. Backend tạo bản ghi order với status=Pending. 5. Nếu VNPAY: backend sinh URL thanh toán có chữ ký HMAC-SHA512 và redirect. 6. Sau khi thanh toán, VNPAY callback về backend xác minh chữ ký và cập nhật status=Confirmed.'),
        ('Đầu vào', 'shippingAddress, paymentMethod, items.'),
        ('Đầu ra', 'orderId và URL chuyển hướng (nếu VNPAY).'),
    ]),
    ('Use case 4: Quản lý sản phẩm với Color Picker (F3.1.1)', [
        ('ID', 'F3.1.1'),
        ('Actor', 'Quản trị viên'),
        ('Mô tả', 'Cho phép Admin thêm/sửa/xóa sản phẩm. Đặc biệt, phần chọn màu sản phẩm được thiết kế lại với Color Picker (HEX) cho phép Admin chọn vô số màu thay vì giới hạn trong vài màu cố định.'),
        ('Điều kiện tiên quyết', 'Đã đăng nhập với vai trò Admin (token JWT có role=admin).'),
        ('Luồng chính', '1. Admin vào tab "Quản lý sản phẩm" → click "Thêm sản phẩm mới". 2. Nhập tên, giá, danh mục, size, mô tả. 3. Tại phần "Màu sắc": chọn màu trên input type=color → click "Thêm màu này" → mã HEX được thêm vào mảng form.colors (kiểm tra trùng lặp). 4. Click vào hình tròn màu để xóa. 5. Submit form → backend lưu mảng colors dưới dạng JSON string vào SQL Server.'),
        ('Đầu vào', 'name, price, category, subcategory, sizes[], colors[] (mảng HEX), images[].'),
        ('Đầu ra', 'Sản phẩm mới được tạo trong CSDL.'),
    ]),
    ('Use case 5: Yêu cầu hoàn tiền (F2.2.4 & F3.1.3)', [
        ('ID', 'F2.2.4 & F3.1.3'),
        ('Actor', 'Khách hàng (yêu cầu) — Admin (xử lý)'),
        ('Mô tả', 'Khách hàng có thể yêu cầu hoàn tiền cho đơn hàng đã hoàn thành. Admin xem danh sách yêu cầu, có thể duyệt (tự động nhập kho) hoặc từ chối.'),
        ('Điều kiện tiên quyết', 'Đơn hàng có status=Completed.'),
        ('Luồng chính', '1. Khách hàng vào "Lịch sử đơn" → chọn đơn → click "Yêu cầu hoàn tiền" → nhập lý do. 2. Status đơn chuyển thành Refund_Pending. 3. Admin vào tab "Yêu cầu hoàn tiền", xem lý do. 4. Click "Duyệt" → status=Refunded, tự động cộng số lượng vào kho. Hoặc "Từ chối" → status quay lại Completed.'),
        ('Đầu vào', 'orderId, refund_reason.'),
        ('Đầu ra', 'Trạng thái đơn được cập nhật, kho được hoàn (nếu duyệt).'),
    ]),
]

for title, fields in usecases:
    add_para(title, bold=True)
    for k, v in fields:
        add_para(f'   • {k}: {v}')
    add_para('')

add_heading('4.2.2 Đặc tả yêu cầu phi chức năng', level=3)
non_func = [
    ('Bảo mật', 'Mật khẩu được hash bằng bcrypt với salt rounds = 10. Xác thực tất cả các API cần quyền bằng JWT, lưu token trong header Authorization. Validate đầu vào phía server để ngăn SQL Injection và XSS. Chữ ký VNPAY dùng HMAC-SHA512 đảm bảo giao dịch không bị giả mạo.'),
    ('Hiệu năng', 'API trả về kết quả trong dưới 300ms với cơ sở dữ liệu có dưới 10.000 sản phẩm. Frontend lazy load các section dưới fold, dùng Skeleton loading thay vì spinner toàn trang.'),
    ('Khả năng mở rộng', 'Kiến trúc 3 lớp Controller-Service-Repository giúp dễ dàng bổ sung tính năng. Có thể horizontal scale backend bằng cách deploy nhiều instance phía sau load balancer.'),
    ('Khả năng tương thích', 'Giao diện responsive trên mọi kích thước từ 375px (iPhone SE) đến 1920px (desktop FHD). Kiểm thử trên Chrome, Firefox, Safari, Edge phiên bản mới nhất.'),
    ('Khả năng bảo trì', 'Codebase chia rõ ràng frontend/backend, tuân thủ ESLint và Prettier. Mỗi component chỉ làm một việc (Single Responsibility Principle).'),
]
for k, v in non_func:
    add_para(k + ': ', bold=True)
    add_para(v)

doc.add_page_break()

add_heading('4.3 Phân tích thiết kế hệ thống', level=2)

add_heading('4.3.1 Biểu đồ Use Case', level=3)
add_para('Hệ thống có hai actor chính: Khách hàng (bao gồm Guest và Customer đã đăng nhập) và Quản trị viên (Admin).')
add_para('Khách hàng có các use case: Xem sản phẩm, Tìm kiếm, Thêm vào giỏ, Đăng ký/Đăng nhập, Đặt hàng, Thanh toán, Xem lịch sử đơn, Đánh giá sản phẩm, Yêu cầu hoàn tiền.')
add_para('Quản trị viên có các use case: Quản lý sản phẩm (CRUD với Color Picker), Quản lý đơn hàng (duyệt/hủy/hoàn thành), Quản lý hoàn tiền (duyệt/từ chối), Xem dashboard thống kê.')
add_para('[Hình 1: Biểu đồ Use Case chức năng Khách hàng]', italic=True)
add_para('[Hình 2: Biểu đồ Use Case chức năng Quản trị viên]', italic=True)

add_heading('4.3.2 Biểu đồ tuần tự', level=3)
add_para('Biểu đồ tuần tự chức năng Đăng nhập:', bold=True)
add_para('1. User nhập email + password trên LoginForm. 2. Frontend POST /api/auth/login. 3. Backend tìm user theo email, verify password bằng bcrypt. 4. Nếu hợp lệ, sinh JWT chứa userId + role và trả về. 5. Frontend lưu token vào Zustand store và localStorage. 6. Redirect tới trang chủ.')
add_para('[Hình 3: Biểu đồ tuần tự Đăng nhập]', italic=True)

add_para('Biểu đồ tuần tự chức năng Đặt hàng:', bold=True)
add_para('1. User vào trang Checkout, điền thông tin. 2. Click "Đặt hàng" → POST /api/orders với items + shippingInfo. 3. Backend bắt đầu transaction: kiểm tra tồn kho, tính tổng tiền, INSERT vào bảng orders và order_items, UPDATE stock. 4. Commit transaction. 5. Trả về orderId. 6. Frontend xóa giỏ hàng và redirect đến trang xác nhận.')
add_para('[Hình 4: Biểu đồ tuần tự Đặt hàng]', italic=True)

add_para('Biểu đồ tuần tự chức năng Thanh toán VNPAY:', bold=True)
add_para('1. User chọn VNPAY → Backend tạo URL thanh toán: ghép các tham số (vnp_Amount, vnp_TxnRef, vnp_OrderInfo…) → ký HMAC-SHA512 → trả về URL. 2. Frontend redirect tới VNPAY sandbox. 3. User nhập thông tin thẻ và xác nhận. 4. VNPAY callback về backend với kết quả + chữ ký. 5. Backend xác minh chữ ký, nếu hợp lệ và vnp_ResponseCode=00 → cập nhật order status=Confirmed, lưu giao dịch vào bảng payments. 6. Redirect user về trang PaymentResult.')
add_para('[Hình 5: Biểu đồ tuần tự Thanh toán VNPAY]', italic=True)

add_heading('4.3.3 Thiết kế cơ sở dữ liệu', level=3)
add_para('Cơ sở dữ liệu SQL Server gồm 6 bảng chính: users, products, orders, order_items, reviews, payments. Quan hệ chính:')
for it in [
    'users 1—N orders (một user có nhiều đơn hàng).',
    'orders 1—N order_items (một đơn có nhiều sản phẩm).',
    'products 1—N order_items (một sản phẩm xuất hiện trong nhiều đơn).',
    'products 1—N reviews (một sản phẩm có nhiều đánh giá).',
    'orders 1—1 payments (mỗi đơn có một giao dịch thanh toán).',
]:
    add_para('• ' + it)

add_para('')
add_para('Bảng 2: Cấu trúc bảng users', italic=True)
tbl3 = doc.add_table(rows=1, cols=3)
tbl3.style = 'Table Grid'
h = tbl3.rows[0].cells
h[0].text, h[1].text, h[2].text = 'Tên cột', 'Kiểu dữ liệu', 'Mô tả'
users_cols = [
    ('id', 'INT IDENTITY PK', 'Khóa chính'),
    ('name', 'NVARCHAR(100)', 'Họ tên người dùng'),
    ('email', 'VARCHAR(150) UNIQUE', 'Email đăng nhập'),
    ('password', 'VARCHAR(255)', 'Mật khẩu đã hash bằng bcrypt'),
    ('phone', 'VARCHAR(20)', 'Số điện thoại'),
    ('address', 'NVARCHAR(MAX)', 'Địa chỉ giao hàng'),
    ('role', 'VARCHAR(20)', 'Vai trò: user / admin'),
    ('created_at', 'DATETIME2', 'Thời gian tạo'),
]
for c in users_cols:
    row = tbl3.add_row().cells
    row[0].text, row[1].text, row[2].text = c
style_table(tbl3, 12)

add_para('')
add_para('Bảng 3: Cấu trúc bảng products', italic=True)
tbl4 = doc.add_table(rows=1, cols=3)
tbl4.style = 'Table Grid'
h = tbl4.rows[0].cells
h[0].text, h[1].text, h[2].text = 'Tên cột', 'Kiểu dữ liệu', 'Mô tả'
prod_cols = [
    ('id', 'INT IDENTITY PK', 'Khóa chính'),
    ('name', 'NVARCHAR(255)', 'Tên sản phẩm'),
    ('price', 'DECIMAL(12,2)', 'Giá sản phẩm (VNĐ)'),
    ('description', 'NVARCHAR(MAX)', 'Mô tả chi tiết'),
    ('image_url', 'VARCHAR(500)', 'Ảnh đại diện chính'),
    ('images', 'NVARCHAR(MAX)', 'Mảng URL ảnh phụ (chuỗi JSON)'),
    ('stock', 'INT', 'Số lượng tồn kho'),
    ('category', 'VARCHAR(50)', 'Danh mục: nam/nu/the-thao/phu-kien'),
    ('subcategory', 'VARCHAR(50)', 'Danh mục con (ao-thun, quan-jogger…)'),
    ('sizes', 'NVARCHAR(255)', 'Mảng size (chuỗi JSON)'),
    ('colors', 'NVARCHAR(MAX)', 'Mảng mã HEX (chuỗi JSON)'),
    ('created_at', 'DATETIME2', 'Thời gian tạo'),
]
for c in prod_cols:
    row = tbl4.add_row().cells
    row[0].text, row[1].text, row[2].text = c
style_table(tbl4, 12)

add_para('')
add_para('Bảng 4: Cấu trúc bảng orders', italic=True)
tbl5 = doc.add_table(rows=1, cols=3)
tbl5.style = 'Table Grid'
h = tbl5.rows[0].cells
h[0].text, h[1].text, h[2].text = 'Tên cột', 'Kiểu dữ liệu', 'Mô tả'
ord_cols = [
    ('id', 'INT IDENTITY PK', 'Khóa chính'),
    ('user_id', 'INT FK → users(id)', 'Người đặt'),
    ('total_amount', 'DECIMAL(12,2)', 'Tổng tiền đơn'),
    ('status', 'VARCHAR(30)', 'Pending/Confirmed/Completed/Cancelled/Refund_Pending/Refunded'),
    ('payment_method', 'VARCHAR(20)', 'COD hoặc VNPAY'),
    ('shipping_address', 'NVARCHAR(MAX)', 'Địa chỉ giao hàng'),
    ('refund_reason', 'NVARCHAR(MAX)', 'Lý do hoàn tiền (nếu có)'),
    ('created_at', 'DATETIME2', 'Thời gian đặt'),
]
for c in ord_cols:
    row = tbl5.add_row().cells
    row[0].text, row[1].text, row[2].text = c
style_table(tbl5, 12)

doc.add_page_break()

add_heading('4.4 Kết quả xây dựng chương trình', level=2)
add_para('Sau quá trình thiết kế và lập trình, nhóm 06 đã xây dựng hoàn chỉnh website bán quần áo gồm phần frontend (ReactJS + Vite) và backend (Node.js + Express + SQL Server). Dưới đây là mô tả các trang chức năng tiêu biểu.')

add_heading('4.4.1 Trang chủ', level=3)
add_para('Trang chủ là điểm đến đầu tiên của khách hàng, thiết kế theo phong cách thương mại điện tử hiện đại với các thành phần: Announcement bar (thông báo khuyến mãi, freeship), Hero banner slider, Grid danh mục (Nam/Nữ/Thể thao/Phụ kiện), Section sản phẩm nổi bật, Trust badges (đổi trả 60 ngày, freeship, hàng chính hãng) và Footer đầy đủ thông tin liên hệ.')
add_para('[Hình 6: Giao diện trang chủ]', italic=True)

add_heading('4.4.2 Trang danh sách sản phẩm', level=3)
add_para('Hiển thị grid sản phẩm theo danh mục với các tính năng: lọc theo danh mục con, kích cỡ, màu sắc, khoảng giá; sắp xếp theo giá tăng/giảm hoặc mới nhất; phân trang. Mỗi ProductCard hiển thị ảnh, tên, giá và badge SALE (nếu có).')
add_para('[Hình 7: Giao diện danh sách sản phẩm]', italic=True)

add_heading('4.4.3 Trang chi tiết sản phẩm', level=3)
add_para('Trang chi tiết được chia thành các section:')
for it in [
    'Gallery ảnh: ảnh chính lớn + thumbnail (tối đa 5 ảnh).',
    'Thông tin sản phẩm: tên, giá, đánh giá trung bình, mô tả ngắn.',
    'Chọn màu sắc: hiển thị các swatch tròn theo mã HEX của sản phẩm. Khi chọn màu, label hiển thị mã HEX và một ô màu nhỏ minh họa.',
    'Chọn kích cỡ: các nút S/M/L/XL/XXL, có liên kết "Hướng dẫn chọn size".',
    'Nút "Thêm vào giỏ" và "Mua ngay".',
    'Section "Mô tả chi tiết" + 4 icon đặc tính (Thoáng khí, Khử mùi, Thấm hút, Thân thiện).',
    'Section đánh giá: hiển thị rating trung bình + phân phối sao + form gửi đánh giá + danh sách review.',
    'Section "Gợi ý cho bạn": 4 sản phẩm liên quan ngẫu nhiên.',
]:
    add_para('• ' + it)
add_para('[Hình 8: Giao diện chi tiết sản phẩm]', italic=True)

add_heading('4.4.4 Trang quản lý sản phẩm với Color Picker (Admin)', level=3)
add_para('Đây là một trong những cải tiến nổi bật của hệ thống. Thay vì danh sách màu cố định (Đen, Trắng, Navy…), giao diện thêm/sửa sản phẩm cung cấp:')
for it in [
    'Một input type="color" để Admin chọn vô số mã HEX bằng pipette.',
    'Hiển thị mã HEX hiện tại (font monospace) bên cạnh input.',
    'Nút "Thêm màu này" để đẩy mã HEX vào mảng form.colors (chống trùng).',
    'Danh sách swatch tròn render từ mảng colors, click vào swatch để xóa (có overlay icon X khi hover).',
    'Hiển thị placeholder "Chưa có màu nào — chọn màu rồi nhấn Thêm màu này" khi mảng rỗng.',
]:
    add_para('• ' + it)
add_para('Mảng colors được lưu vào SQL Server dưới dạng chuỗi JSON (ví dụ ["#e63946","#1d3557","#f5f5f5"]). Frontend ProductDetail.jsx parse mảng này và áp trực tiếp vào style.backgroundColor — không cần map từ tên sang HEX nữa.')
add_para('[Hình 9: Giao diện chọn màu sắc bằng Color Picker (Admin)]', italic=True)

add_heading('4.4.5 Trang đăng ký / đăng nhập', level=3)
add_para('Form đăng ký yêu cầu: họ tên, email (unique), mật khẩu (min 6 ký tự), số điện thoại. Form đăng nhập có "Quên mật khẩu" gửi email reset link. Sau khi đăng nhập, JWT được lưu vào Zustand store và localStorage để tự động xác thực ở các phiên sau.')
add_para('[Hình 10: Giao diện đăng ký / đăng nhập]', italic=True)

add_heading('4.4.6 Giỏ hàng & Checkout', level=3)
add_para('Giỏ hàng thiết kế theo dạng side drawer trượt từ phải sang, không rời trang hiện tại. Cho phép cập nhật số lượng (+/−), xóa sản phẩm và xem tổng tiền real-time. Trang Checkout có form điền thông tin giao hàng + chọn phương thức (COD/VNPAY) + tóm tắt đơn hàng bên phải.')
add_para('[Hình 11: Giao diện giỏ hàng]', italic=True)
add_para('[Hình 12: Giao diện checkout]', italic=True)

add_heading('4.4.7 Thanh toán VNPAY', level=3)
add_para('Khi khách hàng chọn VNPAY, backend sinh URL thanh toán có chữ ký HMAC-SHA512 và redirect tới sandbox VNPAY (sandbox.vnpayment.vn). Tại đây khách hàng nhập thông tin thẻ test, sau khi xác nhận VNPAY callback về backend với kết quả. Backend xác minh chữ ký, cập nhật trạng thái đơn và redirect về trang PaymentResult hiển thị kết quả thành công/thất bại.')
add_para('[Hình 13: Giao diện cổng thanh toán VNPAY]', italic=True)

add_heading('4.4.8 Trang tài khoản cá nhân', level=3)
add_para('Khách hàng có thể xem và cập nhật thông tin cá nhân, đổi mật khẩu, xem lịch sử đơn hàng (kèm trạng thái và nút "Yêu cầu hoàn tiền" cho đơn đã hoàn thành), xem các sản phẩm trong wishlist.')
add_para('[Hình 14: Giao diện trang tài khoản cá nhân]', italic=True)

add_heading('4.4.9 Trang quản trị (Admin Dashboard)', level=3)
add_para('Dashboard chia thành 4 tab:')
for it in [
    'Thống kê: tổng doanh thu, số đơn hàng, tổng tồn kho, danh sách 5 đơn gần đây và 5 sản phẩm sắp hết hàng.',
    'Quản lý sản phẩm: bảng danh sách + nút Thêm/Sửa/Xóa, modal form với Color Picker.',
    'Lịch sử đơn hàng: bảng tất cả đơn, có nút Duyệt/Hủy cho đơn Pending, Hoàn thành/Hủy cho đơn Confirmed.',
    'Yêu cầu hoàn tiền: danh sách yêu cầu Refund_Pending kèm lý do, nút Duyệt (tự động nhập kho) hoặc Từ chối.',
]:
    add_para('• ' + it)
add_para('[Hình 15: Giao diện Dashboard quản trị]', italic=True)
add_para('[Hình 16: Giao diện quản lý sản phẩm]', italic=True)
add_para('[Hình 17: Giao diện quản lý đơn hàng]', italic=True)
add_para('[Hình 18: Giao diện quản lý hoàn tiền]', italic=True)

doc.add_page_break()

# ════════════════════════════════════════════════════════════════
# 4.5 — TÍNH NĂNG NÂNG CAO BỔ SUNG
# ════════════════════════════════════════════════════════════════
add_heading('4.5 Các tính năng nâng cao đã bổ sung', level=2)
add_para('Sau khi hoàn thành các chức năng cốt lõi, nhóm 06 đã phát triển thêm một số tính năng nâng cao nhằm nâng cao trải nghiệm khách hàng và sự linh hoạt của hệ thống quản trị. Các tính năng này được thiết kế bám sát mô hình kinh doanh của các sàn thương mại điện tử thời trang hiện đại (Coolmate, YODY, Routine).')

# 4.5.1
add_heading('4.5.1 Quản lý màu sắc bằng Color Picker (HEX)', level=3)
add_para('Trước đây, danh sách màu sản phẩm bị giới hạn trong vài tên cố định (Đen, Trắng, Navy, Olive…) khiến quản trị viên khó cập nhật khi sản phẩm thời trang thường có rất nhiều sắc thái. Nhóm đã cải tiến giao diện thêm/sửa sản phẩm trong trang Admin để quản trị viên có thể:')
for it in [
    'Mở Color Picker (input type="color") chọn vô số mã màu HEX bằng pipette.',
    'Hiển thị mã HEX live (font monospace) bên cạnh ô chọn để dễ sao chép.',
    'Nhấn nút "Thêm màu này" để đẩy mã HEX vào mảng colors của sản phẩm — hệ thống tự kiểm tra trùng lặp.',
    'Xóa màu bằng cách click trực tiếp vào hình tròn swatch (có overlay icon "X" khi hover).',
]:
    add_para('• ' + it)
add_para('Mảng màu được lưu vào SQL Server dưới dạng chuỗi JSON (ví dụ ["#e63946","#1d3557","#f5f5f5"]). Trang chi tiết sản phẩm parse mảng này và áp trực tiếp vào style.backgroundColor — không cần map từ tên sang HEX nữa.')

# 4.5.2
add_heading('4.5.2 Hiển thị tên màu tiếng Việt thông minh', level=3)
add_para('Khi người dùng chọn một màu trên trang chi tiết sản phẩm, hệ thống ban đầu hiển thị mã HEX (ví dụ #D03939) — không thân thiện với khách hàng phổ thông. Nhóm đã xây dựng helper hexToVietnameseName(hex) chuyển HEX → tên màu tiếng Việt bằng cách phân tích không gian màu HSL (Hue, Saturation, Lightness):')
for it in [
    'Vô sắc: phân loại theo Lightness — Đen (L<12), Trắng (L>92 & S<15), Xám (S<12).',
    'Trường hợp đặc biệt: Nâu (vùng cam-vàng tối), Kem (vùng vàng sáng nhạt), Xanh navy (xanh dương rất tối).',
    'Theo Hue: Đỏ, Cam, Vàng, Xanh lá, Xanh ngọc, Xanh dương, Tím, Hồng.',
]:
    add_para('• ' + it)
add_para('Helper được áp dụng nhất quán tại 4 nơi: trang chi tiết sản phẩm, side cart, trang checkout và lịch sử đơn hàng — đảm bảo trải nghiệm thống nhất. Dữ liệu trong CSDL không thay đổi (vẫn lưu HEX), đây thuần là cải tiến hiển thị phía client.')

# 4.5.3
add_heading('4.5.3 Chức năng giảm giá sản phẩm', level=3)
add_para('Bảng Products được bổ sung cột discount_percent (INT, 0-100, mặc định 0). Quản trị viên có thể:')
for it in [
    'Nhập % giảm giá cho từng sản phẩm trong form thêm/sửa, có preview "Giá sau giảm" cập nhật trực tiếp.',
    'Xem bảng admin với badge "-X%" và giá gạch ngang hiển thị giá gốc bên cạnh giá đã giảm.',
]:
    add_para('• ' + it)
add_para('Phía khách hàng:')
for it in [
    'Trang chi tiết sản phẩm hiển thị giá đỏ (sale) + giá gạch ngang + badge "-X%".',
    'Khi thêm vào giỏ, giá đã giảm được đẩy vào cart store để tính chính xác tổng tiền.',
    'Bảng admin tự động đồng bộ.',
]:
    add_para('• ' + it)
add_para('Endpoint mới: GET /api/products/discounted — trả về toàn bộ sản phẩm có discount_percent > 0.')

# 4.5.4
add_heading('4.5.4 Trang "Sản phẩm mới" (NEW) với bộ lọc nâng cao', level=3)
add_para('Khi người dùng click vào nút "NEW" trên thanh điều hướng, hệ thống chuyển đến trang /new hiển thị 30 sản phẩm mới nhất được thêm vào hệ thống (sắp xếp theo created_at DESC). Mỗi sản phẩm có badge "MỚI" và hiển thị ngày đăng.')
add_para('Bộ lọc tích hợp giống trang danh mục NAM:')
for it in [
    'Sidebar "Danh mục": Tất cả / Nam / Nữ / Thể thao / Phụ kiện.',
    'Sidebar "Khoảng giá": 5 mức (Tất cả, Dưới 200K, 200-400K, 400-600K, Trên 600K).',
    'Dropdown "Sắp xếp": Mới nhất / Giá tăng / Giá giảm.',
    'Mobile: nút "Bộ lọc" mở overlay drawer trượt từ trái.',
]:
    add_para('• ' + it)
add_para('Trạng thái lọc đồng bộ qua URL query params (?cat=nam&price=2&sort=newest) để có thể chia sẻ link hoặc bookmark. Việc lọc/sắp xếp dùng useMemo phía client — không round-trip mỗi lần đổi filter, mượt mà hơn.')
add_para('Endpoint mới: GET /api/products/recent?limit=30.')

# 4.5.5
add_heading('4.5.5 Trang khuyến mãi (SALE) với bộ lọc', level=3)
add_para('Trang /sale tổng hợp tất cả sản phẩm đang được áp dụng giảm giá thông qua chức năng giảm giá ở mục 4.5.3. Mỗi card hiển thị:')
for it in [
    'Badge đỏ "-X%" góc trên trái.',
    'Giá khuyến mãi (đỏ, in đậm).',
    'Giá gốc (xám, gạch ngang).',
    'Dòng "Tiết kiệm Y đ" với màu xanh lá để khuyến khích mua.',
]:
    add_para('• ' + it)
add_para('Bộ lọc tương tự trang NEW, nhưng có thêm tùy chọn sắp xếp đặc biệt:')
for it in [
    'Giảm nhiều nhất (mặc định) — voucher có % cao nhất hiện trên đầu.',
    'Giá tăng dần / Giá giảm dần — so sánh theo giá đã áp khuyến mãi.',
    'Mới nhất.',
]:
    add_para('• ' + it)
add_para('Khoảng giá lọc dựa trên giá sau khi giảm để khách dễ tìm sản phẩm trong tầm ngân sách.')

# 4.5.6
add_heading('4.5.6 Hệ thống Voucher (mã giảm giá)', level=3)
add_para('Đây là tính năng phức tạp nhất được nhóm bổ sung, tái tạo cơ chế "ví voucher" của các sàn TMĐT lớn như Shopee, Lazada. Hệ thống được thiết kế 2 bảng:', bold=False)
for it in [
    '[Vouchers] — định nghĩa voucher (code unique, mô tả, loại giảm percent/fixed, giá trị, đơn tối thiểu, trần giảm cho voucher %, số lượt tối đa, đã dùng, công khai/cá nhân, hạn sử dụng).',
    '[UserVouchers] — liên kết user ↔ voucher với status (available/used), claimed_at, used_at, used_in_order_id. Constraint UNIQUE(user_id, voucher_id) đảm bảo mỗi user chỉ thu thập 1 lần.',
]:
    add_para('• ' + it)
add_para('Bảng Orders được thêm 2 cột: voucher_code (VARCHAR 20) và discount_amount (INT) để lưu lại voucher đã dùng cho từng đơn.')

add_para('Quy trình hoàn chỉnh:', bold=True)
for it in [
    'Admin tạo voucher: tab "Quản lý Voucher" trong dashboard — modal form với đầy đủ trường (mã, mô tả, loại giảm, giá trị, đơn tối thiểu, trần giảm chỉ áp cho voucher %, số lượt, hạn sử dụng).',
    'Voucher hiển thị trên trang chi tiết sản phẩm: section "VOUCHER CÓ THỂ THU THẬP" với phong cách phiếu mua hàng (border dashed, màu cam-vàng) — mỗi voucher có nút "Thu thập".',
    'Click "Thu thập": hệ thống tạo bản ghi UserVoucher cho user. Nút đổi thành "Đã có" với icon check. Nếu chưa đăng nhập, modal đăng nhập tự động mở.',
    'Ví voucher trong Profile: tab mới "Ví voucher" hiển thị tất cả voucher của user, chia 2 nhóm "Có thể dùng" và "Đã dùng / Hết hạn". Mỗi voucher có nút copy code thuận tiện.',
    'Áp voucher khi checkout: ô nhập mã có nút "Áp dụng" — backend validate (thuộc user, chưa dùng, chưa hết hạn, đủ đơn tối thiểu) rồi tính discount. Hiển thị dòng "-Y đ" xanh lá trong tóm tắt.',
    'Sau khi đặt hàng thành công: hệ thống đánh dấu UserVoucher.status = "used", tăng Vouchers.used_count, lưu voucher_code và discount_amount vào Orders.',
]:
    add_para('• ' + it)
add_para('Endpoint mới:')
for it in [
    'GET    /api/vouchers/public           — voucher công khai cho trang sản phẩm.',
    'POST   /api/vouchers/:id/claim        — user thu thập (auth).',
    'GET    /api/vouchers/my               — ví voucher (auth).',
    'POST   /api/vouchers/validate         — kiểm tra & tính giảm khi checkout (auth).',
    'GET / POST / DELETE /api/vouchers     — admin CRUD.',
]:
    add_para('• ' + it)

# 4.5.7
add_heading('4.5.7 Voucher hoàn tiền tự động kèm email', level=3)
add_para('Đây là điểm sáng tạo nhất của hệ thống. Khi admin duyệt yêu cầu hoàn tiền của một đơn hàng, thay vì hoàn tiền mặt qua tài khoản (phức tạp về thanh toán), hệ thống tự động:')
for it in [
    'Sinh mã voucher 12 ký tự ngẫu nhiên gồm chữ thường (a-z), chữ in hoa (A-Z) và số (0-9) — không gian mã 62¹² ≈ 3.2×10²¹ giá trị, gần như không thể trùng.',
    'Tạo bản ghi Vouchers với discount_type="fixed", discount_value = đúng số tiền hoàn của đơn, max_uses=1, is_public=0 (cá nhân), expires_at = sau 90 ngày.',
    'Gán voucher vào ví của khách hàng (UserVouchers).',
    'Gửi email HTML đẹp mắt đến địa chỉ email của khách (cùng template phong cách với email xác nhận đơn hàng), nội dung gồm: lời chào, số tiền hoàn, mã voucher hiển thị nổi bật trong khung dashed cam-vàng, hạn sử dụng, hướng dẫn dùng.',
]:
    add_para('• ' + it)
add_para('Khách hàng có thể dùng voucher hoàn tiền ngay tại trang checkout cho đơn kế tiếp — vừa giữ chân khách hàng, vừa đơn giản hóa quy trình hoàn tiền cho doanh nghiệp.')
add_para('Helper sinh code unique sẽ retry tối đa 5 lần khi đụng (xác suất cực thấp), đảm bảo tính an toàn.')

# 4.5.8
add_heading('4.5.8 Cấu hình API URL bằng biến môi trường', level=3)
add_para('Trong giai đoạn phát triển ban đầu, mọi lời gọi API trên frontend đều hardcode chuỗi http://localhost:5000/api. Cách viết này chạy mượt trong môi trường dev nhưng tạo ra rào cản lớn khi triển khai thực tế: nếu link backend đổi thành https://api.hihi-shop.com khi deploy, lập trình viên phải tìm và sửa từng file một — vừa tốn công, vừa dễ bỏ sót.')
add_para('Để giải quyết, nhóm áp dụng nguyên tắc của 12-Factor App (Config trong môi trường, không hardcode trong code) bằng các bước sau:')
for it in [
    'Tạo file [.env] và [.env.example] ở thư mục gốc frontend, định nghĩa biến VITE_API_URL=http://localhost:5000/api. Biến này tuân thủ chuẩn của Vite — chỉ các biến bắt đầu bằng VITE_ mới được expose ra client (giúp tránh lộ secret).',
    'Tạo helper [src/utils/api.js] export hằng số API_URL = import.meta.env.VITE_API_URL với fallback localhost cho dev tiện.',
    'Refactor toàn bộ 12 file frontend đang hardcode → import API_URL từ utils/api.js. Mọi fetch giờ dùng `${API_URL}/products` thay vì chuỗi cứng.',
    'File [.env] đã có trong .gitignore — chỉ commit [.env.example] làm template để dev khác clone về biết cần config gì.',
]:
    add_para('• ' + it)
add_para('Lợi ích thực tế khi deploy:')
for it in [
    'Production trên Vercel/Netlify: chỉ cần set biến VITE_API_URL trong dashboard → build lại → mọi nơi tự lấy URL mới, không sửa 1 dòng code.',
    'Có thể chạy đồng thời nhiều môi trường (dev/staging/prod) chỉ bằng 3 file .env khác nhau.',
    'Vite inline trực tiếp giá trị biến vào bundle JS lúc build — hiệu năng giống hệt hardcode nhưng linh hoạt hơn nhiều.',
    'Backend (Node.js/Express) đã làm đúng từ trước với process.env.FRONTEND_URL, nay frontend đồng bộ với backend về cách quản lý cấu hình.',
]:
    add_para('• ' + it)

# 4.5.9
add_heading('4.5.9 Đăng nhập bằng tài khoản Google (OAuth 2.0)', level=3)
add_para('Trước đây người dùng chỉ có thể đăng ký/đăng nhập bằng email và mật khẩu — quy trình tốn thời gian, dễ quên mật khẩu, đồng thời không tận dụng được hệ sinh thái xác thực sẵn có của Google. Nhóm bổ sung chức năng "Đăng nhập một chạm" qua Google OAuth 2.0 thông qua thư viện chính thức Google Identity Services (GIS) để cải thiện trải nghiệm người dùng và tăng tỉ lệ chuyển đổi đăng ký.')
add_para('Quy trình kỹ thuật được thiết kế theo mô hình ID Token Verification:')
for it in [
    'Frontend: Khi người dùng nhấn nút Google trong modal đăng nhập, helper [src/utils/googleAuth.js] tự động tải script GIS từ accounts.google.com/gsi/client (chỉ tải 1 lần, có cache), khởi tạo client với VITE_GOOGLE_CLIENT_ID, sau đó gọi google.accounts.id.prompt() để mở popup chọn tài khoản Google.',
    'Backend: Endpoint POST /api/auth/google nhận credential (ID Token JWT) từ frontend, dùng OAuth2Client.verifyIdToken() của thư viện google-auth-library để xác thực chữ ký và audience. Nếu token hợp lệ, hệ thống lấy ra email + name từ payload đã verify.',
    'Tự động tạo tài khoản: Nếu email chưa tồn tại trong bảng Users, hệ thống insert user mới với role mặc định "user" + sinh password ngẫu nhiên đã băm bcrypt (user không bao giờ dùng trực tiếp). Nếu đã tồn tại, hệ thống đăng nhập trực tiếp — kể cả với user đã từng đăng ký bằng email/password trước đó (gộp tài khoản theo email).',
    'Cấp JWT: Backend ký token JWT nội bộ (cùng thuật toán với /login thông thường) trả về cho client kèm thông tin user. Frontend gọi useAuthStore.login() lưu vào localStorage — từ thời điểm này luồng phía sau giống hệt đăng nhập truyền thống.',
]:
    add_para('• ' + it)
add_para('Một thử thách thực tế nhóm gặp phải: khi người dùng vô tình tắt popup Google trước khi chọn tài khoản, frontend bị "treo" ở trạng thái ĐANG ĐĂNG NHẬP do GIS không phát ra callback. Nhóm xử lý bằng kỹ thuật theo dõi sự kiện blur/focus trên window: khi popup mở thì window mất focus; khi popup đóng (do user tắt hoặc do đăng nhập xong) thì window lấy lại focus. Sau focus 1.5 giây mà credential vẫn chưa về thì coi như user đã huỷ — Promise reject với cờ err.cancelled = true để AuthModal âm thầm thoát loading mà không hiện toast lỗi.')
add_para('Lợi ích đạt được:')
for it in [
    'Người dùng chỉ cần 2 click để có tài khoản, không cần nhập email/họ tên/mật khẩu — giảm rào cản đăng ký xuống gần như bằng 0.',
    'Bảo mật cao hơn so với password tự đặt: Google chịu trách nhiệm xác thực 2FA, phát hiện đăng nhập bất thường, chống brute-force.',
    'Không phải lưu hay quản lý mật khẩu Google — backend chỉ lưu hash password ngẫu nhiên làm placeholder, đáp ràng buộc NOT NULL của cột password mà không tạo rủi ro lộ dữ liệu.',
    'Cấu hình tách biệt theo 12-Factor: GOOGLE_CLIENT_ID khai báo ở backend/.env, VITE_GOOGLE_CLIENT_ID ở frontend/.env. Khi deploy chỉ cần đổi origin trong Google Cloud Console là chạy ngay.',
    'Mở rộng dễ dàng: cùng kiến trúc này có thể bổ sung Facebook, Apple, GitHub login trong tương lai mà không phải refactor luồng đăng nhập hiện tại.',
]:
    add_para('• ' + it)

doc.add_page_break()

# ════════════════════════════════════════════════════════════════
# PHẦN V: KẾ HOẠCH VÀ KẾT QUẢ ĐẠT ĐƯỢC
# ════════════════════════════════════════════════════════════════
add_heading('PHẦN V: KẾ HOẠCH VÀ KẾT QUẢ ĐẠT ĐƯỢC', level=1)
add_para('Toàn bộ kỳ thực tập kéo dài 12 tuần, được nhóm 06 chia nhỏ thành các giai đoạn cụ thể như sau:')
add_para('')

tbl_plan = doc.add_table(rows=1, cols=3)
tbl_plan.style = 'Table Grid'
h = tbl_plan.rows[0].cells
h[0].text, h[1].text, h[2].text = 'Tuần', 'Nội dung công việc', 'Kết quả dự kiến'
plan_rows = [
    ('1 – 2', 'Làm tài liệu đặc tả yêu cầu, thiết kế CSDL, chức năng đăng nhập / đăng ký, cập nhật thông tin người dùng.', 'Hoàn thành tài liệu đặc tả, thiết kế xong cơ sở dữ liệu và các giao diện xác thực người dùng.'),
    ('3 – 4', 'Xây dựng trang chủ; Hiển thị danh mục sản phẩm; Chi tiết sản phẩm.', 'Người dùng có thể xem danh sách sản phẩm theo loại, tìm kiếm và xem thông tin chi tiết từng sản phẩm.'),
    ('5 – 7', 'Xây dựng Giỏ hàng; Chức năng Đặt hàng; Quản lý trạng thái đơn hàng.', 'Khách hàng có thể thêm sản phẩm vào giỏ, thực hiện thanh toán và theo dõi tiến độ giao hàng.'),
    ('8 – 9', 'Chức năng Admin: Quản lý kho hàng, Quản lý đơn hàng; Tìm kiếm/Lọc sản phẩm.', 'Cho phép quản trị viên dễ dàng thêm mới sản phẩm, cập nhật tồn kho và xử lý đơn hàng của khách.'),
    ('10 – 11', 'Kiểm thử và fix bug.', 'Kiểm thử chương trình và sửa lỗi nếu có.'),
    ('12', 'Hoàn thành tài liệu báo cáo thực tập.', 'Hoàn thành báo cáo TTCN, slide bảo vệ và sản phẩm demo.'),
]
for tn, nd, kq in plan_rows:
    row = tbl_plan.add_row().cells
    row[0].text, row[1].text, row[2].text = tn, nd, kq
style_table(tbl_plan, 12)

doc.add_page_break()

# ════════════════════════════════════════════════════════════════
# PHẦN VI: TỔNG KẾT
# ════════════════════════════════════════════════════════════════
add_heading('PHẦN VI: TỔNG KẾT KẾT QUẢ THỰC TẬP', level=1)

add_heading('6.1 Kết luận', level=2)
add_para('Sau 12 tuần thực tập tại Công ty Cổ phần CN và TNMT Thành Nam dưới sự hướng dẫn của ThS. Vũ Thị Lưu, nhóm 06 đã hoàn thành các mục tiêu đề ra cho đề tài "Xây dựng ứng dụng web bán quần áo". Hệ thống đã được triển khai thành công với đầy đủ các luồng nghiệp vụ chính: duyệt sản phẩm, đặt hàng, thanh toán VNPAY/COD, quản trị toàn diện, đánh giá sản phẩm và yêu cầu hoàn tiền.')
add_para('Đặc biệt, nhóm đã cải tiến chức năng quản lý màu sắc sản phẩm — thay vì danh sách màu cố định, hệ thống cho phép Admin chọn vô số mã HEX thông qua Color Picker, giúp linh hoạt hơn rất nhiều khi quản lý các sản phẩm thời trang đa sắc thái. Mảng màu được lưu dưới dạng chuỗi JSON trong SQL Server và parse trực tiếp ra HEX khi hiển thị trên trang chi tiết sản phẩm.')

add_heading('6.2 Kiến thức và kỹ năng', level=2)
add_para('Qua quá trình thực tập, các thành viên nhóm 06 đã tích lũy được:')
for it in [
    'Kiến thức về phát triển full-stack với ReactJS + Node.js + SQL Server.',
    'Kỹ năng thiết kế REST API tuân theo chuẩn, phân lớp Controller-Service-Repository (3-Layer Architecture).',
    'Kỹ năng quản lý state phía client với Zustand, persist vào localStorage.',
    'Kinh nghiệm tích hợp cổng thanh toán VNPAY thực tế (sinh chữ ký HMAC, callback verify).',
    'Kỹ năng thiết kế UI/UX theo phong cách thương mại điện tử hiện đại với Tailwind CSS.',
    'Kỹ năng làm việc nhóm 5 người: chia task qua GitHub Issues, code review qua Pull Request, giải quyết conflict.',
    'Kỹ năng debug, kiểm thử thủ công và viết tài liệu kỹ thuật.',
]:
    add_para('• ' + it)

add_heading('6.3 Những trải nghiệm thực tế', level=2)
add_para('Trong thời gian thực tập tại Công ty Cổ phần CN và TNMT Thành Nam, nhóm đã được tham gia vào quy trình phát triển phần mềm chuyên nghiệp: daily standup, sprint planning, code review, deploy CI/CD. Đây là những trải nghiệm rất quý báu giúp nhóm hiểu được cách một dự án thực tế được tổ chức và vận hành, khác biệt thế nào so với các bài tập lớn ở trường.')
add_para('Một số khó khăn đã gặp và cách giải quyết:')
for it in [
    'Tích hợp VNPAY ban đầu gặp lỗi sai chữ ký do sắp xếp tham số không đúng thứ tự alphabet — giải quyết bằng cách đọc kỹ tài liệu VNPAY và sort các tham số trước khi ký.',
    'State giỏ hàng bị reset khi reload — giải quyết bằng zustand/middleware persist.',
    'Upload nhiều ảnh sản phẩm — sử dụng Multer với option upload.array().',
    'Xử lý hoàn kho khi hủy đơn — dùng SQL Server transaction để đảm bảo atomicity.',
]:
    add_para('• ' + it)

add_heading('6.4 Đề xuất cải tiến và phát triển', level=2)
for it in [
    'Tích hợp thêm cổng thanh toán MoMo, ZaloPay để đa dạng lựa chọn cho khách hàng.',
    'Thêm hệ thống điểm thành viên (Bronze/Silver/Gold) với ưu đãi tăng dần.',
    'Tích hợp thuật toán gợi ý sản phẩm dựa trên lịch sử mua hàng (collaborative filtering).',
    'Triển khai Algolia/Meilisearch để hỗ trợ tìm kiếm full-text với gợi ý autocomplete.',
    'Thêm chatbot hỗ trợ khách hàng tự động bằng OpenAI API.',
    'Phát triển ứng dụng mobile native (React Native) dùng chung backend.',
]:
    add_para('• ' + it)

add_heading('6.5 Những mục tiêu tiếp theo', level=2)
add_para('Trong thời gian tới, nhóm sẽ tiếp tục:')
for it in [
    'Hoàn thiện các tính năng còn thiếu (wishlist, mã giảm giá, tính phí ship theo địa chỉ).',
    'Viết unit test và integration test bằng Jest + Supertest để đảm bảo chất lượng code.',
    'Triển khai production trên Vercel (frontend) và Railway (backend).',
    'Học sâu hơn về DevOps: Docker, GitHub Actions, monitoring với Grafana.',
]:
    add_para('• ' + it)

doc.add_page_break()

# ════════════════════════════════════════════════════════════════
# PHẦN VII: TÀI LIỆU THAM KHẢO
# ════════════════════════════════════════════════════════════════
add_heading('PHẦN VII: TÀI LIỆU THAM KHẢO', level=1)
refs = [
    '[1] Sách Lập trình Java 1, 2 — ThS. Trần Trung Hiếu.',
    '[2] Giáo trình Lập trình Web hiện đại (Node.js & ReactJS).',
    '[3] Tài liệu chính thức của Node.js — https://nodejs.org',
    '[4] Tài liệu chính thức của ReactJS — https://react.dev',
    '[5] Tài liệu hướng dẫn sử dụng Microsoft SQL Server.',
    '[6] Khóa học Fullstack JavaScript (Node.js, Express, React) trên các nền tảng học trực tuyến như Udemy, F8 hoặc HowKteam.',
    '[7] Trang tra cứu kỹ thuật lập trình W3Schools — https://w3schools.com',
    '[8] Tài liệu Express.js — https://expressjs.com',
    '[9] Tài liệu Vite — https://vitejs.dev',
    '[10] Tài liệu Tailwind CSS — https://tailwindcss.com/docs',
    '[11] Tài liệu Zustand — https://zustand-demo.pmnd.rs',
    '[12] VNPAY API documentation — https://sandbox.vnpayment.vn/apis/docs/',
    '[13] JWT.io — https://jwt.io/introduction',
    '[14] MDN Web Docs — https://developer.mozilla.org',
]
for r in refs:
    add_para(r)

doc.add_page_break()

# Trang ký
add_para('')
add_para('')
tbl_sign = doc.add_table(rows=2, cols=2)
hdr = tbl_sign.rows[0].cells
r1 = tbl_sign.rows[0].cells
r1[0].text = 'Giảng viên hướng dẫn'
r1[1].text = 'Sinh viên thực hiện'
r2 = tbl_sign.rows[1].cells
r2[0].text = '(Ký và ghi rõ họ tên)'
r2[1].text = '(Ký và ghi rõ họ tên)'
for r in tbl_sign.rows:
    for c in r.cells:
        for p in c.paragraphs:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for run in p.runs:
                run.font.name = 'Times New Roman'
                run.font.size = Pt(13)
                if 'Giảng viên' in run.text or 'Sinh viên' in run.text:
                    run.bold = True
                else:
                    run.italic = True

# ════════════════════════════════════════════════════════════════
# Lưu file
# ════════════════════════════════════════════════════════════════
import os, time
time_mod = time  # alias for clarity
target = r'c:\ttcn\123\baocaonhom6.docx'
tmp = r'c:\ttcn\123\_baocaonhom6_tmp_' + str(int(time.time())) + '.docx'
doc.save(tmp)
# Try to replace target
for attempt in range(5):
    try:
        if os.path.exists(target):
            os.remove(target)
        os.rename(tmp, target)
        print('OK — đã lưu', target)
        break
    except PermissionError:
        time.sleep(1)
else:
    print('WARN — file', target, 'đang bị khóa, đã lưu tạm vào', tmp)
