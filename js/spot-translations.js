/* Fushimi Inari Smart Guide — spot-name and description translations.
 * Overlay only: data/spots.json remains the single source of spot IDs/coordinates.
 */
(function (global) {
  "use strict";

  const translations = {
    "21": {
      name: {
        en: "Araki Shrine",
        zh: "荒木神社",
        ko: "아라키 신사"
      },
      description: {
        en: "A shrine visited by people praying for good relationships and love, as well as positive connections in work and everyday life.",
        zh: "这里供奉着祈求良缘与爱情顺利的神明，也有许多人前来祈求工作、人际关系等方面的美好缘分。",
        ko: "좋은 인연과 사랑의 성취뿐 아니라 일과 인간관계에서도 좋은 만남이 이루어지기를 바라는 사람들이 찾는 신사입니다."
      }
    },
    "22": {
      name: {
        en: "Kojin Mine Viewpoint",
        zh: "荒神峰观景台",
        ko: "고진미네 전망대"
      },
      description: {
        en: "A scenic viewpoint offering wide-open views across Mount Inari.",
        zh: "这里视野开阔，可以一览稻荷山的景色。",
        ko: "이나리산의 풍경을 한눈에 바라볼 수 있는 전망 명소입니다."
      }
    },
    "23": {
      name: {
        en: "Daiei Shoten",
        zh: "大荣商店",
        ko: "다이에이 상점"
      },
      description: {
        en: "A shop near Fushimi-Inari Station selling local Fushimi sake, Kyoto specialties, dried foods, and souvenirs.",
        zh: "这家商店紧邻伏见稻荷站，销售伏见当地特产酒、京都名产、干货食品和伴手礼。",
        ko: "후시미이나리역 가까이에 있는 상점으로, 후시미 지역 술과 교토 특산품, 건어물 및 기념품을 판매합니다."
      }
    },
    "24": {
      name: {
        en: "Inari no Ina Matcha Soft-Serve Shop",
        zh: "稻荷之伊娜抹茶冰淇淋店",
        ko: "이나리노 이나 말차 소프트 아이스크림 가게"
      },
      description: {
        en: "Popular for its rich matcha soft-serve ice cream.",
        zh: "这里以浓郁的抹茶软冰淇淋而受到欢迎。",
        ko: "진한 말차 소프트 아이스크림으로 인기가 많은 가게입니다."
      }
    },
    "25": {
      name: {
        en: "Nezameya",
        zh: "祢ざめ家",
        ko: "네자메야"
      },
      description: {
        en: "Famous for its signature inari sushi, which has a pleasantly crunchy texture from hemp seeds.",
        zh: "这里以招牌稻荷寿司闻名，寿司中加入了麻籽，口感香脆。",
        ko: "대마씨가 들어 있어 오독오독한 식감이 특징인 명물 이나리 스시로 유명합니다."
      }
    },
    "26": {
      name: {
        en: "Kamiya Inari Store",
        zh: "加美屋 稻荷店",
        ko: "가미야 이나리점"
      },
      description: {
        en: "A Kyoto cosmetics shop offering oil-blotting paper, solid perfume, hand cream, and other Japanese beauty goods that make lovely souvenirs.",
        zh: "这家京都和风美妆店提供京都产吸油面纸、固体香膏、护手霜等商品，适合作为伴手礼。",
        ko: "교토산 기름종이를 비롯해 고체 향수와 핸드크림 등 선물하기 좋은 일본식 화장품을 판매합니다."
      }
    },
    "27": {
      name: {
        en: "Vermillion - cafe",
        zh: "Vermillion 咖啡馆",
        ko: "Vermillion 카페"
      },
      description: {
        en: "A cafe surrounded by greenery, serving quality coffee and light meals, including vegan options. Enjoy the peaceful waterside view.",
        zh: "这是一家被绿意环绕的咖啡馆，提供优质咖啡和简餐，也有纯素选择。还可以欣赏宁静的水边景色。",
        ko: "초록으로 둘러싸인 카페로, 수준 높은 커피와 가벼운 식사, 비건 메뉴를 제공합니다. 물가의 풍경도 즐길 수 있습니다."
      }
    },
    "28": {
      name: {
        en: "Chiikawa Mogumogu Honpo Fushimi Store",
        zh: "吉伊卡哇吃吃本铺 伏见店",
        ko: "치이카와 모구모구 혼포 후시미점"
      },
      description: {
        en: "A Japanese-style shop on the approach to Fushimi Inari Taisha, themed around Chiikawa and food. Find limited-edition fox-costume plush toys, Kyoto-style sweets, and photo spots.",
        zh: "这是一家位于伏见稻荷大社参道上的日式商店，以吉伊卡哇和美食为主题。这里有狐狸装限定玩偶、京都风味点心和拍照景点。",
        ko: "후시미이나리타이샤 참배길에 있는 일본풍 매장으로, 치이카와와 먹거리를 테마로 합니다. 여우 의상 한정 인형과 교토식 과자, 포토 스폿을 즐길 수 있습니다."
      }
    },
    "29": {
      name: {
        en: "Kyoto Katsugyu — Fushimi Inari Taisha-mae",
        zh: "京都胜牛 伏见稻荷大社前店",
        ko: "교토 가츠규 후시미이나리타이샤 앞점"
      },
      description: {
        en: "A Kyoto-born beef-cutlet restaurant known for its crisp exterior and medium-rare center. Choose from different cuts and seasonings such as dashi soy sauce, sansho pepper salt, and Kyoto curry dipping sauce.",
        zh: "这家源自京都的牛排炸肉店以外酥内嫩、中心呈半熟状态的牛排炸肉闻名。可选择不同部位，并搭配高汤酱油、花椒盐或京都咖喱蘸酱等调味。",
        ko: "교토에서 시작된 규카츠 전문점으로, 겉은 바삭하고 속은 미디엄 레어로 익힌 소고기 커틀릿이 인기입니다. 부위별 메뉴와 다시 간장, 산초 소금, 교토식 카레 소스 등을 곁들여 즐길 수 있습니다."
      }
    },
    "30": {
      name: {
        en: "Inafuku",
        zh: "稻福",
        ko: "이나후쿠"
      },
      description: {
        en: "A local favorite serving inari sushi scented with sesame and burdock, grilled quail and sparrow with a secret sauce, as well as noodles and rice bowls.",
        zh: "这里以芝麻和牛蒡香气十足的稻荷寿司、用秘制酱汁烤制的鹌鹑和麻雀串烧而闻名，也提供热面食和盖饭。",
        ko: "참깨와 우엉 향이 어우러진 이나리 스시와 비법 소스로 구운 메추라기·참새 꼬치구이, 따뜻한 면 요리와 덮밥 등을 맛볼 수 있습니다."
      }
    },
    "31": {
      name: {
        en: "Aoyama Tobacco Shop",
        zh: "青山烟草店",
        ko: "아오야마 담배점"
      },
      description: {
        en: "A relaxed stop for visitors, serving amazake, chilled ginger drink, and coffee, with benches outside. The shop also carries ritual goods; smoking is permitted after purchasing an item.",
        zh: "这里提供甘酒、冰镇姜汁饮料和咖啡，店外设有长椅，是游客休息的好去处。店内也销售祭祀用品；购买商品后可以在店前吸烟。",
        ko: "아마자케와 차가운 생강 음료, 커피 등을 제공하며 가게 앞 벤치에서 쉬어 갈 수 있는 곳입니다. 제례용품도 취급하며, 상품을 구매하면 흡연할 수 있습니다."
      }
    },
    "32": {
      name: {
        en: "Crosstop",
        zh: "Crosstop",
        ko: "Crosstop"
      },
      description: {
        en: "A popular break spot for rich matcha and vanilla soft-serve ice cream after exploring the Senbon Torii or visiting Mount Inari.",
        zh: "这里的浓郁抹茶和香草软冰淇淋很受欢迎，适合在游览千本鸟居或稻荷山后稍作休息。",
        ko: "진한 말차와 바닐라 소프트 아이스크림이 인기입니다. 센본도리이를 걷거나 이나리산을 참배한 뒤 쉬어 가기 좋습니다."
      }
    },
    "33": {
      name: {
        en: "Hinoya",
        zh: "日野家",
        ko: "히노야"
      },
      description: {
        en: "A long-loved traditional restaurant serving grilled quail and sparrow, inari sushi, kitsune udon, soba, and rice bowls.",
        zh: "这家深受参拜者喜爱的传统日式餐馆，供应烤鹌鹑和麻雀、稻荷寿司、狐狸乌冬面、荞麦面及盖饭。",
        ko: "구운 메추라기와 참새, 이나리 스시, 키츠네 우동, 소바, 덮밥 등 전통 일본 요리를 제공해 참배객들에게 오랫동안 사랑받아 왔습니다."
      }
    },
    "34": {
      name: {
        en: "Gohachido",
        zh: "伍八堂",
        ko: "고하치도"
      },
      description: {
        en: "A relaxed spot with jazz playing, offering additive-free chirimen sansho made from a traditional restaurant recipe, along with fresh or grilled domestic oysters and wagyu skewers.",
        zh: "这里环境舒适，店内播放着爵士乐，销售传承自料亭配方的无添加山椒小鱼干，也供应日本国产鲜牡蛎、烤牡蛎和和牛串。",
        ko: "재즈가 흐르는 편안한 공간에서 전통 요리점의 조리법을 이어받은 무첨가 잔멸치 산초조림과 일본산 생굴·구운 굴, 와규 꼬치 등을 즐길 수 있습니다."
      }
    },
    "35": {
      name: {
        en: "Kyoto Souvenirs moments",
        zh: "京都伴手礼 moments",
        ko: "교토 기념품 moments"
      },
      description: {
        en: "A souvenir shop carrying Kyoto favorites such as Kyobaum and Kyoto Black Thunder, along with gifts and mementos for shrine visits, school trips, and sightseeing.",
        zh: "这里汇集京ばあむ、京都黑雷神等人气点心，也有适合参拜纪念、修学旅行和观光留念的京都特色伴手礼。",
        ko: "교바움과 교토 블랙썬더 등 인기 과자를 비롯해 신사 참배 기념품과 수학여행·관광 추억으로 간직하기 좋은 교토 선물을 판매합니다."
      }
    },
    "36": {
      name: {
        en: "Shogoin Yatsuhashi Main Store — Inari Branch",
        zh: "圣护院八桥总店 稻荷店",
        ko: "쇼고인 야쓰하시 총본점 이나리점"
      },
      description: {
        en: "Known for fragrant baked yatsuhashi shaped like a koto and soft nama-yatsuhashi filled with chunky red-bean paste. Seasonal flavors are also available, making them popular souvenirs after a shrine visit.",
        zh: "这里以琴形香烤八桥和夹有颗粒红豆馅、口感软糯的生八桥“圣”而闻名，也有多种季节限定口味，是参拜后很受欢迎的伴手礼。",
        ko: "고토 모양의 고소한 구운 야쓰하시와 알갱이 팥앙금이 들어간 쫀득한 생야쓰하시 ‘히지리’로 유명합니다. 계절 한정 맛도 있어 참배 기념 선물로 인기가 많습니다."
      }
    },
    "37": {
      name: {
        en: "Imo Pippi — Fushimi Inari Store",
        zh: "芋Pippi 伏见稻荷店",
        ko: "이모 삐삐 후시미이나리점"
      },
      description: {
        en: "Popular for its purple sweet potato dessert, topped with delicate, 1 mm-thin strands of sweet potato and ice cream.",
        zh: "这里的人气甜品是在冰淇淋上挤出约1毫米细丝状紫薯，外观精致、口感丰富。",
        ko: "약 1mm 두께의 가느다란 자색 고구마를 아이스크림 위에 올린 디저트로 인기가 많습니다."
      }
    },
    "38": {
      name: {
        en: "Osen no Sato Matsuya",
        zh: "Osen no Sato 松屋",
        ko: "오센노사토 마쓰야"
      },
      description: {
        en: "Popular for its fox-shaped ice cream and fox-shaped rice crackers.",
        zh: "这里的狐狸造型冰淇淋和狐狸造型仙贝很受欢迎。",
        ko: "여우 모양 아이스크림과 여우 모양 센베이로 인기가 많은 가게입니다."
      }
    },
    "39": {
      name: {
        en: "Kimono Rental Karen Kyoto",
        zh: "京都 Karen 和服租赁",
        ko: "기모노 렌탈 Karen 교토점"
      },
      description: {
        en: "A kimono and yukata rental shop just a one-minute walk from Fushimi Inari Taisha. Choose from lace, antique, and other styles; you can be ready to go in about 30 minutes. Experienced dressers, fox-mask photo props, and hotel return service are available.",
        zh: "这家和服、浴衣租赁店距离伏见稻荷大社步行仅约1分钟，提供蕾丝、古董风等多种款式，最快约30分钟即可穿戴完毕。店内有经验丰富的着装师、狐狸面具等拍照道具，也支持在酒店归还。",
        ko: "후시미이나리타이샤에서 도보 약 1분 거리에 있는 기모노·유카타 대여점입니다. 레이스와 앤티크 등 다양한 의상이 있으며 약 30분 만에 준비를 마칠 수 있습니다. 숙련된 착장 담당자와 여우 가면 촬영 소품, 호텔 반납 서비스도 제공합니다."
      }
    }
  };

  global.FUSHIMI_SPOT_TRANSLATIONS = Object.freeze(translations);
})(window);
