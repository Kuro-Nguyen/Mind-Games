import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function TermsOfServicePage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <div className="mb-8 flex items-center gap-4">
        <Link href="/settings" className="flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="mr-1 size-4" />
          Back to Settings
        </Link>
      </div>

      <div className="prose prose-invert max-w-none mt-8">
        <h2>Điều Khoản Dịch Vụ (Vietnamese)</h2>
        <ul>
          <li><strong>Môi trường trò chơi:</strong> Mind Games hướng tới một cộng đồng giải đố công bằng và trí tuệ. Bất kỳ hành vi sử dụng phần mềm can thiệp (hack/cheat) hoặc quấy rối người chơi khác đều có thể dẫn đến việc khóa tài khoản.</li>
          <li><strong>Chi phí & Vật phẩm ảo:</strong> Dịch vụ trò chơi hiện tại được cung cấp hoàn toàn miễn phí. Trong tương lai, nền tảng có thể ra mắt các tính năng mua sắm vật phẩm ảo. Các vật phẩm này chỉ mang tính chất trang trí thẩm mỹ, hoàn toàn không ảnh hưởng đến tính công bằng của các ván đấu.</li>
          <li><strong>Miễn trừ trách nhiệm:</strong> Trò chơi được cung cấp ở trạng thái "nguyên bản". Chúng tôi sẽ nỗ lực tối đa để duy trì máy chủ ổn định, nhưng không chịu trách nhiệm cho các trường hợp gián đoạn kết nối do lỗi mạng từ phía người dùng.</li>
        </ul>

        <hr className="my-8 border-border" />

        <h2>Terms of Service (English)</h2>
        <ul>
          <li><strong>Fair Play Environment:</strong> Mind Games aims to provide a fair and intellectual puzzle community. Any use of third-party cheats, exploits, or harassment towards other players in the lobby may result in an account ban.</li>
          <li><strong>Costs & Virtual Items:</strong> The core game services are currently provided 100% free of charge. In the future, the platform may introduce virtual cosmetic items. These items are purely cosmetic and will not affect gameplay fairness.</li>
          <li><strong>Disclaimer:</strong> The game is provided "as is". While we strive for maximum server stability, we are not responsible for connection drops or interruptions caused by the user's local network during a match.</li>
        </ul>
      </div>
    </div>
  )
}
