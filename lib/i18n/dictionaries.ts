export type Locale = 'en' | 'vi';

export const dictionaries = {
  en: {
    common: {
      language: 'Language',
      english: 'English',
      vietnamese: 'Tiếng Việt',
      loading: 'Loading...',
    },
    game: {
      newGame: 'New Game',
      reset: 'Reset',
      pause: 'Pause',
      resume: 'Resume',
      newRandomGame: 'New Random Game',
      notes: 'Notes',
    },
    solo: {
      backToCatalog: 'Back to Catalog',
      autoSaving: 'Auto-saving',
      tools: 'Tools',
      input: 'Input',
      gamePaused: 'Game paused',
      puzzleComplete: 'Puzzle Complete!',
      gameOver: 'Game Over!',
      timeElapsed: 'Time elapsed',
      nextRandomGame: 'Next random game',
      newGameWithId: 'New {game}',
      resumingSession: 'Resuming your last session…',
      generatingPuzzle: 'Generating puzzle…',
      resetConfirmTitle: 'Reset your progress?',
      resetConfirmDesc: 'This will clear all your current progress and cannot be undone.',
      resetConfirmYes: 'Yes, reset',
      resetConfirmNo: 'Cancel',
      footerDesc: 'Mind Games — a distraction-free arena for logic.',
    },
    lobby: {
      catalogTitle: 'Game Catalog',
      catalogSubtitle: 'Select a puzzle to start your journey.',
      chooseArena: 'CHOOSE YOUR ARENA',
      trainMind: 'Train your mind. Outthink the rest.',
      heroDesc: 'A focused, distraction-free space for logic puzzles. Pick a mode, choose your challenge, and let the deduction begin.',
      warmUp: 'WARM-UP',
      private: 'PRIVATE',
      soloPractice: 'Solo Practice',
      soloDesc: 'Sharpen skills at your own pace, no pressure.',
      playFriends: 'Play with Friends',
      playFriendsDesc: 'Invite friends and set your own rules.',
      haveInvite: 'Have an invite code?',
      enterCode: "Enter a 6-character room code to join a friend's lobby.",
      roomCode: 'Enter Room Code',
      joinRoom: 'Join',
      createRoom: 'Create Room',
      back: 'Back',
      difficulty: {
        easy: 'Easy',
        medium: 'Medium',
        hard: 'Hard',
        extreme: 'Extreme',
      },
      games: {
        minesweeper: 'Deduce the safe path through the minefield.',
        sudoku: 'Fill the grid, one to nine, no repeats.',
        'water-sort': 'Sort colored water into the tubes until each tube holds only one color.',
        shikaku: 'Carve the grid into perfect rectangles.',
        kakuro: 'Cross-sum logic for the number-minded.',
        queens: 'Place your queens so no one can attack.',
        pipes: 'Connect the system to let the flow run free.',
        binairo: 'Fill the grid following strict neighbor rules.',
        bridges: 'Link the islands into one network.',
        futoshiki: 'Fill the grid under inequality constraints.',
        'light-up': 'Place bulbs to illuminate all white cells without shining on each other.',
        'shift-maze': 'Slide rows and columns to form a continuous path from start to end.',
        'tents-and-trees': 'Place tents next to trees without any tents touching each other.',
      },
    },
    room: {
      privateRoom: "PRIVATE ROOM",
      customRoomLobby: "Custom Room Lobby",
      setupDesc: "Set the rules, invite a challenger, and start the match once both minds are ready.",
      roomSetup: "Room Setup",
      configureRules: "Configure the rules of your match",
      playerRoster: "Player Roster",
      rosterDesc: "Two minds enter, one prevails",
      matchFormat: "MATCH FORMAT",
      bestOf: "Best of {n}",
      timeLimit: "TIME LIMIT",
      unlimited: "Unlimited",
      gamesInRotation: "GAMES IN ROTATION",
      selected: "{n} selected",
      host: "Host",
      rank: "Rank: {rank}",
      emptySlot: "Empty Slot",
      waitingOpponent: "Waiting for opponent to join...",
      copyInvite: "Copy Invite Link",
      notReady: "Not Ready",
      ready: "Ready",
      readyUp: "Ready Up",
      readyWaitingHost: "Ready (Waiting for Host)",
      readyWaitingGuest: "Ready (Waiting for Guest)",
      startMatch: "Start Match",
      hostWillStart: "Host will start the match when both are ready"
    },
    pvp: {
      you: "You",
      opponent: "Opponent",
      wins: "WINS",
      timeLeft: "TIME LEFT",
      round: "ROUND {n}",
      opponentSolving: "Opponent is solving...",
      blindRace: "BLIND RACE",
      roundOver: "ROUND OVER",
      matchOver: "MATCH OVER",
      victory: "Victory",
      defeat: "Defeat",
      solvedFirst: "You solved it first — well played!",
      opponentFaster: "Your opponent was faster this time.",
      time: "TIME",
      returnHome: "Return to Home",
      readyNextRound: "Ready for Next Round",
      rematch: "Rematch",
      waitingOpponent: "Waiting for opponent..."
    },
    tips: {
      minesweeper: "Tip: Left click to reveal, right click to flag a mine.",
      shikaku: "Tip: Drag from a number to create a rectangle that contains exactly that many cells. Every cell must belong to exactly one rectangle, and every rectangle must contain exactly one number.",
      waterSort: "Tip: Pour liquid from one tube to another. A tube can only receive liquid if it's empty, or if its top color matches the one you are pouring and it has enough space.",
      kakuro: "Tip: Fill the white cells with digits 1-9 so that the sum in each contiguous run matches the given clue. No digit can repeat within a single sum.",
      queens: "Tip: Place exactly {n} queens so that no two queens touch each other, even diagonally.",
      pipes: "Tip: Rotate the pipes to connect them all into a single closed network. There should be no open ends anywhere.",
      binairo: "Tip: Fill the grid with both shapes. No more than two identical shapes can be adjacent. '=' means same shape, 'x' means different.",
      bridges: "Tip: Click an island to select it, then click a neighboring island to add a bridge. Click the same pair again to cycle: 1 bridge → 2 bridges → remove.",
      futoshiki: "Tip: Fill each row and column with unique digits. Respect the inequality signs (▲ ▼ < >) between adjacent cells.",
      lightUp: "Tip: Click white cells to place or remove bulbs. Every white cell must be illuminated. Numbered black walls tell you how many bulbs touch them. No two bulbs can see each other.",
      shiftMaze: "Tip: Slide rows and columns to connect the path. The Start (Blue) and End (Red) points are locked in place. When a pipe gets pushed off the edge, it wraps around to the other side.",
    },
    tutorial: {
      howToPlay: "How to play: {game}",
      proTip: "💡 Pro tip",
      gotIt: "Got it, let's play!",
      games: {
        sudoku: {
          rules: [
            'Fill the 9×9 grid so every row, column, and 3×3 box contains the digits 1–9 exactly once.',
            'Gray cells are pre-filled clues — they cannot be changed.',
            'Use the numpad or keyboard (1–9) to enter a digit. Press 0 or Backspace to erase.',
            'Toggle Notes mode (N key) to pencil in candidates without committing.',
            'No guessing is ever required — every puzzle has a unique logical solution.'
          ],
          tip: 'Start with rows, columns, or boxes that already have the most digits filled in.'
        },
        minesweeper: {
          rules: [
            'Left-click a cell to reveal it. The number shown tells you how many of its 8 neighbors contain mines.',
            'Right-click (or long-press on mobile) to place a flag on a cell you suspect contains a mine.',
            'Clear every safe cell without detonating a mine to win.',
            'The first click is always safe — the board is generated after you click.',
            'A blank cell (no number) means none of its neighbors contain mines; its neighbors are revealed automatically.'
          ],
          tip: 'If a numbered cell already has the correct number of adjacent flags, you can safely reveal its remaining neighbors.'
        },
        shikaku: {
          rules: [
            'Divide the grid into non-overlapping rectangles (including squares).',
            'Each rectangle must contain exactly one numbered clue.',
            'The number tells you the exact area of the rectangle (in cells).',
            'Every cell in the grid must belong to exactly one rectangle.',
            'Drag from a numbered cell to draw its rectangle.'
          ],
          tip: 'A clue of 1 is already solved — it occupies only itself.'
        },
        waterSort: {
          rules: [
            'Pour the top layer of one tube into another tube to sort the colored liquids.',
            'You can only pour into a tube if it is empty, or if its top color matches the color you are pouring.',
            'The tube you are pouring into must have enough empty space to receive the liquid.',
            'The puzzle is solved when every tube contains only one color (or is empty).',
            'There is no move limit — take your time.'
          ],
          tip: 'Try to free up an empty tube early — it acts as a temporary buffer.'
        },
        kakuro: {
          rules: [
            'Fill white cells with digits 1–9 so that each contiguous run sums to its clue.',
            'A diagonal clue cell shows the down-sum (top-right) and the across-sum (bottom-left).',
            'No digit may repeat within a single run (row or column segment).',
            'Black cells are walls and remain empty.',
            'Every puzzle has a unique solution deducible by logic alone.'
          ],
          tip: 'A run of length 2 with sum 3 must be 1+2. Use known combinations to eliminate options.'
        },
        queens: {
          rules: [
            'Place exactly one queen per colored region on the board.',
            'No two queens may share the same row, column, or diagonal — not even diagonally adjacent cells.',
            'The total number of queens equals the number of distinct colored regions.',
            'Click a cell once to mark it, click again to place a queen, click a third time to clear it.',
            'All regions must be covered for the puzzle to be solved.'
          ],
          tip: 'If a row or column can only host one queen candidate, place it immediately.'
        },
        pipes: {
          rules: [
            'Rotate the pipe tiles so every pipe connects to form a single closed network.',
            'Click a tile to rotate it 90° clockwise.',
            'There must be no open (unconnected) pipe ends anywhere on the board.',
            'All tiles must be part of the network — isolated sections are not allowed.',
            'The solution is reached when every connection is matched and there are no loose ends.'
          ],
          tip: 'Fix the corner and edge tiles first — they have fewer valid orientations.'
        },
        binairo: {
          rules: [
            'Fill the grid with circles (○) and squares (■) — one per cell.',
            'No three consecutive cells in the same row or column may contain the same symbol.',
            'Each row and each column must have an equal number of circles and squares.',
            'No two rows may be identical; no two columns may be identical.',
            'Gray pre-filled cells are fixed clues that cannot be changed.'
          ],
          tip: 'When two of the same symbol are adjacent, the cells on both sides must be the other symbol.'
        },
        bridges: {
          rules: [
            'Connect all islands with bridges so that each island\'s bridge count matches its number.',
            'Bridges run horizontally or vertically and may not cross each other.',
            'At most two bridges may connect any pair of islands.',
            'The finished puzzle must be fully connected — you must be able to reach every island from any other.',
            'Click an island to select it, then click a neighbor to add a bridge. Click the same pair again to cycle: 1 → 2 → 0.'
          ],
          tip: 'An island with value 1 that has only one neighbor is immediately solved.'
        },
        futoshiki: {
          rules: [
            'Fill the grid with digits 1–N (where N is the grid size) so every row and column contains each digit exactly once.',
            'Respect the inequality signs between adjacent cells: the larger digit must be on the open side of the arrow.',
            'Pre-filled cells are fixed clues and cannot be changed.',
            'Inequality constraints can appear both horizontally and vertically.',
            'No guessing is needed — every puzzle has a unique logical solution.'
          ],
          tip: "If a cell's inequality forces it to be the largest or smallest in its row/column, its value is determined."
        },
        'light-up': {
          rules: [
            'Place light bulbs on white cells to illuminate the entire grid.',
            'A bulb illuminates its own cell plus every cell in its row and column until a black wall blocks it.',
            'Every white cell must be illuminated — not a single one may remain dark.',
            'Two bulbs must never be able to see each other (no two bulbs in the same row/column with no wall between them).',
            'Numbered black walls show exactly how many bulbs must be placed in the 4 adjacent cells.'
          ],
          tip: 'A wall with clue "0" means none of its neighbors can hold a bulb — a powerful constraint to propagate immediately.'
        },
        'shift-maze': {
          rules: [
            'Slide entire rows left/right or columns up/down to connect the pipes.',
            'The grid wraps around (toroidal) — pipes pushed off one edge reappear on the opposite side.',
            'Form a continuous, unbroken path from the Start point to the End point to win.',
            'Use the arrow buttons along the edges of the grid to shift the rows and columns.'
          ],
          tip: 'Work backward from the End point or forward from the Start to identify which pipe segments must belong to the main path.'
        },
        'tents-and-trees': {
          rules: [
            'Place a tent next to each tree (horizontally or vertically, but not diagonally).',
            'No two tents can touch each other, not even diagonally.',
            'The numbers outside the grid show exactly how many tents are in each row and column.',
            'Click an empty cell to cycle between Empty, Grass (X marker), and Tent.'
          ],
          tip: 'Find rows or columns with a clue of 0 and fill them with grass. Tents must be attached to a tree, so fill grass in areas far from any trees.'
        }
      }
    }
  },
  vi: {
    common: {
      language: 'Ngôn ngữ',
      english: 'English',
      vietnamese: 'Tiếng Việt',
      loading: 'Đang tải...',
    },
    game: {
      newGame: 'Ván mới',
      reset: 'Chơi lại',
      pause: 'Tạm dừng',
      resume: 'Tiếp tục',
      newRandomGame: 'Trò chơi ngẫu nhiên',
      notes: 'Ghi chú',
    },
    solo: {
      backToCatalog: 'Về sảnh chính',
      autoSaving: 'Đang tự động lưu',
      tools: 'Công cụ',
      input: 'Bàn phím',
      gamePaused: 'Trò chơi tạm dừng',
      puzzleComplete: 'Hoàn thành xuất sắc!',
      gameOver: 'Trò chơi kết thúc!',
      timeElapsed: 'Thời gian',
      nextRandomGame: 'Ván ngẫu nhiên mới',
      newGameWithId: 'Ván {game} mới',
      resumingSession: 'Đang khôi phục ván trước…',
      generatingPuzzle: 'Đang tạo câu đố…',
      resetConfirmTitle: 'Xóa tiến trình của bạn?',
      resetConfirmDesc: 'Thao tác này sẽ xóa toàn bộ tiến trình hiện tại của bạn và không thể hoàn tác.',
      resetConfirmYes: 'Có, xóa',
      resetConfirmNo: 'Hủy',
      footerDesc: 'Mind Games — Đấu trường logic tập trung, không xao nhãng.',
    },
    lobby: {
      catalogTitle: 'Danh sách Trò chơi',
      catalogSubtitle: 'Chọn một câu đố để bắt đầu hành trình của bạn.',
      chooseArena: 'CHỌN CHẾ ĐỘ CHƠI',
      trainMind: 'Rèn luyện trí não. Bứt phá tư duy.',
      heroDesc: 'Không gian giải đố logic tập trung, không xao nhãng. Chọn chế độ, chọn thử thách và bắt đầu suy luận.',
      warmUp: 'KHỞI ĐỘNG',
      private: 'RIÊNG TƯ',
      soloPractice: 'Luyện tập 1 mình',
      soloDesc: 'Rèn luyện kỹ năng theo nhịp độ riêng, không áp lực.',
      playFriends: 'Chơi cùng bạn bè',
      playFriendsDesc: 'Mời bạn bè và tự đặt luật chơi riêng.',
      haveInvite: 'Bạn có mã mời?',
      enterCode: 'Nhập mã phòng 6 ký tự để vào sảnh của bạn bè.',
      roomCode: 'Nhập mã phòng',
      joinRoom: 'Vào phòng',
      createRoom: 'Tạo phòng mới',
      back: 'Quay lại',
      difficulty: {
        easy: 'Dễ',
        medium: 'Trung bình',
        hard: 'Khó',
        extreme: 'Siêu khó',
      },
      games: {
        minesweeper: 'Suy luận để tìm đường đi an toàn qua bãi mìn.',
        sudoku: 'Lấp đầy lưới từ 1 đến 9, không lặp lại.',
        'water-sort': 'Rót và phân loại đến khi mỗi ống chỉ chứa một màu.',
        shikaku: 'Chia lưới thành các hình chữ nhật hoàn hảo.',
        kakuro: 'Câu đố tổng chéo dành cho hệ đam mê những con số.',
        queens: 'Đặt các quân Hậu sao cho chúng không thể tấn công nhau.',
        pipes: 'Kết nối hệ thống để đường ống được thông suốt.',
        binairo: 'Điền lưới theo các quy tắc lân cận nghiêm ngặt.',
        bridges: 'Nối các hòn đảo lại thành một mạng lưới.',
        futoshiki: 'Điền lưới dựa trên các điều kiện lớn/nhỏ hơn.',
        'light-up': 'Thắp sáng mọi ô mà không để hai bóng đèn chiếu vào nhau.',
        'shift-maze': 'Trượt các hàng và cột để nối đường ống thành một đường đi liên tục.',
        'tents-and-trees': 'Đặt lều cạnh cây sao cho không có hai lều nào chạm nhau.',
      },
    },
    room: {
      privateRoom: "PHÒNG RIÊNG",
      customRoomLobby: "Sảnh Chờ Trận Đấu",
      setupDesc: "Thiết lập luật chơi, mời đối thủ và bắt đầu khi cả hai đã sẵn sàng.",
      roomSetup: "Thiết Lập Phòng",
      configureRules: "Tùy chỉnh quy tắc cho trận đấu của bạn",
      playerRoster: "Danh sách người chơi",
      rosterDesc: "Hai bộ não đối đầu, chỉ một người chiến thắng",
      matchFormat: "THỂ THỨC THI ĐẤU",
      bestOf: "BO{n}",
      timeLimit: "THỜI GIAN GIỚI HẠN",
      unlimited: "Không giới hạn",
      gamesInRotation: "TRÒ CHƠI XOAY TUA",
      selected: "Đã chọn {n}",
      host: "Chủ phòng",
      rank: "Bậc: {rank}",
      emptySlot: "Ô Trống",
      waitingOpponent: "Đang chờ đối thủ vào phòng...",
      copyInvite: "Sao chép liên kết mời",
      notReady: "Chưa sẵn sàng",
      ready: "Đã sẵn sàng",
      readyUp: "Chuẩn bị",
      readyWaitingHost: "Sẵn sàng (Đang chờ Chủ phòng)",
      readyWaitingGuest: "Sẵn sàng (Đang chờ Đối thủ)",
      startMatch: "Bắt Đầu Trận Đấu",
      hostWillStart: "Chủ phòng sẽ bắt đầu khi cả hai đã sẵn sàng"
    },
    pvp: {
      you: "Bạn",
      opponent: "Đối thủ",
      wins: "THẮNG",
      timeLeft: "THỜI GIAN CÒN LẠI",
      round: "VÒNG {n}",
      opponentSolving: "Đối thủ đang giải...",
      blindRace: "ĐUA TỐC ĐỘ",
      roundOver: "KẾT THÚC VÒNG ĐẤU",
      matchOver: "KẾT THÚC TRẬN ĐẤU",
      victory: "Chiến thắng",
      defeat: "Thất bại",
      solvedFirst: "Bạn đã giải xong trước — Quá đỉnh!",
      opponentFaster: "Đối thủ đã nhanh tay hơn ở ván này.",
      time: "THỜI GIAN",
      returnHome: "Về Sảnh Chính",
      readyNextRound: "Sẵn sàng cho Vòng kế",
      rematch: "Đấu lại",
      waitingOpponent: "Đang chờ đối thủ..."
    },
    tips: {
      minesweeper: "Mẹo: Chuột trái để mở, chuột phải để cắm cờ mìn.",
      shikaku: "Mẹo: Kéo từ một số để tạo hình chữ nhật chứa đúng số ô đó. Mỗi ô chỉ thuộc 1 hình, và mỗi hình chỉ chứa 1 số.",
      waterSort: "Mẹo: Rót chất lỏng giữa các ống. Chỉ có thể rót vào ống trống, hoặc ống có cùng màu ở trên cùng và còn đủ không gian.",
      kakuro: "Mẹo: Điền số 1-9 vào ô trắng sao cho tổng mỗi chuỗi khớp với gợi ý. Không lặp lại số trong cùng một tổng.",
      queens: "Mẹo: Đặt chính xác {n} quân Hậu sao cho không có 2 quân nào chạm nhau, kể cả theo đường chéo.",
      pipes: "Mẹo: Xoay các ống để kết nối tất cả thành một mạng lưới khép kín. Không được để hở bất kỳ đầu ống nào.",
      binairo: "Mẹo: Điền 2 loại hình vào lưới. Không được có 3 hình giống nhau nằm liền kề. Dấu '=' nghĩa là 2 hình giống nhau, dấu 'x' là 2 hình khác nhau.",
      bridges: "Mẹo: Bấm vào một đảo, sau đó bấm đảo lân cận để xây cầu. Bấm lại để đổi: 1 cầu → 2 cầu → xóa.",
      futoshiki: "Mẹo: Điền các số duy nhất vào mỗi hàng và cột. Tuân thủ các dấu lớn/nhỏ (▲ ▼ < >) giữa các ô.",
      lightUp: "Mẹo: Nhấp vào ô trắng để đặt hoặc xóa bóng đèn. Mọi ô trắng phải được chiếu sáng. Tường có số cho biết bao nhiêu bóng đèn kề cạnh. Hai bóng đèn không được nhìn thấy nhau.",
      shiftMaze: "Mẹo: Trượt các hàng và cột để nối đường ống. Điểm Bắt Đầu (Xanh) và Kết Thúc (Đỏ) được khóa cố định. Khi một ống bị đẩy ra khỏi cạnh, nó sẽ vòng lại ở cạnh đối diện."
    },
    tutorial: {
      howToPlay: "Cách chơi: {game}",
      proTip: "💡 Mẹo hay",
      gotIt: "Đã hiểu, bắt đầu thôi!",
      games: {
        sudoku: {
          rules: [
            'Điền vào lưới 9×9 sao cho mỗi hàng, mỗi cột và mỗi khối 3×3 chứa các chữ số từ 1–9 đúng một lần.',
            'Các ô màu xám là gợi ý đã được điền sẵn — không thể thay đổi.',
            'Sử dụng bàn phím số hoặc bàn phím (1–9) để nhập chữ số. Nhấn 0 hoặc Backspace để xóa.',
            'Bật chế độ Ghi chú (phím N) để nháp các số mà không chốt.',
            'Không bao giờ cần phải đoán — mỗi câu đố chỉ có một đáp án logic duy nhất.'
          ],
          tip: 'Bắt đầu với các hàng, cột hoặc khối đã có sẵn nhiều chữ số nhất.'
        },
        minesweeper: {
          rules: [
            'Nhấn chuột trái vào một ô để mở. Số hiển thị cho biết có bao nhiêu quả mìn trong 8 ô lân cận.',
            'Nhấn chuột phải (hoặc nhấn giữ trên thiết bị di động) để cắm cờ vào ô bạn nghi ngờ có mìn.',
            'Mở tất cả các ô an toàn mà không làm nổ mìn để giành chiến thắng.',
            'Lần nhấp đầu tiên luôn an toàn — bảng mìn được tạo ra sau khi bạn nhấp.',
            'Ô trống (không có số) nghĩa là không có mìn ở xung quanh; các ô lân cận của nó sẽ tự động mở.'
          ],
          tip: 'Nếu một ô có số đã có đủ số cờ lân cận, bạn có thể an toàn mở các ô còn lại xung quanh nó.'
        },
        shikaku: {
          rules: [
            'Chia lưới thành các hình chữ nhật không chồng chéo nhau (bao gồm cả hình vuông).',
            'Mỗi hình chữ nhật phải chứa đúng một ô có số.',
            'Số trên ô cho biết diện tích chính xác của hình chữ nhật (tính bằng số ô).',
            'Mỗi ô trong lưới phải thuộc về đúng một hình chữ nhật.',
            'Kéo thả từ ô có số để vẽ hình chữ nhật của nó.'
          ],
          tip: 'Gợi ý số 1 đã tự hoàn thành — nó chỉ chiếm duy nhất ô của chính nó.'
        },
        waterSort: {
          rules: [
            'Rót phần chất lỏng ở trên cùng từ ống này sang ống khác để phân loại màu.',
            'Bạn chỉ có thể rót vào một ống nếu nó đang trống, hoặc nếu màu trên cùng của nó khớp với màu bạn đang rót.',
            'Ống bạn rót vào phải còn đủ khoảng trống để chứa chất lỏng.',
            'Câu đố hoàn thành khi mỗi ống chỉ chứa một màu duy nhất (hoặc trống không).',
            'Không giới hạn số lượt di chuyển — cứ từ từ suy nghĩ.'
          ],
          tip: 'Cố gắng giải phóng một ống trống từ sớm — nó sẽ đóng vai trò như một bộ đệm tạm thời.'
        },
        kakuro: {
          rules: [
            'Điền các chữ số 1–9 vào các ô trắng sao cho tổng của mỗi chuỗi liền kề khớp với gợi ý.',
            'Ô gợi ý theo đường chéo hiển thị tổng cột (trên phải) và tổng hàng (dưới trái).',
            'Không được lặp lại chữ số trong cùng một chuỗi (đoạn hàng hoặc đoạn cột).',
            'Các ô màu đen là tường và phải để trống.',
            'Mỗi câu đố đều có một giải pháp duy nhất có thể suy luận bằng logic.'
          ],
          tip: 'Một chuỗi 2 ô có tổng là 3 chắc chắn là 1+2. Sử dụng các kết hợp quen thuộc để loại trừ các lựa chọn.'
        },
        queens: {
          rules: [
            'Đặt đúng một quân Hậu cho mỗi vùng màu trên bàn cờ.',
            'Không có 2 quân Hậu nào được nằm cùng hàng, cột, hoặc đường chéo — kể cả các ô liền kề theo đường chéo.',
            'Tổng số quân Hậu bằng số vùng màu riêng biệt.',
            'Nhấp một lần để đánh dấu ô, nhấp lần hai để đặt quân Hậu, nhấp lần thứ ba để xóa.',
            'Phải hoàn thành tất cả các vùng màu để giải câu đố.'
          ],
          tip: 'Nếu một hàng hoặc cột chỉ có duy nhất một vị trí có thể đặt Hậu, hãy đặt nó ngay lập tức.'
        },
        pipes: {
          rules: [
            'Xoay các mảnh ống sao cho mọi đường ống kết nối thành một mạng lưới khép kín duy nhất.',
            'Nhấp vào một mảnh ống để xoay nó 90° theo chiều kim đồng hồ.',
            'Không được để hở bất kỳ đầu ống nào trên bảng.',
            'Tất cả các ống đều phải được kết nối vào mạng lưới — không được có phần bị cô lập.',
            'Câu đố hoàn thành khi mọi kết nối đều khớp và không còn đầu ống hở.'
          ],
          tip: 'Hãy ưu tiên xử lý các ống ở góc và cạnh trước — chúng có ít hướng hợp lệ hơn.'
        },
        binairo: {
          rules: [
            'Điền vào lưới các vòng tròn (○) và hình vuông (■) — mỗi ô một ký hiệu.',
            'Không được có ba ô liên tiếp trên cùng một hàng hoặc cột chứa cùng một ký hiệu.',
            'Mỗi hàng và mỗi cột phải có số lượng vòng tròn và hình vuông bằng nhau.',
            'Không có hai hàng nào giống hệt nhau; không có hai cột nào giống hệt nhau.',
            'Các ô màu xám đã điền sẵn là gợi ý cố định, không thể thay đổi.'
          ],
          tip: 'Khi có hai ký hiệu giống nhau nằm cạnh nhau, các ô ở hai đầu liền kề bắt buộc phải là ký hiệu còn lại.'
        },
        bridges: {
          rules: [
            'Kết nối tất cả các hòn đảo bằng cầu sao cho số lượng cầu của mỗi đảo khớp với số hiển thị trên đảo đó.',
            'Các cây cầu chạy theo chiều ngang hoặc chiều dọc và không được cắt ngang nhau.',
            'Tối đa có hai cây cầu kết nối giữa bất kỳ cặp đảo nào.',
            'Bảng xếp hình hoàn chỉnh phải được kết nối hoàn toàn — bạn phải có thể đi đến bất kỳ hòn đảo nào từ bất kỳ hòn đảo nào khác.',
            'Nhấp vào một đảo để chọn, sau đó nhấp vào đảo lân cận để xây cầu. Nhấp lại vào cùng một cặp đảo để thay đổi chu kỳ: 1 → 2 → 0.'
          ],
          tip: 'Một đảo có số 1 nhưng chỉ có duy nhất một đảo lân cận sẽ có thể được giải ngay lập tức.'
        },
        futoshiki: {
          rules: [
            'Điền các chữ số 1–N (N là kích thước lưới) sao cho mỗi hàng và cột chứa mỗi chữ số đúng một lần.',
            'Tuân thủ các dấu lớn/nhỏ giữa các ô: chữ số lớn hơn phải nằm ở phía miệng mở của mũi tên.',
            'Các ô đã điền sẵn là gợi ý cố định và không thể thay đổi.',
            'Các ràng buộc lớn/nhỏ có thể xuất hiện cả theo chiều ngang và chiều dọc.',
            'Không cần phải phỏng đoán — mỗi câu đố chỉ có một đáp án logic duy nhất.'
          ],
          tip: 'Nếu một điều kiện lớn/nhỏ bắt buộc một ô phải là lớn nhất hoặc nhỏ nhất trong hàng/cột, giá trị của nó sẽ được xác định ngay.'
        },
        'light-up': {
          rules: [
            'Đặt bóng đèn vào các ô trắng để chiếu sáng toàn bộ lưới.',
            'Mỗi bóng đèn chiếu sáng ô của nó và tất cả các ô cùng hàng/cột cho đến khi gặp tường đen.',
            'Mọi ô trắng đều phải được chiếu sáng — không được để lại bất kỳ ô tối nào.',
            'Hai bóng đèn không được nhìn thấy nhau (không có hai bóng cùng hàng/cột mà không có tường ngăn cách).',
            'Các tường đen có số cho biết chính xác bao nhiêu bóng đèn phải kề cạnh với chúng.'
          ],
          tip: 'Tường có số "0" nghĩa là không ô kề nào được đặt bóng đèn — một ràng buộc mạnh cần lan truyền ngay lập tức.'
        },
        'shift-maze': {
          rules: [
            'Trượt toàn bộ hàng sang trái/phải hoặc cột lên/xuống để kết nối các đường ống.',
            'Lưới có tính chất vòng lặp — ống bị đẩy ra khỏi một cạnh sẽ xuất hiện lại ở cạnh đối diện.',
            'Tạo một đường dẫn liên tục, không bị đứt đoạn từ Điểm Bắt Đầu đến Điểm Kết Thúc để chiến thắng.',
            'Sử dụng các nút mũi tên dọc theo các cạnh của lưới để trượt các hàng và cột.'
          ],
          tip: 'Hãy đi ngược từ Điểm Kết Thúc hoặc đi tới từ Điểm Bắt Đầu để xác định đoạn ống nào chắc chắn thuộc về đường dẫn chính.'
        },
        'tents-and-trees': {
          rules: [
            'Đặt một lều cạnh mỗi cái cây (theo chiều ngang hoặc dọc, không được theo đường chéo).',
            'Không có hai cái lều nào được chạm vào nhau, kể cả theo đường chéo.',
            'Các số bên ngoài lưới cho biết chính xác có bao nhiêu lều trong mỗi hàng và cột.',
            'Nhấp vào một ô trống để chuyển đổi giữa Trống, Cỏ (đánh dấu X), và Lều.'
          ],
          tip: 'Tìm các hàng hoặc cột có số 0 và đánh dấu cỏ. Lều phải được đặt cạnh cây, do đó hãy điền cỏ ở những khu vực cách xa cây.'
        }
      }
    }
  },
} as const;

export type Dictionary = typeof dictionaries.en;
