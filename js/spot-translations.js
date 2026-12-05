/* Shared multilingual spot dictionary. The canonical coordinates, names and Japanese source descriptions remain in data/spots.json. */
(function () {
    "use strict";
    const dictionary = {
    "1": {
        "name": {
            "en": "Senbon Torii (Thousand Torii Gates)",
            "zh": "千本鸟居",
            "ko": "센본 도리이"
        },
        "description": {
            "en": "A popular spot lined with vermilion torii gates, one of Fushimi Inari's signature sights. It is also a great place for photos.",
            "zh": "这里排列着成排的朱红色鸟居，是伏见稻荷最具代表性的景点之一，也很适合拍照。",
            "ko": "후시미 이나리를 대표하는 주홍색 도리이가 줄지어 있는 인기 명소로, 사진 촬영에도 좋습니다."
        },
        "category": {
            "en": "Scenic spot",
            "zh": "景观",
            "ko": "경관"
        }
    },
    "2": {
        "name": {
            "en": "Fushimi Inari Taisha Main Shrine",
            "zh": "伏见稻荷大社本殿",
            "ko": "후시미 이나리 타이샤 본전"
        },
        "description": {
            "en": "The main place of worship at Fushimi Inari Taisha. Visitors are encouraged to begin their visit here.",
            "zh": "这里是伏见稻荷大社的中心参拜场所，建议到访时先来这里参拜。",
            "ko": "후시미 이나리 타이샤의 중심 참배 장소입니다. 방문하면 먼저 이곳에서 참배하는 것을 추천합니다."
        },
        "category": {
            "en": "Shrine",
            "zh": "神社",
            "ko": "신사"
        }
    },
    "3": {
        "name": {
            "en": "Okusha Hohaisho (Inner Shrine)",
            "zh": "奥社奉拜所（奥之院）",
            "ko": "오쿠샤 호하이쇼(오쿠노인)"
        },
        "description": {
            "en": "An important place of worship beyond the Senbon Torii gates, also famous for the Omokaru Stone.",
            "zh": "穿过千本鸟居后即可到达的重要参拜场所，也以“重轻石”闻名。",
            "ko": "센본 도리이를 지나면 나오는 중요한 참배 장소이며, 오모카루 돌로도 유명합니다."
        },
        "category": {
            "en": "Shrine",
            "zh": "神社",
            "ko": "신사"
        }
    },
    "4": {
        "name": {
            "en": "Yotsutsuji Viewpoint",
            "zh": "四之辻观景点",
            "ko": "요쓰쓰지 전망대"
        },
        "description": {
            "en": "A viewpoint overlooking Kyoto City. It is also a convenient place to take a break during the hike.",
            "zh": "这里可以眺望京都市区，也适合在登山途中稍作休息。",
            "ko": "교토 시내를 내려다볼 수 있는 전망 명소로, 산행 중 잠시 쉬어 가기에도 좋습니다."
        },
        "category": {
            "en": "Scenic spot",
            "zh": "景观",
            "ko": "경관"
        }
    },
    "5": {
        "name": {
            "en": "Ichino-mine (First Peak)",
            "zh": "一之峰（稻荷山山顶）",
            "ko": "이치노미네(이나리산 정상)"
        },
        "description": {
            "en": "A sacred place at the summit of Mount Inari and the highest point on the mountain pilgrimage route.",
            "zh": "这里是稻荷山山顶的神圣场所，也是稻荷山巡拜路线的最高处。",
            "ko": "이나리산 정상에 있는 신성한 장소로, 산을 순례하는 길의 가장 높은 지점입니다."
        },
        "category": {
            "en": "Shrine",
            "zh": "神社",
            "ko": "신사"
        }
    },
    "6": {
        "name": {
            "en": "Restroom",
            "zh": "洗手间",
            "ko": "화장실"
        },
        "description": {
            "en": "A wheelchair-accessible restroom is available.",
            "zh": "设有无障碍洗手间。",
            "ko": "휠체어 이용이 가능한 화장실이 있습니다."
        },
        "category": {
            "en": "Restroom",
            "zh": "洗手间",
            "ko": "화장실"
        }
    },
    "7": {
        "name": {
            "en": "Keihan Fushimi-Inari Station",
            "zh": "京阪伏见稻荷站",
            "ko": "게이한 후시미이나리역"
        },
        "description": {
            "en": "A station on the Keihan Railway.",
            "zh": "京阪电车车站。",
            "ko": "게이한 전철 역입니다."
        },
        "category": {
            "en": "Transport",
            "zh": "交通",
            "ko": "교통"
        }
    },
    "8": {
        "name": {
            "en": "JR Inari Station (JR Nara Line)",
            "zh": "JR奈良线稻荷站",
            "ko": "JR 나라선 이나리역"
        },
        "description": {
            "en": "A station on the JR Nara Line.",
            "zh": "JR奈良线车站。",
            "ko": "JR 나라선 역입니다."
        },
        "category": {
            "en": "Transport",
            "zh": "交通",
            "ko": "교통"
        }
    },
    "9": {
        "name": {
            "en": "Fushimi Inari Entrance",
            "zh": "伏见稻荷入口",
            "ko": "후시미 이나리 입구"
        },
        "description": {
            "en": "The entrance to the approach leading to Fushimi Inari Taisha. From here, continue toward the Romon Gate and the main shrine.",
            "zh": "这是通往伏见稻荷大社参道的入口，从这里可前往楼门和本殿方向。",
            "ko": "후시미 이나리 타이샤로 이어지는 참배길 입구입니다. 여기서 누문과 본전 방향으로 이동할 수 있습니다."
        },
        "category": {
            "en": "Shrine",
            "zh": "神社",
            "ko": "신사"
        }
    },
    "13": {
        "name": {
            "en": "Restroom 2",
            "zh": "洗手间②",
            "ko": "화장실 ②"
        },
        "description": {
            "en": "A restroom near Fushimi Inari.",
            "zh": "伏见稻荷周边的洗手间。",
            "ko": "후시미 이나리 주변에 있는 화장실입니다."
        },
        "category": {
            "en": "Restroom",
            "zh": "洗手间",
            "ko": "화장실"
        }
    },
    "14": {
        "name": {
            "en": "Restroom 3",
            "zh": "洗手间③",
            "ko": "화장실 ③"
        },
        "description": {
            "en": "A restroom on the Mount Inari side of the shrine grounds.",
            "zh": "位于伏见稻荷山一侧的洗手间。",
            "ko": "후시미 이나리의 산 쪽에 있는 화장실입니다."
        },
        "category": {
            "en": "Restroom",
            "zh": "洗手间",
            "ko": "화장실"
        }
    },
    "15": {
        "name": {
            "en": "Keihan Ryukoku-daimae-fukakusa Station",
            "zh": "京阪龙谷大前深草站",
            "ko": "게이한 류코쿠다이마에후카쿠사역"
        },
        "description": {
            "en": "A station on the Keihan Railway.",
            "zh": "京阪电车车站。",
            "ko": "게이한 전철 역입니다."
        },
        "category": {
            "en": "Transport",
            "zh": "交通",
            "ko": "교통"
        }
    },
    "16": {
        "name": {
            "en": "Ni-no-mine (Second Peak)",
            "zh": "二之峰",
            "ko": "니노미네(제2봉)"
        },
        "description": {
            "en": "One of the three peaks of Mount Inari. A small shrine near the summit makes this an important stop for worshippers.",
            "zh": "稻荷山三峰之一，山顶附近设有小社，是一处参拜地点。",
            "ko": "이나리산 세 봉우리 중 하나입니다. 정상 부근에 사당이 있어 참배객들이 찾는 장소입니다."
        },
        "category": {
            "en": "Shrine",
            "zh": "神社",
            "ko": "신사"
        }
    },
    "17": {
        "name": {
            "en": "San-no-mine (Third Peak)",
            "zh": "三之峰",
            "ko": "산노미네(제3봉)"
        },
        "description": {
            "en": "A place long visited by worshippers praying for business prosperity and abundant harvests.",
            "zh": "这里长期受到人们信仰，大家在此祈求生意兴隆和五谷丰登。",
            "ko": "장사 번창과 풍년을 기원하는 사람들이 오래전부터 찾아온 신앙의 장소입니다."
        },
        "category": {
            "en": "Shrine",
            "zh": "神社",
            "ko": "신사"
        }
    },
    "18": {
        "name": {
            "en": "Mitsurugisha Shrine",
            "zh": "御剑社",
            "ko": "미쓰루기샤"
        },
        "description": {
            "en": "A shrine traditionally visited by people praying for success in craftsmanship and their work.",
            "zh": "这里自古以来受到祈求手艺精进与工作成功的人们信仰。",
            "ko": "기술과 일의 성공을 기원하는 사람들이 예로부터 참배해 온 곳입니다."
        },
        "category": {
            "en": "Shrine",
            "zh": "神社",
            "ko": "신사"
        }
    },
    "19": {
        "name": {
            "en": "Oseki Okami",
            "zh": "御咳大神",
            "ko": "오세키 오카미"
        },
        "description": {
            "en": "A deity traditionally associated with blessings for throat health and relief from throat ailments.",
            "zh": "以保佑喉咙健康、祈求咽喉疾病痊愈而闻名的神明。",
            "ko": "목 건강과 목 관련 질환의 쾌유에 영험이 있다고 전해지는 신입니다."
        },
        "category": {
            "en": "Shrine",
            "zh": "神社",
            "ko": "신사"
        }
    },
    "20": {
        "name": {
            "en": "Yakuryoku Okami",
            "zh": "药力大神",
            "ko": "야쿠료쿠 오카미"
        },
        "description": {
            "en": "A shrine known for prayers for longevity, recovery from illness, and the health of family members.",
            "zh": "这里以祈求健康长寿、病愈康复和家人健康而闻名。",
            "ko": "장수와 병의 회복, 가족의 건강을 기원하는 사람들이 찾는 신사입니다."
        },
        "category": {
            "en": "Shrine",
            "zh": "神社",
            "ko": "신사"
        }
    },
    "21": {
        "name": {
            "en": "Araki Shrine",
            "zh": "荒木神社",
            "ko": "아라키 신사"
        },
        "description": {
            "en": "A shrine visited by people praying for good relationships and positive connections, including love, work, and personal relationships.",
            "zh": "这里有许多人前来祈求良缘，包括姻缘、恋爱、工作和人际关系方面的美好缘分。",
            "ko": "인연과 연애 성취뿐 아니라 일과 인간관계 등 다양한 좋은 인연을 기원하는 사람들이 찾는 신사입니다."
        },
        "category": {
            "en": "Shrine",
            "zh": "神社",
            "ko": "신사"
        }
    },
    "22": {
        "name": {
            "en": "Kojin Mine Viewpoint",
            "zh": "荒神峰观景台",
            "ko": "고진미네 전망대"
        },
        "description": {
            "en": "A viewpoint offering a wide view of the scenery around Mount Inari.",
            "zh": "这里可以一览稻荷山周边的景色。",
            "ko": "이나리산 주변 풍경을 한눈에 바라볼 수 있는 전망 명소입니다."
        },
        "category": {
            "en": "Scenic spot",
            "zh": "景观",
            "ko": "경관"
        }
    },
    "23": {
        "name": {
            "en": "Daiei Shoten",
            "zh": "大荣商店",
            "ko": "다이에이 상점"
        },
        "description": {
            "en": "A shop near Keihan Fushimi-Inari Station selling alcoholic beverages, local Fushimi sake, Kyoto specialties, dried foods, and souvenirs.",
            "zh": "这是一家靠近京阪伏见稻荷站的酒类与土特产商店，销售伏见当地酒、京都特产、干货等食品。",
            "ko": "게이한 후시미이나리역 가까이에 있는 주류·기념품점입니다. 후시미 지역 술과 교토 특산품, 건어물 등 식품을 판매합니다."
        },
        "category": {
            "en": "Shopping",
            "zh": "购物",
            "ko": "쇼핑"
        }
    },
    "24": {
        "name": {
            "en": "Inari no Iina Matcha Soft-Serve Shop",
            "zh": "稻荷之伊奈抹茶软冰淇淋店",
            "ko": "이나리노 이나 말차 소프트크림 가게"
        },
        "description": {
            "en": "Popular for its rich matcha soft-serve ice cream.",
            "zh": "以浓郁的抹茶软冰淇淋而受欢迎。",
            "ko": "진한 말차 소프트아이스크림으로 인기가 있습니다."
        },
        "category": {
            "en": "Restaurant",
            "zh": "餐饮",
            "ko": "음식점"
        }
    },
    "25": {
        "name": {
            "en": "Nezameya",
            "zh": "祢ざめ家",
            "ko": "네자메야"
        },
        "description": {
            "en": "Famous for its inari sushi, which has a distinctive crunchy texture from hemp seeds.",
            "zh": "以加入麻籽、口感香脆的招牌稻荷寿司而闻名。",
            "ko": "대마씨가 들어가 오독오독한 식감이 특징인 명물 이나리 스시로 유명합니다."
        },
        "category": {
            "en": "Restaurant",
            "zh": "餐饮",
            "ko": "음식점"
        }
    },
    "26": {
        "name": {
            "en": "Kamiya Inari Shop",
            "zh": "加美屋稻荷店",
            "ko": "가미야 이나리점"
        },
        "description": {
            "en": "A great place for Japanese-style cosmetics and souvenirs, including Kyoto-made oil-blotting paper, solid perfume, and hand cream.",
            "zh": "这里汇集了京都产吸油面纸、固体香水和护手霜等日式美妆用品，适合作为伴手礼。",
            "ko": "교토산 기름종이를 비롯해 고체 향수와 핸드크림 등 선물하기 좋은 일본식 화장품을 판매합니다."
        },
        "category": {
            "en": "Shopping",
            "zh": "购物",
            "ko": "쇼핑"
        }
    },
    "27": {
        "name": {
            "en": "Vermillion Cafe",
            "zh": "Vermillion 咖啡馆",
            "ko": "버밀리온 카페"
        },
        "description": {
            "en": "A greenery-surrounded cafe serving specialty coffee and light meals, with vegan options and views of the water.",
            "zh": "一家被绿意环绕的咖啡馆，供应精品咖啡和简餐，也提供纯素餐点，并可欣赏水边风景。",
            "ko": "푸른 자연에 둘러싸인 카페로 스페셜티 커피와 간단한 식사를 제공합니다. 비건 메뉴가 있으며 물가 풍경도 즐길 수 있습니다."
        },
        "category": {
            "en": "Restaurant",
            "zh": "餐饮",
            "ko": "음식점"
        }
    },
    "28": {
        "name": {
            "en": "Chiikawa Mogumogu Honpo Fushimi Store",
            "zh": "吉伊卡哇 Mogumogu 本铺伏见店",
            "ko": "치이카와 모구모구 혼포 후시미점"
        },
        "description": {
            "en": "A Japanese-style shop on the approach to Fushimi Inari Taisha themed around Chiikawa and food. Enjoy limited-edition fox-costume plush toys, Kyoto-style sweets, and photo spots.",
            "zh": "位于伏见稻荷大社参道上的日式商店，以人气角色吉伊卡哇和美食为主题。可以选购限定狐狸装毛绒玩偶、京都风味点心，也有拍照景点。",
            "ko": "후시미 이나리 타이샤 참배길에 있는 일본풍 상점으로, 인기 캐릭터 치이카와와 먹거리를 테마로 합니다. 여우 옷을 입은 한정 봉제인형과 교토풍 과자, 포토존을 즐길 수 있습니다."
        },
        "category": {
            "en": "Shopping",
            "zh": "购物",
            "ko": "쇼핑"
        }
    },
    "29": {
        "name": {
            "en": "Kyoto Katsugyu (Fushimi Inari Taisha-mae)",
            "zh": "京都胜牛 伏见稻荷大社前店",
            "ko": "교토 카츠규 후시미이나리 타이샤마에점"
        },
        "description": {
            "en": "A Kyoto-born beef cutlet restaurant. Carefully selected beef is fried quickly at high temperature for a crisp outside and medium-rare center. Popular choices include beef cutlet set meals with different cuts and a variety of seasonings and sauces, such as dashi soy sauce, sansho pepper salt, and Kyoto curry dipping sauce.",
            "zh": "这是一家源自京都的牛排炸肉店。精选牛肉经高温短时油炸，外层酥脆、内部保持三分至五分熟口感。不同部位的牛排套餐，以及高汤酱油、山椒盐和京都咖喱蘸酱等多种调味方式都很受欢迎。",
            "ko": "교토에서 시작한 규카츠 전문점입니다. 엄선한 소고기를 고온에서 짧게 튀겨 겉은 바삭하고 속은 미디엄 레어로 즐길 수 있습니다. 부위별 규카츠 정식과 다시 간장, 산초 소금, 교토 카레 소스 등 다양한 양념과 소스가 인기입니다."
        },
        "category": {
            "en": "Restaurant",
            "zh": "餐饮",
            "ko": "음식점"
        }
    },
    "30": {
        "name": {
            "en": "Inafuku",
            "zh": "稻福",
            "ko": "이나후쿠"
        },
        "description": {
            "en": "A local favorite offering inari sushi flavored with sesame and burdock, grilled quail and sparrow skewers with a secret sauce, as well as warm noodles and rice bowls.",
            "zh": "这里供应带有芝麻和牛蒡香气的招牌稻荷寿司、用秘制酱汁烤制的鹌鹑和麻雀串烧，以及热汤面和盖饭等深受参拜游客喜爱的料理。",
            "ko": "참깨와 우엉 향이 어우러진 명물 이나리 스시와 비법 소스로 구운 메추라기·참새 꼬치, 따뜻한 면 요리와 덮밥 등을 제공해 참배객들에게 사랑받는 곳입니다."
        },
        "category": {
            "en": "Shopping",
            "zh": "购物",
            "ko": "쇼핑"
        }
    },
    "31": {
        "name": {
            "en": "Aoyama Tobacco Shop",
            "zh": "青山烟草店",
            "ko": "아오야마 담배점"
        },
        "description": {
            "en": "A relaxing stop for visitors, serving amazake, chilled ginger drink (hiyashi ame), and coffee, with benches outside. Smoking is permitted after purchasing a product, and ritual items are also sold.",
            "zh": "这里供应甘酒、冰镇姜味甜饮“冷飴”和咖啡，店门前设有长椅，是参拜游客休息的地方。购买商品后可吸烟，也销售祭祀用品。",
            "ko": "감주와 차가운 생강 음료인 히야시 아메, 커피 등을 제공하며 가게 앞 벤치에서 쉬어 갈 수 있는 곳입니다. 상품을 구매하면 흡연할 수 있고 제례 용품도 취급합니다."
        },
        "category": {
            "en": "Restaurant",
            "zh": "餐饮",
            "ko": "음식점"
        }
    },
    "32": {
        "name": {
            "en": "Crosstop",
            "zh": "Crosstop",
            "ko": "크로스톱"
        },
        "description": {
            "en": "A popular stop for rich matcha and vanilla soft-serve ice cream. Take a sweet break after visiting the Senbon Torii or hiking Mount Inari.",
            "zh": "这里的人气商品是浓郁的抹茶和香草软冰淇淋。游览千本鸟居或参拜稻荷山后，不妨来这里享用甜点、稍作休息。",
            "ko": "진한 말차와 바닐라 소프트아이스크림으로 인기 있는 곳입니다. 센본 도리이를 둘러보거나 이나리산을 참배한 뒤 달콤한 디저트로 잠시 쉬어 가기 좋습니다."
        },
        "category": {
            "en": "Restaurant",
            "zh": "餐饮",
            "ko": "음식점"
        }
    },
    "33": {
        "name": {
            "en": "Hinoya",
            "zh": "日野家",
            "ko": "히노야"
        },
        "description": {
            "en": "A long-established favorite serving grilled sparrow and quail skewers, inari sushi, kitsune udon, soba, rice bowls, and other traditional Japanese dishes.",
            "zh": "这是一家深受参拜游客喜爱的老店，供应烤麻雀和鹌鹑串、稻荷寿司、狐狸乌冬面、荞麦面、盖饭等传统日式料理。",
            "ko": "구운 참새·메추라기 꼬치와 이나리 스시를 비롯해 키츠네 우동, 소바, 덮밥 등 전통 일본 요리를 제공하며 참배객들에게 오랫동안 사랑받아 온 가게입니다."
        },
        "category": {
            "en": "Restaurant",
            "zh": "餐饮",
            "ko": "음식점"
        }
    },
    "34": {
        "name": {
            "en": "Gohachido",
            "zh": "伍八堂",
            "ko": "고하치도"
        },
        "description": {
            "en": "A relaxed stop selling additive-free chirimen sansho made from a traditional restaurant recipe. You can also enjoy domestic raw or grilled oysters and wagyu skewers in a calm space with jazz music.",
            "zh": "这里销售沿用料理店传统配方制作的无添加山椒小鱼干。店内氛围舒适并播放爵士乐，还可以品尝日本国产生蚝、烤生蚝和和牛串。",
            "ko": "요리점의 전통 레시피를 이어받은 무첨가 시라스 산초조림을 판매합니다. 재즈가 흐르는 차분한 실내에서 일본산 생굴과 구운 굴, 와규 꼬치도 즐길 수 있습니다."
        },
        "category": {
            "en": "Shopping",
            "zh": "购物",
            "ko": "쇼핑"
        }
    },
    "35": {
        "name": {
            "en": "Kyoto Souvenirs moments",
            "zh": "京都伴手礼 moments",
            "ko": "교토 기념품 moments"
        },
        "description": {
            "en": "A selection of Kyoto souvenirs, including popular sweets such as Kyo Baum and Kyoto Black Thunder. A good place to find a keepsake of your visit to Fushimi Inari or Kyoto.",
            "zh": "这里汇集了京BAUM、京都黑雷神等人气点心，以及适合作为伏见稻荷参拜、修学旅行或京都观光纪念的特色伴手礼。",
            "ko": "교바움과 교토 블랙선더 등 인기 과자를 비롯해 후시미 이나리 참배나 수학여행, 교토 관광의 추억으로 좋은 교토 기념품을 다양하게 갖추고 있습니다."
        },
        "category": {
            "en": "Shopping",
            "zh": "购物",
            "ko": "쇼핑"
        }
    },
    "36": {
        "name": {
            "en": "Shogoin Yatsuhashi Sohonten (Inari Shop)",
            "zh": "圣护院八桥总本店 稻荷店",
            "ko": "쇼고인 야쓰하시 본점 이나리점"
        },
        "description": {
            "en": "A traditional Kyoto confectionery shop offering fragrant baked yatsuhashi shaped like a koto and soft nama-yatsuhashi called Hijiri, filled with smooth red bean paste, along with seasonal flavors. Popular as a souvenir after visiting the shrine.",
            "zh": "这家京都老字号点心店供应形似日本筝、香气浓郁的烤八桥，以及夹有细腻红豆馅、口感软糯的生八桥“圣”，还有多种季节限定口味，是参拜后的热门伴手礼店。",
            "ko": "고토 모양으로 구워 고소한 야쓰하시와 부드러운 식감에 팥앙금이 들어간 생야쓰하시 ‘히지리’를 비롯해 계절 한정 제품을 판매하는 교토 전통 과자점입니다. 참배 기념 선물로도 사랑받습니다."
        },
        "category": {
            "en": "Shopping",
            "zh": "购物",
            "ko": "쇼핑"
        }
    }
};
    window.FushimiSpotTranslations = dictionary;
    window.getFushimiSpotTranslation = function (spotOrId, field, language) {
        const lang = String(language || localStorage.getItem("language") || "ja").toLowerCase().slice(0, 2);
        if (lang === "ja") return "";
        const id = spotOrId && typeof spotOrId === "object" ? spotOrId.id : spotOrId;
        const entry = dictionary[String(id)];
        const value = entry && entry[field];
        if (value && value[lang] && String(value[lang]).trim()) return String(value[lang]);
        if (field === "time") {
            const source = spotOrId && typeof spotOrId === "object" ? spotOrId.time : "";
            const match = String(source || "").match(/^(\d+)分$/);
            if (match) {
                const amount = Number(match[1]);
                if (lang === "en") return amount === 1 ? "1 min" : `${amount} min`;
                if (lang === "zh") return `${amount}分钟`;
                if (lang === "ko") return `${amount}분`;
            }
        }
        return "";
    };
})();
