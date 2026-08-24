export const dictionaries = {
  en: {
    settings: {
      title: 'Settings',
      backToHome: 'Back to Home',
      appearance: 'Appearance & Localization',
      themeTitle: 'Theme',
      themeDesc: 'Select your preferred color theme.',
      languageTitle: 'Language',
      languageDesc: 'Choose the language for the interface.',
      gameplay: 'Gameplay',
      autoValidateTitle: 'Auto-validate moves',
      autoValidateDesc: 'Instantly highlight errors when playing puzzles.',
      account: 'Account Management',
      changePasswordTitle: 'Change Password',
      changePasswordDesc: 'Update your login password securely.',
      deleteAccountTitle: 'Delete Account',
      deleteAccountDesc: 'Permanently remove your account and all data.',
      changePasswordBtn: 'Change Password',
      deleteAccountBtn: 'Delete Account',
      cancel: 'Cancel',
      savePassword: 'Save Password',
      updating: 'Updating...',
      deleting: 'Deleting...',
      newPassword: 'New Password',
      deleteConfirmTitle: 'Are you absolutely sure?',
      deleteConfirmDesc: 'This action cannot be undone. This will permanently delete your account, wipe all game statistics, and remove your data from our servers.',
      deleteYes: 'Yes, delete my account'
    },
    profile: {
      backToHome: 'Back to Home',
      editProfile: 'Edit Profile',
      gameStats: 'Game Stats',
      matchesPlayed: 'Matches Played',
      pvpWinRate: 'PvP Win Rate',
      bestTime: 'Best Time',
      recentMatches: 'Recent Matches',
      game: 'Game',
      mode: 'Mode',
      result: 'Result',
      opponent: 'Opponent',
      date: 'Date',
      noMatches: 'No recent matches found. Start playing to build your stats!',
      na: 'N/A'
    },
    radar: {
      cognitiveProfile: 'Cognitive Profile',
      logic: 'Logic',
      math: 'Math',
      spatial: 'Spatial',
      observation: 'Observation',
      speed: 'Speed',
      memory: 'Memory'
    },
    skills: {
      logic: 'Logic',
      math: 'Math',
      spatial: 'Spatial',
      observation: 'Observation',
      speed: 'Speed'
    }
  },
  vi: {
    settings: {
      title: 'Cài đặt',
      backToHome: 'Về trang chủ',
      appearance: 'Giao diện & Ngôn ngữ',
      themeTitle: 'Giao diện',
      themeDesc: 'Chọn chủ đề màu sắc yêu thích của bạn.',
      languageTitle: 'Ngôn ngữ',
      languageDesc: 'Chọn ngôn ngữ cho giao diện.',
      gameplay: 'Lối chơi',
      autoValidateTitle: 'Tự động kiểm tra lỗi',
      autoValidateDesc: 'Lập tức làm nổi bật lỗi khi chơi giải đố.',
      account: 'Quản lý tài khoản',
      changePasswordTitle: 'Đổi mật khẩu',
      changePasswordDesc: 'Cập nhật mật khẩu đăng nhập an toàn.',
      deleteAccountTitle: 'Xóa tài khoản',
      deleteAccountDesc: 'Xóa vĩnh viễn tài khoản và tất cả dữ liệu.',
      changePasswordBtn: 'Đổi mật khẩu',
      deleteAccountBtn: 'Xóa tài khoản',
      cancel: 'Hủy',
      savePassword: 'Lưu mật khẩu',
      updating: 'Đang cập nhật...',
      deleting: 'Đang xóa...',
      newPassword: 'Mật khẩu mới',
      deleteConfirmTitle: 'Bạn có chắc chắn không?',
      deleteConfirmDesc: 'Hành động này không thể hoàn tác. Nó sẽ xóa vĩnh viễn tài khoản của bạn, xóa tất cả thống kê trò chơi và xóa dữ liệu khỏi máy chủ.',
      deleteYes: 'Có, xóa tài khoản của tôi'
    },
    profile: {
      backToHome: 'Về trang chủ',
      editProfile: 'Sửa hồ sơ',
      gameStats: 'Thống kê',
      matchesPlayed: 'Số trận đã chơi',
      pvpWinRate: 'Tỉ lệ thắng PvP',
      bestTime: 'Thời gian tốt nhất',
      recentMatches: 'Các trận gần đây',
      game: 'Trò chơi',
      mode: 'Chế độ',
      result: 'Kết quả',
      opponent: 'Đối thủ',
      date: 'Ngày',
      noMatches: 'Chưa có trận nào. Hãy bắt đầu chơi để xây dựng thống kê!',
      na: 'N/A'
    },
    radar: {
      cognitiveProfile: 'Hồ sơ nhận thức',
      logic: 'Logic',
      math: 'Tính toán',
      spatial: 'Không gian',
      observation: 'Quan sát',
      speed: 'Tốc độ',
      memory: 'Trí nhớ'
    },
    skills: {
      logic: 'Logic',
      math: 'Toán học',
      spatial: 'Không gian',
      observation: 'Quan sát',
      speed: 'Tốc độ'
    }
  }
}

export type Locale = keyof typeof dictionaries
