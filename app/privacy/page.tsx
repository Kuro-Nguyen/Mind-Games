import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { termlyHtml } from './termly-content'

export default function PrivacyPolicyPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-8 flex items-center gap-4">
        <Link href="/settings" className="flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="mr-1 size-4" />
          Back to Settings
        </Link>
      </div>

      <article className="prose prose-sm md:prose-base dark:prose-invert max-w-none">
        <h2>Tóm Tắt Chính Sách (Vietnamese Summary)</h2>
        <p>Chào mừng bạn đến với Mind Games! Dưới đây là tóm tắt các quyền lợi cơ bản của bạn:</p>
        <ul>
          <li><strong>Thu thập dữ liệu:</strong> Chúng tôi chỉ lưu trữ thông tin cơ bản (Email, Tên hiển thị, Lịch sử chơi) thông qua Firebase để phục vụ tính năng nhiều người chơi (Multiplayer).</li>
          <li><strong>Bảo mật:</strong> Dữ liệu của bạn được dùng để vận hành game và tuyệt đối <strong>không</strong> bị bán cho bất kỳ bên thứ ba nào.</li>
          <li><strong>Quyền kiểm soát:</strong> Bạn có toàn quyền yêu cầu xem, chỉnh sửa hoặc xóa vĩnh viễn dữ liệu tài khoản bằng cách gửi email trực tiếp đến <strong>nguyenharrykhoa29@gmail.com</strong>.</li>
        </ul>
        <p><em>(Lưu ý: Toàn văn bản pháp lý chính thức bằng tiếng Anh được cung cấp bởi Termly nằm ở bên dưới).</em></p>
        
        <hr className="my-8 border-border" />
        
        {/* Full Official Termly Policy */}
        <div dangerouslySetInnerHTML={{ __html: termlyHtml }} />
      </article>
    </div>
  )
}
