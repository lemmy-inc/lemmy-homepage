// Editorial copy for all 8 locales. Every entry must pass LocaleSchema
// (src/schema.mjs). Japanese is the approved v4 copy, kept verbatim.
// Arrays are visual lines (joined with <br> in the hero, band and CTA).
// Never add commercial terms, numbers about creators, client names or claims
// here — verify.mjs fails the build if you do.

const NNBSP = '\u202F'; // French narrow no-break space before ? ! ; :
const NBSP = '\u00A0';

export const locales = {
  en: {
    code: 'en',
    meta: {
      title: 'lemmy, Inc. — Global apps, at home in Japan',
      description:
        'lemmy, Inc. (株式会社lemmy) is a studio in Minami-Aoyama, Tokyo. Through SpinSpread, Japanese creators bring overseas consumer apps into everyday life in Japan.',
      ogImageAlt: 'Tokyo Tower and the Roppongi skyline at golden hour',
    },
    ui: {
      skip: 'Skip to content',
      menu: 'Menu',
      close: 'Close menu',
      language: 'Language',
      primaryNav: 'Site',
      copy: 'Copy',
      copied: 'Copied',
      copiedAnnounce: 'Email address copied to clipboard',
      copyFailed: 'Couldn’t copy — please select the address',
      toTop: 'Back to top',
    },
    nav: { spinspread: 'SpinSpread', about: 'About', qa: 'Q&A', company: 'Company', contact: 'Contact' },
    hero: {
      h1: ['Global apps,', 'at home in Japan.'],
      lede: [
        'From Minami-Aoyama, Tokyo, for apps from across the sea —',
        'so they become something people here happen upon, every day.',
      ],
    },
    card: {
      text: ['Through the voices of Japanese creators,', 'your app becomes part of everyday life.'],
      cta: 'Ask by email',
      imgAlt: 'Tatsumi-yagura keep of the Tokyo Imperial Palace at dusk, above its stone walls and moat',
    },
    about: {
      h2: ['Good things spread', 'from someone’s', '“I love this.”'],
      body:
        'lemmy is a Tokyo studio that brings overseas consumer apps to Japan. Through the eyes of Japanese creators, people meet your app not as an advertisement, but as a small moment of everyday life. From Minami-Aoyama, we shape that introduction together with you.',
      figcaption: 'Tokyo · Light in the alley',
      imgAlt: 'A quiet Tokyo backstreet lined with wooden walls',
    },
    band: {
      h2: ['Like one more light', 'coming on at dusk.'],
      cap: '→ NO.004 · Apps that settle naturally into everyday Japan',
    },
    contact: {
      h2: ['Start with', 'a simple email.'],
      sub: [
        'Tell us about your app and what you hope for in Japan — a single line is plenty.',
        'We share all the details by email.',
      ],
      cta: 'Email us',
      subject: 'Inquiry about SpinSpread',
    },
    qa: {
      title: 'Good to know',
      items: [
        {
          q: 'What is lemmy, Inc.?',
          a: 'lemmy, Inc. (株式会社lemmy) is a studio in Minami-Aoyama, Tokyo, founded in February 2025. We help overseas consumer apps find a natural place in everyday life in Japan. Our CEO is Yusuke Ikuta.',
        },
        {
          q: 'What is SpinSpread?',
          a: 'SpinSpread is lemmy’s TikTok-first creator service. Together with Japanese creators, we plan the everyday moments where an app fits naturally, and the creators share them on their own accounts, clearly labeled as PR.',
        },
        {
          q: 'Who is SpinSpread for?',
          a: 'Overseas consumer app companies preparing to launch in Japan, or already available here. You don’t need a team on the ground: lemmy handles every Japanese-language conversation with creators.',
        },
        {
          q: 'How do we get in touch?',
          a: 'Email us at hello.ceo@lemmyinc.com. A line about your app and what you hope to do in Japan is plenty — we share all the details by email.',
        },
      ],
    },
    company: {
      title: 'Company',
      founded: 'Founded February 2025',
      ceoRole: 'Representative Director & CEO',
      ceoName: ['Yusuke Ikuta', '生田 優輔'],
      address: ['6F Aoyama Marutake Bldg.', '3-1-36 Minami-Aoyama, Minato-ku', 'Tokyo 107-0062, Japan'],
    },
    jsonld: {
      serviceType: 'TikTok-first creator service for overseas consumer apps entering Japan',
      audience: 'Overseas consumer app companies launching or growing in Japan',
    },
  },

  ja: {
    code: 'ja',
    meta: {
      title: '株式会社lemmy — 海外のアプリを、日本の日常へ。',
      description:
        '株式会社lemmyは東京・南青山のスタジオです。SpinSpreadを通じて、日本のクリエイターの言葉で、海外のコンシューマーアプリを日本の暮らしに届けます。',
      ogImageAlt: '夕暮れの光に包まれる東京タワーと六本木の街並み',
    },
    ui: {
      skip: '本文へスキップ',
      menu: 'メニュー',
      close: 'メニューを閉じる',
      language: '言語',
      primaryNav: 'サイト内',
      copy: 'コピー',
      copied: 'コピーしました',
      copiedAnnounce: 'メールアドレスをコピーしました',
      copyFailed: 'コピーできませんでした。アドレスを選択してください',
      toTop: 'ページの先頭へ',
    },
    nav: { spinspread: 'SpinSpread', about: 'About', qa: 'よくある質問', company: '会社概要', contact: 'お問い合わせ' },
    hero: {
      h1: ['海外のアプリを、', '日本の日常へ。'],
      lede: ['東京・南青山から、海の向こうのアプリを。', '日本の毎日のなかで、ふと出会う存在になるように。'],
    },
    card: {
      text: ['日本のクリエイターの言葉で、', '海外のアプリを暮らしの風景に。'],
      cta: 'メールで聞く',
      imgAlt: '夕暮れの皇居・巽櫓と石垣、お堀',
    },
    about: {
      h2: ['いいものは、', 'だれかの「好き」から', '広がっていく。'],
      body:
        'lemmyは、海外のコンシューマーアプリを日本に届けるスタジオです。日本のつくり手のまなざしを通して、広告ではなく、暮らしのひとこまとして出会ってもらう。その届け方を、東京・南青山から一緒に考えています。',
      figcaption: 'Tokyo · 路地のひかり',
      imgAlt: '木の壁が続く東京・下町の路地',
    },
    band: {
      h2: ['夕暮れの街に、', '灯りがひとつ増えるように。'],
      cap: '→ NO.004 · 日本の毎日に、自然になじむアプリへ',
    },
    contact: {
      h2: ['まずは、メールで', 'お聞かせください。'],
      sub: ['アプリのこと、日本で叶えたいこと。ひとことからで大丈夫です。', '詳細はメールでお問い合わせください。'],
      cta: 'メールで相談する',
      subject: 'SpinSpreadについてのお問い合わせ',
    },
    qa: {
      title: 'よくある質問',
      items: [
        {
          q: '株式会社lemmyは、どんな会社ですか？',
          a: '株式会社lemmy（lemmy, Inc.）は、2025年2月に設立した東京・南青山のスタジオです。海外のコンシューマーアプリが、日本の毎日に自然になじむよう、その届け方を考えています。代表取締役は生田 優輔です。',
        },
        {
          q: 'SpinSpreadとは何ですか？',
          a: 'SpinSpreadは、TikTokを軸にしたlemmyのクリエイター施策です。日本のクリエイターと一緒に、アプリが暮らしに自然になじむ場面を企画し、クリエイターご本人のアカウントから、PRであることを明記して投稿します。',
        },
        {
          q: 'どんな企業が対象ですか？',
          a: '日本進出を準備している、またはすでに日本で提供している海外のアプリ企業です。日本に現地チームがなくても大丈夫です。クリエイターとの日本語のやり取りは、lemmyが担当します。',
        },
        {
          q: 'どうすれば相談できますか？',
          a: 'hello.ceo@lemmyinc.com までメールでご連絡ください。アプリのこと、日本で叶えたいことを、ひとことからで大丈夫です。詳細はメールでご案内します。',
        },
      ],
    },
    company: {
      title: '会社概要',
      founded: '2025年2月設立',
      ceoRole: '代表取締役',
      ceoName: ['生田 優輔'],
      address: ['〒107-0062', '東京都港区南青山3-1-36', '青山丸竹ビル6F'],
    },
    jsonld: {
      serviceType: '海外コンシューマーアプリの日本展開に向けた、TikTokを軸にしたクリエイター施策',
      audience: '日本進出を準備している、またはすでに日本で提供している海外のアプリ企業',
    },
  },

  ko: {
    code: 'ko',
    meta: {
      title: 'lemmy, Inc. — 해외의 앱을, 일본의 일상으로',
      description:
        'lemmy, Inc.(株式会社lemmy)는 도쿄 미나미아오야마의 스튜디오입니다. SpinSpread를 통해 일본 크리에이터의 목소리로 해외 컨슈머 앱을 일본의 일상에 전합니다.',
      ogImageAlt: '해 질 녘 빛에 물든 도쿄 타워와 롯폰기의 스카이라인',
    },
    ui: {
      skip: '본문으로 건너뛰기',
      menu: '메뉴',
      close: '메뉴 닫기',
      language: '언어',
      primaryNav: '사이트 메뉴',
      copy: '복사',
      copied: '복사했습니다',
      copiedAnnounce: '메일 주소를 복사했습니다',
      copyFailed: '복사하지 못했습니다. 주소를 직접 선택해 주세요',
      toTop: '맨 위로',
    },
    nav: { spinspread: 'SpinSpread', about: '소개', qa: '자주 묻는 질문', company: '회사 정보', contact: '문의' },
    hero: {
      h1: ['해외의 앱을,', '일본의 일상으로.'],
      lede: ['도쿄 미나미아오야마에서, 바다 건너의 앱을.', '일본의 하루하루 속에서 문득 만나게 되는 존재가 되도록.'],
    },
    card: {
      text: ['일본 크리에이터의 목소리로,', '해외의 앱을 일상의 풍경 속에.'],
      cta: '메일로 묻기',
      imgAlt: '해 질 녘 황거의 다쓰미 망루와 돌담, 해자',
    },
    about: {
      h2: ['좋은 것은', '누군가의 ‘좋아해’에서', '퍼져 나갑니다.'],
      body:
        'lemmy는 해외 컨슈머 앱을 일본에 전하는 스튜디오입니다. 일본 크리에이터의 시선을 통해, 광고가 아닌 일상의 한 장면으로 만나게 합니다. 그 전하는 방식을 도쿄 미나미아오야마에서 함께 고민합니다.',
      figcaption: 'Tokyo · 골목의 빛',
      imgAlt: '나무 벽이 이어지는 도쿄 시타마치의 골목',
    },
    band: {
      h2: ['해 질 녘 거리에', '불빛 하나가 더 켜지듯.'],
      cap: '→ NO.004 · 일본의 일상에 자연스럽게 스며드는 앱으로',
    },
    contact: {
      h2: ['먼저,', '메일로 들려주세요.'],
      sub: ['앱에 대해, 일본에서 이루고 싶은 것. 한마디로 시작해도 괜찮습니다.', '자세한 내용은 메일로 안내해 드립니다.'],
      cta: '메일로 상담하기',
      subject: 'SpinSpread 문의',
    },
    qa: {
      title: '자주 묻는 질문',
      items: [
        {
          q: 'lemmy는 어떤 회사인가요?',
          a: 'lemmy, Inc.(株式会社lemmy)는 2025년 2월 도쿄 미나미아오야마에 설립된 스튜디오입니다. 해외 컨슈머 앱이 일본의 일상에 자연스럽게 자리 잡도록 돕습니다. 대표이사는 이쿠타 유스케(生田 優輔)입니다.',
        },
        {
          q: 'SpinSpread는 무엇인가요?',
          a: 'SpinSpread는 TikTok을 중심으로 한 lemmy의 크리에이터 서비스입니다. 일본 크리에이터와 함께 앱이 일상에 자연스럽게 녹아드는 장면을 기획하고, 크리에이터 본인의 계정에서 PR임을 명시해 게시합니다.',
        },
        {
          q: '어떤 기업을 위한 서비스인가요?',
          a: '일본 진출을 준비 중이거나 이미 일본에서 서비스 중인 해외 컨슈머 앱 기업입니다. 일본 현지 팀이 없어도 괜찮습니다. 크리에이터와의 일본어 소통은 lemmy가 맡습니다.',
        },
        {
          q: '어떻게 문의하면 되나요?',
          a: 'hello.ceo@lemmyinc.com으로 메일을 보내 주세요. 앱 소개와 일본에서 이루고 싶은 것을 한두 줄만 적어 주셔도 충분합니다. 자세한 내용은 메일로 안내해 드립니다.',
        },
      ],
    },
    company: {
      title: '회사 정보',
      founded: '2025년 2월 설립',
      ceoRole: '대표이사',
      ceoName: ['이쿠타 유스케', '生田 優輔'],
      address: ['〒107-0062', '도쿄도 미나토구 미나미아오야마 3-1-36', '아오야마 마루타케 빌딩 6층'],
    },
    jsonld: {
      serviceType: '일본에 진출하는 해외 컨슈머 앱을 위한 TikTok 중심 크리에이터 서비스',
      audience: '일본 진출을 준비 중이거나 이미 일본에서 서비스 중인 해외 컨슈머 앱 기업',
    },
  },

  'zh-Hans': {
    code: 'zh-Hans',
    meta: {
      title: 'lemmy, Inc. — 让海外的应用，走进日本的日常',
      description:
        'lemmy, Inc.（株式会社lemmy）是位于东京南青山的工作室。通过 SpinSpread，借日本创作者的声音，把海外消费类应用带进日本的日常生活。',
      ogImageAlt: '金色夕照下的东京塔与六本木天际线',
    },
    ui: {
      skip: '跳到正文',
      menu: '菜单',
      close: '关闭菜单',
      language: '语言',
      primaryNav: '网站导航',
      copy: '复制',
      copied: '已复制',
      copiedAnnounce: '邮箱地址已复制',
      copyFailed: '复制失败，请手动选择地址',
      toTop: '回到顶部',
    },
    nav: { spinspread: 'SpinSpread', about: '关于我们', qa: '常见问题', company: '公司信息', contact: '联系我们' },
    hero: {
      h1: ['让海外的应用，', '走进日本的日常。'],
      lede: ['从东京南青山出发，为大洋彼岸的应用，', '在日本的每一天里，成为不经意间遇见的存在。'],
    },
    card: {
      text: ['借日本创作者的声音，', '让海外应用融入生活的风景。'],
      cta: '发邮件咨询',
      imgAlt: '黄昏时分的皇居巽橹、石墙与护城河',
    },
    about: {
      h2: ['好的东西，', '总是从某个人的“喜欢”', '慢慢传开。'],
      body:
        'lemmy 是一家把海外消费类应用带到日本的工作室。我们通过日本创作者的视角，让人们不是在广告里，而是在生活的某个片段中与应用相遇。在东京南青山，我们与您一起构思这样的传递方式。',
      figcaption: 'Tokyo · 小巷里的光',
      imgAlt: '木墙绵延的东京下町小巷',
    },
    band: {
      h2: ['像暮色中的街道，', '又亮起了一盏灯。'],
      cap: '→ NO.004 · 成为自然融入日本日常的应用',
    },
    contact: {
      h2: ['不妨先', '写封邮件给我们。'],
      sub: ['关于您的应用，以及想在日本实现的事，一句话也没关系。', '详细信息请通过邮件咨询。'],
      cta: '发邮件咨询',
      subject: '关于 SpinSpread 的咨询',
    },
    qa: {
      title: '常见问题',
      items: [
        {
          q: 'lemmy 是一家什么样的公司？',
          a: 'lemmy, Inc.（株式会社lemmy）是一家于2025年2月在东京南青山成立的工作室，帮助海外消费类应用自然地融入日本的日常生活。代表董事为生田 優輔（Yusuke Ikuta）。',
        },
        {
          q: 'SpinSpread 是什么？',
          a: 'SpinSpread 是 lemmy 以 TikTok 为核心的创作者服务。我们与日本创作者一起策划应用自然融入生活的场景，由创作者在本人账号上发布，并明确标注为 PR 合作。',
        },
        {
          q: 'SpinSpread 适合哪些企业？',
          a: '正在筹备进入日本、或已在日本上线的海外消费类应用企业。即使在日本没有本地团队也没关系，与创作者的日语沟通全部由 lemmy 负责。',
        },
        {
          q: '如何与你们联系？',
          a: '请发送邮件至 hello.ceo@lemmyinc.com。简单介绍一下您的应用，以及想在日本实现的目标，一两句话就足够了。详细信息我们会通过邮件告知。',
        },
      ],
    },
    company: {
      title: '公司信息',
      founded: '成立于2025年2月',
      ceoRole: '代表董事',
      ceoName: ['生田 優輔', 'Yusuke Ikuta'],
      address: ['〒107-0062', '日本东京都港区南青山3-1-36', '青山丸竹大厦6层'],
    },
    jsonld: {
      serviceType: '面向进入日本的海外消费类应用、以 TikTok 为核心的创作者服务',
      audience: '正在筹备进入日本或已在日本上线的海外消费类应用企业',
    },
  },

  'zh-Hant': {
    code: 'zh-Hant',
    meta: {
      title: 'lemmy, Inc. — 讓海外的 App，走進日本的日常',
      description:
        'lemmy, Inc.（株式会社lemmy）是位於東京南青山的工作室。透過 SpinSpread，以日本創作者的話語，把海外消費型 App 帶進日本的日常生活。',
      ogImageAlt: '金色夕照下的東京鐵塔與六本木天際線',
    },
    ui: {
      skip: '跳到主要內容',
      menu: '選單',
      close: '關閉選單',
      language: '語言',
      primaryNav: '網站導覽',
      copy: '複製',
      copied: '已複製',
      copiedAnnounce: '已複製電子郵件地址',
      copyFailed: '無法複製，請手動選取地址',
      toTop: '回到頂端',
    },
    nav: { spinspread: 'SpinSpread', about: '關於我們', qa: '常見問題', company: '公司資訊', contact: '聯絡我們' },
    hero: {
      h1: ['讓海外的 App，', '走進日本的日常。'],
      lede: ['從東京南青山出發，為海洋彼端的 App，', '在日本的每一天裡，成為不經意間相遇的存在。'],
    },
    card: {
      text: ['透過日本創作者的話語，', '讓海外 App 成為生活的風景。'],
      cta: '寫信詢問',
      imgAlt: '黃昏時分的皇居巽櫓、石牆與護城河',
    },
    about: {
      h2: ['好東西，', '總是從某個人的「喜歡」', '慢慢擴散開來。'],
      body:
        'lemmy 是一間把海外消費型 App 帶進日本的工作室。透過日本創作者的眼光，讓人們不是在廣告中，而是在生活的某個片刻裡與 App 相遇。我們在東京南青山，與您一起構思這樣的傳遞方式。',
      figcaption: 'Tokyo · 巷弄裡的光',
      imgAlt: '木牆綿延的東京下町巷弄',
    },
    band: {
      h2: ['就像黃昏的街道上，', '又多亮起一盞燈。'],
      cap: '→ NO.004 · 成為自然融入日本日常的 App',
    },
    contact: {
      h2: ['不妨先', '寫封信給我們。'],
      sub: ['關於您的 App，以及想在日本實現的事，一句話也沒關係。', '詳細內容請透過電子郵件洽詢。'],
      cta: '以電子郵件洽詢',
      subject: '關於 SpinSpread 的洽詢',
    },
    qa: {
      title: '常見問題',
      items: [
        {
          q: 'lemmy 是一間什麼樣的公司？',
          a: 'lemmy, Inc.（株式会社lemmy）是 2025 年 2 月在東京南青山成立的工作室，協助海外的消費型 App 自然地融入日本的日常生活。代表董事為生田 優輔（Yusuke Ikuta）。',
        },
        {
          q: 'SpinSpread 是什麼？',
          a: 'SpinSpread 是 lemmy 以 TikTok 為核心的創作者服務。我們與日本創作者一起企劃 App 自然融入生活的場景，由創作者在本人帳號發布，並清楚標示為 PR 合作。',
        },
        {
          q: 'SpinSpread 適合哪些企業？',
          a: '正在準備進軍日本，或已在日本上架的海外消費型 App 企業。即使在日本沒有在地團隊也沒關係，與創作者之間的日語溝通，都由 lemmy 負責。',
        },
        {
          q: '要如何與你們聯繫？',
          a: '請寄信至 hello.ceo@lemmyinc.com。簡單介紹您的 App，以及想在日本實現的事，一兩句話就足夠。詳細內容我們會透過電子郵件說明。',
        },
      ],
    },
    company: {
      title: '公司資訊',
      founded: '2025 年 2 月成立',
      ceoRole: '代表董事',
      ceoName: ['生田 優輔', 'Yusuke Ikuta'],
      address: ['〒107-0062', '日本東京都港區南青山3-1-36', '青山丸竹大樓6樓'],
    },
    jsonld: {
      serviceType: '為進軍日本的海外消費型 App 提供、以 TikTok 為核心的創作者服務',
      audience: '正在準備進軍日本或已在日本上架的海外消費型 App 企業',
    },
  },

  fr: {
    code: 'fr',
    meta: {
      title: 'lemmy, Inc. — Des apps du monde, chez elles au Japon',
      description:
        'lemmy, Inc. (株式会社lemmy) est un studio tokyoïte installé à Minami-Aoyama. Avec SpinSpread, des créateurs japonais font entrer les apps étrangères dans le quotidien du Japon.',
      ogImageAlt: 'La tour de Tokyo et les tours de Roppongi dans la lumière dorée du soir',
    },
    ui: {
      skip: 'Aller au contenu',
      menu: 'Menu',
      close: 'Fermer le menu',
      language: 'Langue',
      primaryNav: 'Navigation du site',
      copy: 'Copier',
      copied: 'Copié',
      copiedAnnounce: 'Adresse e-mail copiée',
      copyFailed: 'Copie impossible — sélectionnez l’adresse',
      toTop: 'Haut de page',
    },
    nav: { spinspread: 'SpinSpread', about: 'À propos', qa: 'Questions', company: 'Société', contact: 'Contact' },
    hero: {
      h1: ['Des apps du monde,', 'chez elles au Japon.'],
      lede: [
        'Depuis Minami-Aoyama, à Tokyo, pour les apps venues d’au-delà des mers —',
        'afin qu’on les croise, presque par hasard, au fil des jours.',
      ],
    },
    card: {
      text: ['Par la voix de créateurs japonais,', 'votre app entre dans la vie de tous les jours.'],
      cta: 'Nous écrire',
      imgAlt: 'La tourelle Tatsumi du palais impérial de Tokyo au crépuscule, au-dessus des remparts et des douves',
    },
    about: {
      h2: ['Les belles choses', 'se transmettent', 'd’un coup de cœur à l’autre.'],
      body:
        'lemmy est un studio tokyoïte qui fait découvrir au Japon des applications grand public venues de l’étranger. À travers le regard de créateurs japonais, on les rencontre non pas dans une publicité, mais au détour d’un moment du quotidien. Depuis Minami-Aoyama, nous imaginons avec vous la manière de les faire connaître.',
      figcaption: 'Tokyo · La lumière de la ruelle',
      imgAlt: 'Une ruelle de Tokyo bordée de murs en bois',
    },
    band: {
      h2: ['Comme une lumière de plus', 'qui s’allume au crépuscule.'],
      cap: '→ NO.004 · Des apps qui se fondent dans le quotidien japonais',
    },
    contact: {
      h2: ['Commençons', 'par un simple e-mail.'],
      sub: [
        `Parlez-nous de votre app et de ce que vous espérez au Japon${NBSP}: une ligne suffit.`,
        'Nous vous répondons en détail par e-mail.',
      ],
      cta: 'Envoyer un e-mail',
      subject: 'Demande d’information — SpinSpread',
    },
    qa: {
      title: 'Questions fréquentes',
      items: [
        {
          q: `Qu’est-ce que lemmy, Inc.${NNBSP}?`,
          a: 'lemmy, Inc. (株式会社lemmy) est un studio fondé en février 2025 à Minami-Aoyama, Tokyo. Nous aidons les applications grand public venues de l’étranger à trouver naturellement leur place dans le quotidien japonais. Notre CEO est Yusuke Ikuta.',
        },
        {
          q: `Qu’est-ce que SpinSpread${NNBSP}?`,
          a: `SpinSpread est le service de créateurs de lemmy, pensé d’abord pour TikTok. Avec des créateurs japonais, nous imaginons les moments du quotidien où une app trouve naturellement sa place${NNBSP}; les créateurs les partagent ensuite sur leurs propres comptes, avec une mention PR bien visible.`,
        },
        {
          q: `À qui s’adresse SpinSpread${NNBSP}?`,
          a: `Aux éditeurs d’applications grand public étrangers qui préparent leur lancement au Japon, ou qui y sont déjà disponibles. Nul besoin d’équipe sur place${NBSP}: lemmy se charge de tous les échanges en japonais avec les créateurs.`,
        },
        {
          q: `Comment vous contacter${NNBSP}?`,
          a: `Écrivez-nous à hello.ceo@lemmyinc.com. Quelques mots sur votre app et sur ce que vous souhaitez accomplir au Japon suffisent${NNBSP}; nous vous donnons tous les détails par e-mail.`,
        },
      ],
    },
    company: {
      title: 'Société',
      founded: 'Fondée en février 2025',
      ceoRole: 'Président-directeur général',
      ceoName: ['Yusuke Ikuta', '生田 優輔'],
      address: ['6F Aoyama Marutake Bldg.', '3-1-36 Minami-Aoyama, Minato-ku', 'Tokyo 107-0062, Japon'],
    },
    jsonld: {
      serviceType: 'Service de créateurs pensé pour TikTok, pour les apps grand public étrangères qui arrivent au Japon',
      audience: 'Éditeurs d’applications grand public étrangers qui se lancent ou se développent au Japon',
    },
  },

  de: {
    code: 'de',
    meta: {
      title: 'lemmy, Inc. — Globale Apps, zu Hause in Japan',
      description:
        'lemmy, Inc. (株式会社lemmy) ist ein Studio in Minami-Aoyama, Tokio. Mit SpinSpread bringen japanische Creator internationale Consumer-Apps in den japanischen Alltag.',
      ogImageAlt: 'Tokyo Tower und die Skyline von Roppongi im goldenen Abendlicht',
    },
    ui: {
      skip: 'Zum Inhalt springen',
      menu: 'Menü',
      close: 'Menü schließen',
      language: 'Sprache',
      primaryNav: 'Seitennavigation',
      copy: 'Kopieren',
      copied: 'Kopiert',
      copiedAnnounce: 'E-Mail-Adresse kopiert',
      copyFailed: 'Kopieren nicht möglich – bitte die Adresse markieren',
      toTop: 'Nach oben',
    },
    nav: { spinspread: 'SpinSpread', about: 'Über uns', qa: 'Fragen', company: 'Unternehmen', contact: 'Kontakt' },
    hero: {
      h1: ['Globale Apps,', 'zu Hause in Japan.'],
      lede: [
        'Aus Minami-Aoyama in Tokio, für Apps von jenseits des Meeres –',
        'damit man ihnen im japanischen Alltag ganz beiläufig begegnet.',
      ],
    },
    card: {
      text: ['Mit der Stimme japanischer Creator', 'wird Ihre App Teil des Alltags.'],
      cta: 'Per E-Mail fragen',
      imgAlt: 'Der Tatsumi-Wachturm des Kaiserpalasts in Tokio in der Dämmerung, über Steinmauer und Wassergraben',
    },
    about: {
      h2: ['Gutes spricht sich herum,', 'wenn jemand', 'es wirklich liebt.'],
      body:
        'lemmy ist ein Studio in Tokio, das internationale Consumer-Apps nach Japan bringt. Durch den Blick japanischer Creator begegnen Menschen Ihrer App nicht als Werbung, sondern als kleinem Moment ihres Alltags. Wie dieser erste Kontakt aussieht, überlegen wir gemeinsam mit Ihnen – von Minami-Aoyama aus.',
      figcaption: 'Tokyo · Licht in der Gasse',
      imgAlt: 'Eine stille Tokioter Gasse mit Holzwänden',
    },
    band: {
      h2: ['Wie ein Licht mehr,', 'das in der Dämmerung angeht.'],
      cap: '→ NO.004 · Apps, die ganz selbstverständlich zum japanischen Alltag gehören',
    },
    contact: {
      h2: ['Am Anfang steht', 'eine einfache E-Mail.'],
      sub: [
        'Erzählen Sie uns von Ihrer App und davon, was Sie in Japan vorhaben – ein Satz genügt.',
        'Alle Details besprechen wir per E-Mail.',
      ],
      cta: 'E-Mail schreiben',
      subject: 'Anfrage zu SpinSpread',
    },
    qa: {
      title: 'Gut zu wissen',
      items: [
        {
          q: 'Was ist lemmy, Inc.?',
          a: 'lemmy, Inc. (株式会社lemmy) ist ein Studio in Minami-Aoyama, Tokio, gegründet im Februar 2025. Wir helfen internationalen Consumer-Apps, ganz selbstverständlich ihren Platz im japanischen Alltag zu finden. Unser CEO ist Yusuke Ikuta.',
        },
        {
          q: 'Was ist SpinSpread?',
          a: 'SpinSpread ist der Creator-Service von lemmy, mit TikTok im Mittelpunkt. Gemeinsam mit japanischen Creatorn planen wir Alltagsmomente, in die eine App ganz natürlich passt – veröffentlicht auf den eigenen Accounts der Creator und klar als PR gekennzeichnet.',
        },
        {
          q: 'Für wen ist SpinSpread gedacht?',
          a: 'Für internationale Consumer-App-Unternehmen, die ihren Start in Japan vorbereiten oder hier bereits verfügbar sind. Ein Team vor Ort brauchen Sie nicht: Die gesamte Kommunikation mit den Creatorn auf Japanisch übernimmt lemmy.',
        },
        {
          q: 'Wie erreichen wir Sie?',
          a: 'Schreiben Sie uns an hello.ceo@lemmyinc.com. Ein paar Zeilen zu Ihrer App und zu Ihren Zielen in Japan genügen – alle Details klären wir per E-Mail.',
        },
      ],
    },
    company: {
      title: 'Unternehmen',
      founded: 'Gegründet im Februar 2025',
      ceoRole: 'Geschäftsführer (CEO)',
      ceoName: ['Yusuke Ikuta', '生田 優輔'],
      address: ['6F Aoyama Marutake Bldg.', '3-1-36 Minami-Aoyama, Minato-ku', 'Tokyo 107-0062, Japan'],
    },
    jsonld: {
      serviceType: 'Creator-Service mit TikTok im Mittelpunkt für internationale Consumer-Apps auf dem Weg nach Japan',
      audience: 'Internationale Consumer-App-Unternehmen, die in Japan starten oder wachsen',
    },
  },

  es: {
    code: 'es',
    meta: {
      title: 'lemmy, Inc. — Apps del mundo, en casa en Japón',
      description:
        'lemmy, Inc. (株式会社lemmy) es un estudio de Minami-Aoyama, Tokio. Con SpinSpread, creadores japoneses llevan apps internacionales a la vida diaria de Japón.',
      ogImageAlt: 'La Torre de Tokio y el perfil de Roppongi con la luz dorada del atardecer',
    },
    ui: {
      skip: 'Saltar al contenido',
      menu: 'Menú',
      close: 'Cerrar menú',
      language: 'Idioma',
      primaryNav: 'Navegación del sitio',
      copy: 'Copiar',
      copied: 'Copiado',
      copiedAnnounce: 'Dirección de correo copiada',
      copyFailed: 'No se pudo copiar: selecciona la dirección',
      toTop: 'Volver arriba',
    },
    nav: { spinspread: 'SpinSpread', about: 'Nosotros', qa: 'Preguntas', company: 'Empresa', contact: 'Contacto' },
    hero: {
      h1: ['Apps del mundo,', 'en casa en Japón.'],
      lede: [
        'Desde Minami-Aoyama, en Tokio, para las apps que llegan del otro lado del mar:',
        'que la gente en Japón se las encuentre, sin buscarlas, en su día a día.',
      ],
    },
    card: {
      text: ['A través de la voz de creadores japoneses,', 'tu app se vuelve parte del día a día.'],
      cta: 'Escríbenos',
      imgAlt: 'La torre Tatsumi del Palacio Imperial de Tokio al anochecer, sobre la muralla y el foso',
    },
    about: {
      h2: ['Lo bueno se contagia', 'desde el «me encanta»', 'de alguien.'],
      body:
        'lemmy es un estudio de Tokio que acerca apps de consumo internacionales a Japón. A través de la mirada de creadores japoneses, la gente no las conoce en un anuncio, sino en un pequeño momento de su vida cotidiana. Desde Minami-Aoyama, pensamos contigo la mejor manera de presentarlas.',
      figcaption: 'Tokyo · Luz en el callejón',
      imgAlt: 'Un callejón de Tokio flanqueado por paredes de madera',
    },
    band: {
      h2: ['Como una luz más', 'que se enciende al atardecer.'],
      cap: '→ NO.004 · Apps que se sienten en casa en el Japón cotidiano',
    },
    contact: {
      h2: ['Empecemos', 'con un simple correo.'],
      sub: [
        'Cuéntanos sobre tu app y lo que te gustaría lograr en Japón: basta con una línea.',
        'Te damos todos los detalles por correo.',
      ],
      cta: 'Enviar un correo',
      subject: 'Consulta sobre SpinSpread',
    },
    qa: {
      title: 'Preguntas frecuentes',
      items: [
        {
          q: '¿Qué es lemmy, Inc.?',
          a: 'lemmy, Inc. (株式会社lemmy) es un estudio con sede en Minami-Aoyama, Tokio, fundado en febrero de 2025. Ayudamos a las apps de consumo internacionales a encontrar un lugar natural en la vida diaria de Japón. Nuestro CEO es Yusuke Ikuta.',
        },
        {
          q: '¿Qué es SpinSpread?',
          a: 'SpinSpread es el servicio de creadores de lemmy, pensado primero para TikTok. Junto con creadores japoneses, ideamos los momentos cotidianos en los que una app encaja con naturalidad, y ellos los comparten en sus propias cuentas, siempre identificados como PR.',
        },
        {
          q: '¿Para quién es SpinSpread?',
          a: 'Para empresas internacionales de apps de consumo que preparan su llegada a Japón o que ya están disponibles aquí. No necesitas un equipo local: lemmy se encarga de toda la comunicación en japonés con los creadores.',
        },
        {
          q: '¿Cómo nos ponemos en contacto?',
          a: 'Escríbenos a hello.ceo@lemmyinc.com. Basta con unas líneas sobre tu app y lo que te gustaría lograr en Japón; te damos todos los detalles por correo.',
        },
      ],
    },
    company: {
      title: 'Empresa',
      founded: 'Fundada en febrero de 2025',
      ceoRole: 'Director ejecutivo (CEO)',
      ceoName: ['Yusuke Ikuta', '生田 優輔'],
      address: ['6F Aoyama Marutake Bldg.', '3-1-36 Minami-Aoyama, Minato-ku', 'Tokyo 107-0062, Japón'],
    },
    jsonld: {
      serviceType: 'Servicio de creadores pensado para TikTok, para apps de consumo internacionales que llegan a Japón',
      audience: 'Empresas internacionales de apps de consumo que se lanzan o crecen en Japón',
    },
  },
};
