// ========================================
// Fushimi Inari Smart Guide
// 多言語対応 JavaScript
// 対応言語：日本語 / English / 中文 / 한국어
// ========================================


// ----------------------------------------
// 翻訳データ
// ----------------------------------------

const translations = {

    ja: {

        mapSources: "データ出典",
        mapSourcesTitle: "地図・データの出典",
        mapSourceBase: "地図データ：",
        mapSourceTerrain: "3D地形データ：",
        mapSourceWeather: "天気・日の出／日の入り：",
        mapSourceWeatherNote: "気象データを画面の環境色演出に利用しています。",
        mapSourceRoutes: "一部の徒歩ルート計算：",
        mapSourceFallback: "2D代替地図：",

        // 共通
        home: "ホーム",
        map: "観光マップ",
        planner: "ルート",
        spots: "スポット",
        around: "周辺施設",
        support: "サポート",

        // 言語選択
        selectLanguage: "言語を選択してください",
        pleaseSelectLanguage: "Please Select Your Language",

        // ホーム
        heroTitle: "伏見稲荷をもっと楽しく。",
        heroDescription: "AI観光ルート × GPSマップ × 多言語対応",
        makePlan: "ルートを作る",

        menuTitle: "メニュー",
        spotsDescription: "伏見稲荷のおすすめスポットを探す",
        plannerDescription: "自分だけの観光ルートを作る",
        aroundDescription: "周辺の飲食店や施設を探す",
        supportDescription: "使い方やよくある質問",

        popularTitle: "人気スポット",
        senbonDescription: "伏見稲荷を代表する美しい朱色の鳥居。",
        yotsutsujiDescription: "京都市内を見渡せる絶景スポット。",
        summitDescription: "稲荷山の頂上にあるパワースポット。",

        newsTitle: "お知らせ",
        news1: "多言語対応しました。",
        news2: "AI観光ルート作成機能を公開しました。",
        news3: "GPSマップ機能を利用できます。",

        footer: "Fushimi Inari Smart Guide",

        // ルート作成
        plannerTitle: "観光ルートを作成",
        plannerDescription: "行きたいスポットを選んで、自分だけの観光ルートを作りましょう。",

        searchPlaceholder: "スポットを検索...",

        all: "すべて",
        shrine: "神社",
        scenery: "景観",
        view: "展望",
        hiking: "登山",
        restaurant: "飲食店",
        transport: "交通",

        spotList: "スポット一覧",
        selectedSpots: "選択したスポット",
        noSelectedSpots: "まだスポットが選択されていません。",

        routeInfo: "ルート情報",
        numberOfSpots: "スポット数",
        estimatedTime: "所要時間",
        saveRoute: "ルートを保存",
        mapZoomIn: "地図を拡大",
        mapZoomOut: "地図を縮小",
    },


    en: {

        mapSources: "Data sources",
        mapSourcesTitle: "Map and data sources",
        mapSourceBase: "Basemap:",
        mapSourceTerrain: "3D terrain:",
        mapSourceWeather: "Weather and sunrise/sunset:",
        mapSourceWeatherNote: "Weather data is used to adapt the map's ambient color effects.",
        mapSourceRoutes: "Some walking-route calculations:",
        mapSourceFallback: "2D fallback map:",

        // Common
        home: "Home",
        map: "Map",
        planner: "Route",
        spots: "Spots",
        around: "Nearby",
        support: "Support",

        // Language selection
        selectLanguage: "Please select your language",
        pleaseSelectLanguage: "Please Select Your Language",

        // Home
        heroTitle: "Make Your Fushimi Inari Visit More Fun.",
        heroDescription: "AI Tour Routes × GPS Map × Multilingual Support",
        makePlan: "Create Your Route",

        menuTitle: "Menu",
        spotsDescription: "Find recommended spots around Fushimi Inari",
        plannerDescription: "Create your own sightseeing route",
        aroundDescription: "Find restaurants and facilities nearby",
        supportDescription: "How to use and frequently asked questions",

        popularTitle: "Popular Spots",
        senbonDescription: "The beautiful vermilion torii gates that represent Fushimi Inari.",
        yotsutsujiDescription: "A spectacular viewpoint overlooking Kyoto.",
        summitDescription: "A spiritual spot at the summit of Mount Inari.",

        newsTitle: "News",
        news1: "Multilingual support is now available.",
        news2: "The AI sightseeing route feature is now available.",
        news3: "GPS map functionality is now available.",

        footer: "Fushimi Inari Smart Guide",

        // Route planner
        plannerTitle: "Create a Sightseeing Route",
        plannerDescription: "Choose the spots you want to visit and create your own sightseeing route.",

        searchPlaceholder: "Search spots...",

        all: "All",
        shrine: "Shrine",
        scenery: "Scenery",
        view: "Viewpoint",
        hiking: "Hiking",
        restaurant: "Restaurant",
        transport: "Transport",

        spotList: "Spot List",
        selectedSpots: "Selected Spots",
        noSelectedSpots: "No spots have been selected yet.",

        routeInfo: "Route Information",
        numberOfSpots: "Number of Spots",
        estimatedTime: "Estimated Time",
        saveRoute: "Save Route",
        mapZoomIn: "Zoom in",
        mapZoomOut: "Zoom out",
    },


    zh: {

        mapSources: "数据来源",
        mapSourcesTitle: "地图与数据来源",
        mapSourceBase: "基础地图：",
        mapSourceTerrain: "3D地形：",
        mapSourceWeather: "天气与日出／日落：",
        mapSourceWeatherNote: "天气数据用于调整地图环境色彩效果。",
        mapSourceRoutes: "部分步行路线计算：",
        mapSourceFallback: "2D备用地图：",

        // 通用
        home: "首页",
        map: "观光地图",
        planner: "路线",
        spots: "景点",
        around: "周边设施",
        support: "帮助",

        // 语言选择
        selectLanguage: "请选择语言",
        pleaseSelectLanguage: "Please Select Your Language",

        // 首页
        heroTitle: "让伏见稻荷之旅更加有趣。",
        heroDescription: "AI观光路线 × GPS地图 × 多语言支持",
        makePlan: "创建路线",

        menuTitle: "菜单",
        spotsDescription: "寻找伏见稻荷推荐景点",
        plannerDescription: "创建属于自己的观光路线",
        aroundDescription: "寻找附近的餐厅和设施",
        supportDescription: "使用方法和常见问题",

        popularTitle: "热门景点",
        senbonDescription: "代表伏见稻荷的美丽朱红色鸟居。",
        yotsutsujiDescription: "可以眺望京都市区的绝佳景点。",
        summitDescription: "位于稻荷山山顶的能量景点。",

        newsTitle: "最新消息",
        news1: "现已支持多语言。",
        news2: "AI观光路线功能现已上线。",
        news3: "现在可以使用GPS地图功能。",

        footer: "Fushimi Inari Smart Guide",

        // 路线规划
        plannerTitle: "创建观光路线",
        plannerDescription: "选择想去的景点，创建属于自己的观光路线。",

        searchPlaceholder: "搜索景点...",

        all: "全部",
        shrine: "神社",
        scenery: "景观",
        view: "观景",
        hiking: "登山",
        restaurant: "餐厅",
        transport: "交通",

        spotList: "景点列表",
        selectedSpots: "已选择的景点",
        noSelectedSpots: "尚未选择任何景点。",

        routeInfo: "路线信息",
        numberOfSpots: "景点数量",
        estimatedTime: "预计时间",
        saveRoute: "保存路线",
        mapZoomIn: "放大地图",
        mapZoomOut: "缩小地图",
    },


    ko: {

        mapSources: "데이터 출처",
        mapSourcesTitle: "지도 및 데이터 출처",
        mapSourceBase: "기본 지도:",
        mapSourceTerrain: "3D 지형:",
        mapSourceWeather: "날씨 및 일출／일몰:",
        mapSourceWeatherNote: "날씨 데이터는 지도 주변 색상 효과를 조정하는 데 사용됩니다.",
        mapSourceRoutes: "일부 도보 경로 계산:",
        mapSourceFallback: "2D 대체 지도:",

        // 공통
        home: "홈",
        map: "관광 지도",
        planner: "루트",
        spots: "관광지",
        around: "주변 시설",
        support: "도움말",

        // 언어 선택
        selectLanguage: "언어를 선택해주세요",
        pleaseSelectLanguage: "Please Select Your Language",

        // 홈
        heroTitle: "후시미이나리 여행을 더욱 즐겁게.",
        heroDescription: "AI 관광 루트 × GPS 지도 × 다국어 지원",
        makePlan: "루트 만들기",

        menuTitle: "메뉴",
        spotsDescription: "후시미이나리의 추천 관광지를 찾아보세요",
        plannerDescription: "나만의 관광 루트를 만들어보세요",
        aroundDescription: "주변 음식점과 시설을 찾아보세요",
        supportDescription: "사용 방법 및 자주 묻는 질문",

        popularTitle: "인기 관광지",
        senbonDescription: "후시미이나리를 대표하는 아름다운 주홍색 도리이.",
        yotsutsujiDescription: "교토 시내를 내려다볼 수 있는 절경 명소.",
        summitDescription: "이나리산 정상에 있는 파워 스팟.",

        newsTitle: "공지사항",
        news1: "다국어 지원이 시작되었습니다.",
        news2: "AI 관광 루트 만들기 기능이 공개되었습니다.",
        news3: "GPS 지도 기능을 사용할 수 있습니다.",

        footer: "Fushimi Inari Smart Guide",

        // 루트 만들기
        plannerTitle: "관광 루트 만들기",
        plannerDescription: "방문하고 싶은 관광지를 선택하여 나만의 관광 루트를 만들어보세요.",

        searchPlaceholder: "관광지 검색...",

        all: "전체",
        shrine: "신사",
        scenery: "경관",
        view: "전망",
        hiking: "등산",
        restaurant: "음식점",
        transport: "교통",

        spotList: "관광지 목록",
        selectedSpots: "선택한 관광지",
        noSelectedSpots: "아직 선택한 관광지가 없습니다.",

        routeInfo: "루트 정보",
        numberOfSpots: "관광지 수",
        estimatedTime: "예상 소요 시간",
        saveRoute: "루트 저장",
        mapZoomIn: "지도 확대",
        mapZoomOut: "지도 축소",
    }

};

// V224: complete shared UI labels used by the home, planner, and spot pages.
Object.assign(translations.ja, {
    "appTitle": "伏見稲荷スマートガイド",
    "homeMapTitle": "伏見稲荷マップ",
    "homeIntroEyebrow": "FUSHIMI INARI · SMART GUIDE",
    "plannerCtaDescription": "出発地と目的地を選んで案内開始",
    "discoverSpotsEyebrow": "DISCOVER FUSHIMI INARI",
    "spotsHeroTitle": "スポットを、もっと自由に。",
    "spotsHeroDescription": "気になる場所を見つける。地図で位置を確認する。伏見稲荷の一歩先を、スマートに探してみよう。",
    "categoryEyebrow": "CATEGORY",
    "mapListEyebrow": "MAP & LIST",
    "spotsFeatureTitle": "行きたい場所を、すぐ見つける。",
    "spotsFeatureDescription": "一覧から選んでも、地図から選んでもOK。気になるスポットを選んで詳しい情報を確認できます。",
    "spotsPageTitle": "Fushimi Inari Smart Guide - スポット",
    "mapPageTitle": "観光マップ",
    "reloadMap": "再読み込み",
    "mapSearchLabel": "検索",
    "savedSpots": "保存済み",
    "spotSearchLabel": "スポットを検索",
    "spotSearchPlaceholder": "スポット名・キーワード",
    "closeSearch": "検索を閉じる",
    "showCurrentLocation": "現在地を表示",
    "mapHint": "地図を動かしてスポットを探せます",
    "routeOrder": "ルート順",
    "cancelSelection": "選択をキャンセル",
    "selectSpotPrompt": "スポットを選択してください。",
    "distance": "距離",
    "walkingTime": "徒歩時間",
    "stayDuration": "滞在時間",
    "survey": "アンケート",
    "shareSpotTitle": "スポットをシェア",
    "qrDescription": "QRコードを読み取ると、同じスポットを開けます。",
    "shareLink": "共有リンク",
    "copyLink": "リンクをコピー",
    "share": "共有",
    "savedSpotsDialogTitle": "保存したスポット",
    "noSpotsFound": "条件に合うスポットが見つかりませんでした。",
    "selectSpot": "スポットを選択してください",
    "selectFromMapOrList": "地図または一覧から選択してください。",
    "currentLocation": "現在地",
    "shopping": "買う",
    "eatShop": "食べる・買う",
    "eat": "食べる",
    "buy": "買う",
    "close": "閉じる",
    "mapStatusLoading": "地図を準備しています…",
    "mapStatusFinishing": "地図を仕上げています…",
    "mapStatusReloading": "地図を再読み込みしています…",
    "mapStatusRetry": "地図を読み込めません。通信環境を確認してください。",
    "mapStatusInitError": "地図を起動できませんでした。通信環境を確認して再読み込みしてください。",
    "mapStatusTerrainError": "地形データを読み込めませんでした。地図は表示しています。通信環境を確認して再読み込みしてください。",
    "mapStatusWebglError": "このブラウザでは新しい地図を起動できませんでした。WebGL対応ブラウザか通信環境を確認して再読み込みしてください。",
    "mapStatusRetryButton": "再読み込み",
    "mapProgressLabel": "地図の準備状況"
});

Object.assign(translations.en, {
    "appTitle": "Fushimi Inari Smart Guide",
    "homeMapTitle": "Fushimi Inari Map",
    "homeIntroEyebrow": "FUSHIMI INARI · SMART GUIDE",
    "plannerCtaDescription": "Choose a starting point and destination to begin navigation",
    "discoverSpotsEyebrow": "DISCOVER FUSHIMI INARI",
    "spotsHeroTitle": "Explore the spots your way.",
    "spotsHeroDescription": "Find a place that interests you, check its location on the map, and discover more around Fushimi Inari.",
    "categoryEyebrow": "CATEGORIES",
    "mapListEyebrow": "MAP & LIST",
    "spotsFeatureTitle": "Find the places you want to visit.",
    "spotsFeatureDescription": "Choose a place from the list or directly on the map to view its details.",
    "spotsPageTitle": "Fushimi Inari Smart Guide - Spots",
    "mapPageTitle": "Sightseeing Map",
    "reloadMap": "Reload map",
    "mapSearchLabel": "Search",
    "savedSpots": "Saved",
    "spotSearchLabel": "Search spots",
    "spotSearchPlaceholder": "Spot name or keyword",
    "closeSearch": "Close search",
    "showCurrentLocation": "Show my location",
    "mapHint": "Move the map to explore nearby spots",
    "routeOrder": "Route order",
    "cancelSelection": "Cancel selection",
    "selectSpotPrompt": "Select one or more spots.",
    "distance": "Distance",
    "walkingTime": "Walking time",
    "stayDuration": "Time at spots",
    "survey": "Survey",
    "shareSpotTitle": "Share this spot",
    "qrDescription": "Scan the QR code to open this same spot on another device.",
    "shareLink": "Share link",
    "copyLink": "Copy link",
    "share": "Share",
    "savedSpotsDialogTitle": "Saved spots",
    "noSpotsFound": "No matching spots found.",
    "selectSpot": "Select a spot",
    "selectFromMapOrList": "Choose a spot from the map or the list.",
    "currentLocation": "Current location",
    "shopping": "Shopping",
    "eatShop": "Eat & Shop",
    "eat": "Eat",
    "buy": "Shop",
    "close": "Close",
    "mapStatusLoading": "Preparing the map…",
    "mapStatusFinishing": "Finishing the map setup…",
    "mapStatusReloading": "Reloading the map…",
    "mapStatusRetry": "The map could not be loaded. Check your internet connection.",
    "mapStatusInitError": "The map could not be started. Check your connection and reload the page.",
    "mapStatusTerrainError": "Terrain data could not be loaded. The map is still available. Check your connection and reload the page.",
    "mapStatusWebglError": "This browser could not start the new map. Use a WebGL-compatible browser and check your connection, then reload the page.",
    "mapStatusRetryButton": "Reload",
    "mapProgressLabel": "Map loading progress"
});

Object.assign(translations.zh, {
    "appTitle": "伏见稻荷智能导览",
    "homeMapTitle": "伏见稻荷地图",
    "homeIntroEyebrow": "FUSHIMI INARI · SMART GUIDE",
    "plannerCtaDescription": "选择出发地和目的地，开始导航",
    "discoverSpotsEyebrow": "探索伏见稻荷",
    "spotsHeroTitle": "自由探索伏见稻荷景点。",
    "spotsHeroDescription": "发现感兴趣的地点，在地图上确认位置，轻松探索伏见稻荷的更多精彩。",
    "categoryEyebrow": "类别",
    "mapListEyebrow": "地图与列表",
    "spotsFeatureTitle": "快速找到想去的地方。",
    "spotsFeatureDescription": "您可以从列表或地图中选择景点，查看详细信息。",
    "spotsPageTitle": "伏见稻荷智能导览 - 景点",
    "mapPageTitle": "观光地图",
    "reloadMap": "重新加载",
    "mapSearchLabel": "搜索",
    "savedSpots": "已收藏",
    "spotSearchLabel": "搜索景点",
    "spotSearchPlaceholder": "景点名称或关键词",
    "closeSearch": "关闭搜索",
    "showCurrentLocation": "显示当前位置",
    "mapHint": "移动地图以探索周边景点",
    "routeOrder": "路线顺序",
    "cancelSelection": "取消选择",
    "selectSpotPrompt": "请选择一个或多个景点。",
    "distance": "距离",
    "walkingTime": "步行时间",
    "stayDuration": "停留时间",
    "survey": "问卷调查",
    "shareSpotTitle": "分享此景点",
    "qrDescription": "扫描二维码即可在其他设备上打开同一景点。",
    "shareLink": "分享链接",
    "copyLink": "复制链接",
    "share": "分享",
    "savedSpotsDialogTitle": "已收藏的景点",
    "noSpotsFound": "没有找到符合条件的景点。",
    "selectSpot": "请选择景点",
    "selectFromMapOrList": "请从地图或列表中选择景点。",
    "currentLocation": "当前位置",
    "shopping": "购物",
    "eatShop": "餐饮与购物",
    "eat": "餐饮",
    "buy": "购物",
    "close": "关闭",
    "mapStatusLoading": "正在准备地图…",
    "mapStatusFinishing": "正在完成地图设置…",
    "mapStatusReloading": "正在重新加载地图…",
    "mapStatusRetry": "无法加载地图。请检查网络连接。",
    "mapStatusInitError": "无法启动地图。请检查网络连接后重新加载页面。",
    "mapStatusTerrainError": "无法加载地形数据，但地图仍可使用。请检查网络连接后重新加载页面。",
    "mapStatusWebglError": "此浏览器无法启动新版地图。请使用支持 WebGL 的浏览器，检查网络连接后重新加载页面。",
    "mapStatusRetryButton": "重新加载",
    "mapProgressLabel": "地图加载进度"
});

Object.assign(translations.ko, {
    "appTitle": "후시미 이나리 스마트 가이드",
    "homeMapTitle": "후시미 이나리 지도",
    "homeIntroEyebrow": "FUSHIMI INARI · SMART GUIDE",
    "plannerCtaDescription": "출발지와 목적지를 선택하고 안내를 시작하세요",
    "discoverSpotsEyebrow": "후시미 이나리 둘러보기",
    "spotsHeroTitle": "관광지를 더 자유롭게 둘러보세요.",
    "spotsHeroDescription": "관심 있는 장소를 찾고 지도에서 위치를 확인하며 후시미 이나리의 더 많은 매력을 발견해 보세요.",
    "categoryEyebrow": "카테고리",
    "mapListEyebrow": "지도 및 목록",
    "spotsFeatureTitle": "가고 싶은 장소를 빠르게 찾아보세요.",
    "spotsFeatureDescription": "목록이나 지도에서 장소를 선택해 자세한 정보를 확인할 수 있습니다.",
    "spotsPageTitle": "후시미 이나리 스마트 가이드 - 관광지",
    "mapPageTitle": "관광 지도",
    "reloadMap": "다시 불러오기",
    "mapSearchLabel": "검색",
    "savedSpots": "저장됨",
    "spotSearchLabel": "관광지 검색",
    "spotSearchPlaceholder": "관광지 이름 또는 키워드",
    "closeSearch": "검색 닫기",
    "showCurrentLocation": "현재 위치 표시",
    "mapHint": "지도를 움직여 주변 관광지를 찾아보세요",
    "routeOrder": "경로 순서",
    "cancelSelection": "선택 취소",
    "selectSpotPrompt": "관광지를 하나 이상 선택하세요.",
    "distance": "거리",
    "walkingTime": "도보 시간",
    "stayDuration": "체류 시간",
    "survey": "설문조사",
    "shareSpotTitle": "관광지 공유",
    "qrDescription": "QR 코드를 스캔하면 다른 기기에서도 같은 장소를 열 수 있습니다.",
    "shareLink": "공유 링크",
    "copyLink": "링크 복사",
    "share": "공유",
    "savedSpotsDialogTitle": "저장한 관광지",
    "noSpotsFound": "조건에 맞는 관광지를 찾을 수 없습니다.",
    "selectSpot": "관광지를 선택하세요",
    "selectFromMapOrList": "지도 또는 목록에서 관광지를 선택하세요.",
    "currentLocation": "현재 위치",
    "shopping": "쇼핑",
    "eatShop": "먹기·쇼핑",
    "eat": "먹기",
    "buy": "쇼핑",
    "close": "닫기",
    "mapStatusLoading": "지도를 준비하고 있습니다…",
    "mapStatusFinishing": "지도 설정을 마무리하고 있습니다…",
    "mapStatusReloading": "지도를 다시 불러오고 있습니다…",
    "mapStatusRetry": "지도를 불러오지 못했습니다. 네트워크 연결을 확인해 주세요.",
    "mapStatusInitError": "지도를 시작할 수 없습니다. 네트워크 연결을 확인하고 페이지를 새로고침해 주세요.",
    "mapStatusTerrainError": "지형 데이터를 불러오지 못했지만 지도는 표시됩니다. 네트워크 연결을 확인하고 다시 불러와 주세요.",
    "mapStatusWebglError": "이 브라우저에서는 새 지도를 시작할 수 없습니다. WebGL을 지원하는 브라우저와 네트워크 연결을 확인한 뒤 다시 불러와 주세요.",
    "mapStatusRetryButton": "다시 불러오기",
    "mapProgressLabel": "지도 준비 진행률"
});

// V224 additional spot-page labels and item actions.
Object.assign(translations.ja, { spotsHeroWord: "スポット", spotsHeroTail: "もっと自由に。", officialSite: "公式サイト", noSpots: "該当するスポットがありません。", toggleSpotList: "上下にスワイプしてスポット一覧を開閉", closeEatShop: "食べる・買うを閉じる" });
Object.assign(translations.en, { spotsHeroWord: "Spots", spotsHeroTail: "Explore freely.", officialSite: "Official website", noSpots: "No matching spots found.", toggleSpotList: "Swipe up or down to open or close the spot list", closeEatShop: "Close Eat & Shop" });
Object.assign(translations.zh, { spotsHeroWord: "景点", spotsHeroTail: "自由探索。", officialSite: "官方网站", noSpots: "没有符合条件的景点。", toggleSpotList: "上下滑动以展开或收起景点列表", closeEatShop: "关闭餐饮与购物" });
Object.assign(translations.ko, { spotsHeroWord: "관광지", spotsHeroTail: "더 자유롭게.", officialSite: "공식 웹사이트", noSpots: "조건에 맞는 관광지가 없습니다.", toggleSpotList: "위아래로 밀어 관광지 목록을 열거나 닫으세요", closeEatShop: "먹기·쇼핑 닫기" });



// ----------------------------------------
// 現在の言語を取得
// ----------------------------------------

function getLanguage() {

    return localStorage.getItem("language") || "ja";

}


// ----------------------------------------
// 翻訳文字列を取得
// ----------------------------------------

function t(key) {

    const language = getLanguage();

    if (
        translations[language] &&
        translations[language][key]
    ) {
        return translations[language][key];
    }

    // 翻訳がない場合は日本語を使用
    if (translations.ja[key]) {
        return translations.ja[key];
    }

    // それでもない場合
    return key;

}


// ----------------------------------------
// ページ内の翻訳を適用
// ----------------------------------------

function applyLanguage() {

    const language = getLanguage();

    // HTMLの言語を変更
    document.documentElement.lang = language;


    // data-i18n のある要素を翻訳
    document.querySelectorAll("[data-i18n]").forEach(function(element) {

        const key = element.getAttribute("data-i18n");

        element.textContent = t(key);

    });


    // placeholderを翻訳
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function(element) {

        const key = element.getAttribute("data-i18n-placeholder");

        element.placeholder = t(key);

    });

    // Accessible control labels and hover titles.
    document.querySelectorAll("[data-i18n-aria-label]").forEach(function(element) {
        element.setAttribute("aria-label", t(element.getAttribute("data-i18n-aria-label")));
    });
    document.querySelectorAll("[data-i18n-title]").forEach(function(element) {
        element.setAttribute("title", t(element.getAttribute("data-i18n-title")));
    });


    // 言語選択ボックス
    const languageSelect = document.getElementById("languageSelect");

    if (languageSelect) {

        languageSelect.value = language;

        languageSelect.addEventListener("change", function() {

            changeLanguage(this.value);

        });

    }

}


// ----------------------------------------
// 言語を選択
// ----------------------------------------

function selectLanguage(language) {

    localStorage.setItem("language", language);

    // The index starts offline preparation as soon as it opens. Once a visitor
    // chooses a language, show the startup screen until essential files are ready.
    if (window.FushimiAppBoot && typeof window.FushimiAppBoot.start === "function") {
        window.FushimiAppBoot.start(language);
        return;
    }

    window.location.href = "home.html";

}


// ----------------------------------------
// ページ上で言語を変更
// ----------------------------------------

function changeLanguage(language) {

    localStorage.setItem("language", language);

    location.reload();

}


// ----------------------------------------
// 言語選択をリセット
// ----------------------------------------

function resetLanguage() {

    localStorage.removeItem("language");

    window.location.href = "index.html";

}


// ----------------------------------------
// ページ読み込み時
// ----------------------------------------

// Language initialization is attached after all locale dictionaries below.

// V224.1: finish remaining navigation, sensor and accessibility strings in all supported languages.
Object.assign(translations.ja, {
    plannerCtaAria: "ルートを作成。出発地と目的地を選んで案内開始",
    selectSpotEyebrow: "スポットを選択",
    alertGoogleFormUrl: "GoogleフォームのURLを取得できませんでした。",
    alertSelectAtLeastOne: "まずスポットを1か所以上選択してください。",
    alertCheckViaDestination: "経由地と到着地を確認してください。",
    alertRouteCreateFailed: "ルートを作成できませんでした。参道データを確認してください。",
    alertChooseSpotBeforeRoute: "先にスポットを選択してルートを作成してください。",
    alertLocationPermission: "現在地を取得できません。位置情報を許可するか、先に現在地を取得してください。",
    routeModeRecommended: "観光おすすめ",
    routeModeVia: "経由地指定",
    routeModeShortest: "最短ルート",
    originFromCurrent: "現在地から",
    originFromStart: "出発地から",
    navNextDestination: "次の目的地：",
    navStartFromCurrent: "現在地からルートを開始できます",
    navCurrentLocationAvailable: "現在地あり",
    navGetCurrentLocation: "現在地を取得してください",
    navActive: "ナビ中",
    navNext: "次",
    navStopped: "ナビ終了",
    navStoppedTitle: "ナビゲーションを終了しました",
    navArrived: "到着",
    navCompleted: "ルート完了",
    navArrivalMessage: "到着しました！",
    navSurveyPrompt: "旅の感想をアンケートで教えてください。",
    navSurveyButton: "アンケートへ",
    navFollowPath: "参道に沿って進んでください",
    navNextStopSoon: "まもなく次の目的地です",
    navDestinationDistance: "目的地まで {meters} m",
    navTurnDistance: "曲がるまで {turnMeters} m · 目的地まで {meters} m",
    navTurnRight: "約{meters} m先を右へ",
    navTurnLeft: "約{meters} m先を左へ",
    navRemaining: "ナビ中 · 残り {meters} m",
    navRemainingArrival: "ナビ中 · 残り {meters} m · 到着 {time}",
    navArriveAt: "到着 {time}",
    navNextDestinationDistance: "次の目的地まで {meters} m",
    navSensorEnable: "GPSが弱いとき：センサー測位をON",
    navSensorEnableActive: "センサー測位 ON · 補助中",
    navSensorPermissionChecking: "歩行・方角センサーの利用許可を確認しています…",
    navSensorActiveGps: "歩行・方角センサー ON · GPSと常時併用中",
    navSensorUnavailableGps: "センサーは利用できないためGPSで案内します",
    navSensorRouteNotFound: "参道ルートを検出できません。GPSの回復を待っています",
    navSensorEstimating: "GPSが不安定なため、歩行・方角センサーで位置を推定中",
    navGpsMeasuringSensorWait: "GPS測位中 · センサーは位置補助として待機中",
    navGpsMeasuringFollow: "GPS測位中 · 現在地を自動追従しています",
    navGpsLowSensorAssist: "GPS精度が低下中 · センサーで補助します",
    navGpsLow: "GPS精度が低下しています（約{meters} m）",
    navGpsSensorEstimate: "GPSを取得できません。歩行センサーによる推定を試みています",
    navGpsUnavailableSensor: "GPS位置情報を取得できません。センサー測位を有効にできます",
    navSensorAfterStart: "センサー測位はナビ開始後に有効化できます",
    navSensorUnsupported: "このブラウザではセンサー測位を利用できません",
    navSensorPermissionDenied: "許可されなかったためGPSで案内します",
    navSensorReady: "センサー測位 ON。端末を歩く向きに持ってください。GPSが弱い場所で歩行・方角を使って位置を補助します",
    navEstimatedLocation: "センサー推定位置 · GPSの回復待ち"
});
Object.assign(translations.en, {
    plannerCtaAria: "Create a route. Choose a starting point and destination to begin guidance",
    selectSpotEyebrow: "SELECT A SPOT",
    alertGoogleFormUrl: "The Google Form URL could not be retrieved.",
    alertSelectAtLeastOne: "Please select at least one spot first.",
    alertCheckViaDestination: "Check the via points and destination.",
    alertRouteCreateFailed: "Could not create the route. Please check the shrine path data.",
    alertChooseSpotBeforeRoute: "Select a spot and create a route first.",
    alertLocationPermission: "Your location is unavailable. Allow location access or get your current location first.",
    routeModeRecommended: "Recommended tour",
    routeModeVia: "Via points",
    routeModeShortest: "Shortest route",
    originFromCurrent: "From current location",
    originFromStart: "From start",
    navNextDestination: "Next destination: ",
    navStartFromCurrent: "You can start the route from your current location",
    navCurrentLocationAvailable: "Current location available",
    navGetCurrentLocation: "Get your current location",
    navActive: "Navigation active",
    navNext: "Next",
    navStopped: "Navigation stopped",
    navStoppedTitle: "Navigation has ended",
    navArrived: "Arrived",
    navCompleted: "Route completed",
    navArrivalMessage: "You have arrived!",
    navSurveyPrompt: "Please tell us about your visit in a short survey.",
    navSurveyButton: "Open survey",
    navFollowPath: "Follow the shrine path",
    navNextStopSoon: "You are approaching the next destination",
    navDestinationDistance: "{meters} m to destination",
    navTurnDistance: "Turn in {turnMeters} m · {meters} m to destination",
    navTurnRight: "Turn right in about {meters} m",
    navTurnLeft: "Turn left in about {meters} m",
    navRemaining: "Navigating · {meters} m remaining",
    navRemainingArrival: "Navigating · {meters} m remaining · Arrival {time}",
    navArriveAt: "Arrival {time}",
    navNextDestinationDistance: "{meters} m to next destination",
    navSensorEnable: "Enable motion sensing when GPS is weak",
    navSensorEnableActive: "Motion sensing ON · Assisting",
    navSensorPermissionChecking: "Checking motion and heading sensor permission…",
    navSensorActiveGps: "Motion and heading sensors ON · Used with GPS",
    navSensorUnavailableGps: "Sensors unavailable. Continuing with GPS.",
    navSensorRouteNotFound: "The shrine path was not detected. Waiting for GPS to recover.",
    navSensorEstimating: "GPS is unstable. Estimating your position with motion and heading sensors.",
    navGpsMeasuringSensorWait: "GPS fix acquired · Sensors standing by",
    navGpsMeasuringFollow: "GPS fix acquired · Following your location",
    navGpsLowSensorAssist: "GPS accuracy is low · Sensors are assisting",
    navGpsLow: "GPS accuracy is low (about {meters} m)",
    navGpsSensorEstimate: "GPS unavailable. Trying to estimate your position with the step sensor.",
    navGpsUnavailableSensor: "GPS location unavailable. You can enable sensor positioning.",
    navSensorAfterStart: "Sensor positioning can be enabled after navigation starts.",
    navSensorUnsupported: "Sensor positioning is not available in this browser.",
    navSensorPermissionDenied: "Permission was not granted. Continuing with GPS.",
    navSensorReady: "Sensor positioning ON. Hold your device in your walking direction. Motion and heading sensors assist when GPS is weak.",
    navEstimatedLocation: "Sensor-estimated location · Waiting for GPS"
});
Object.assign(translations.zh, {
    plannerCtaAria: "创建路线。选择出发地和目的地开始导航",
    selectSpotEyebrow: "选择景点",
    alertGoogleFormUrl: "无法获取 Google 表单链接。",
    alertSelectAtLeastOne: "请先至少选择一个景点。",
    alertCheckViaDestination: "请确认途经点和目的地。",
    alertRouteCreateFailed: "无法创建路线。请检查参道路线数据。",
    alertChooseSpotBeforeRoute: "请先选择景点并创建路线。",
    alertLocationPermission: "无法获取当前位置。请允许定位权限，或先获取当前位置。",
    routeModeRecommended: "推荐观光路线",
    routeModeVia: "指定途经点",
    routeModeShortest: "最短路线",
    originFromCurrent: "从当前位置出发",
    originFromStart: "从起点出发",
    navNextDestination: "下一个目的地：",
    navStartFromCurrent: "可以从当前位置开始导航",
    navCurrentLocationAvailable: "已获取当前位置",
    navGetCurrentLocation: "请获取当前位置",
    navActive: "导航中",
    navNext: "下一站",
    navStopped: "导航已结束",
    navStoppedTitle: "导航已停止",
    navArrived: "已到达",
    navCompleted: "路线已完成",
    navArrivalMessage: "已到达目的地！",
    navSurveyPrompt: "欢迎通过问卷分享您的旅行感受。",
    navSurveyButton: "填写问卷",
    navFollowPath: "请沿着参道前进",
    navNextStopSoon: "即将到达下一个目的地",
    navDestinationDistance: "距离目的地 {meters} 米",
    navTurnDistance: "{turnMeters} 米后转弯 · 距离目的地 {meters} 米",
    navTurnRight: "约 {meters} 米后右转",
    navTurnLeft: "约 {meters} 米后左转",
    navRemaining: "导航中 · 剩余 {meters} 米",
    navRemainingArrival: "导航中 · 剩余 {meters} 米 · 预计到达 {time}",
    navArriveAt: "预计到达 {time}",
    navNextDestinationDistance: "距离下一个目的地 {meters} 米",
    navSensorEnable: "GPS信号弱时启用传感器定位",
    navSensorEnableActive: "传感器定位已开启 · 辅助中",
    navSensorPermissionChecking: "正在确认运动与方向传感器权限…",
    navSensorActiveGps: "运动与方向传感器已开启 · 与GPS同时使用",
    navSensorUnavailableGps: "传感器不可用，继续使用GPS导航。",
    navSensorRouteNotFound: "未检测到参道路线，正在等待GPS恢复。",
    navSensorEstimating: "GPS不稳定，正在使用运动与方向传感器估算位置。",
    navGpsMeasuringSensorWait: "GPS定位成功 · 传感器待命",
    navGpsMeasuringFollow: "GPS定位成功 · 正在跟随当前位置",
    navGpsLowSensorAssist: "GPS精度较低 · 传感器辅助定位中",
    navGpsLow: "GPS精度较低（约 {meters} 米）",
    navGpsSensorEstimate: "无法获取GPS，正在尝试使用步行传感器估算位置。",
    navGpsUnavailableSensor: "无法获取GPS位置。可以启用传感器定位。",
    navSensorAfterStart: "开始导航后即可启用传感器定位。",
    navSensorUnsupported: "此浏览器不支持传感器定位。",
    navSensorPermissionDenied: "未获得权限，将继续使用GPS导航。",
    navSensorReady: "传感器定位已开启。请将设备保持在行走方向，GPS信号较弱时将用运动与方向传感器辅助定位。",
    navEstimatedLocation: "传感器估算位置 · 等待GPS恢复"
});
Object.assign(translations.ko, {
    plannerCtaAria: "경로 만들기. 출발지와 목적지를 선택해 안내를 시작하세요",
    selectSpotEyebrow: "관광지 선택",
    alertGoogleFormUrl: "Google 설문지 URL을 가져오지 못했습니다.",
    alertSelectAtLeastOne: "먼저 관광지를 하나 이상 선택하세요.",
    alertCheckViaDestination: "경유지와 목적지를 확인하세요.",
    alertRouteCreateFailed: "경로를 만들 수 없습니다. 참배길 데이터를 확인하세요.",
    alertChooseSpotBeforeRoute: "먼저 관광지를 선택하고 경로를 만드세요.",
    alertLocationPermission: "현재 위치를 가져올 수 없습니다. 위치 권한을 허용하거나 먼저 현재 위치를 가져오세요.",
    routeModeRecommended: "추천 관광 경로",
    routeModeVia: "경유지 지정",
    routeModeShortest: "최단 경로",
    originFromCurrent: "현재 위치에서 출발",
    originFromStart: "출발지에서 출발",
    navNextDestination: "다음 목적지: ",
    navStartFromCurrent: "현재 위치에서 경로 안내를 시작할 수 있습니다",
    navCurrentLocationAvailable: "현재 위치 확인됨",
    navGetCurrentLocation: "현재 위치를 가져오세요",
    navActive: "안내 중",
    navNext: "다음",
    navStopped: "안내 종료",
    navStoppedTitle: "내비게이션이 종료되었습니다",
    navArrived: "도착",
    navCompleted: "경로 완료",
    navArrivalMessage: "목적지에 도착했습니다!",
    navSurveyPrompt: "여행 소감을 설문으로 알려 주세요.",
    navSurveyButton: "설문 참여",
    navFollowPath: "참배길을 따라 이동하세요",
    navNextStopSoon: "곧 다음 목적지에 도착합니다",
    navDestinationDistance: "목적지까지 {meters} m",
    navTurnDistance: "{turnMeters} m 앞에서 회전 · 목적지까지 {meters} m",
    navTurnRight: "약 {meters} m 앞에서 오른쪽으로",
    navTurnLeft: "약 {meters} m 앞에서 왼쪽으로",
    navRemaining: "안내 중 · 남은 거리 {meters} m",
    navRemainingArrival: "안내 중 · 남은 거리 {meters} m · 도착 예정 {time}",
    navArriveAt: "도착 예정 {time}",
    navNextDestinationDistance: "다음 목적지까지 {meters} m",
    navSensorEnable: "GPS 신호가 약할 때 센서 위치 측정 켜기",
    navSensorEnableActive: "센서 위치 측정 ON · 보조 중",
    navSensorPermissionChecking: "동작 및 방향 센서 권한을 확인하고 있습니다…",
    navSensorActiveGps: "동작 및 방향 센서 ON · GPS와 함께 사용 중",
    navSensorUnavailableGps: "센서를 사용할 수 없어 GPS로 안내합니다.",
    navSensorRouteNotFound: "참배길 경로를 찾지 못했습니다. GPS가 복구될 때까지 기다리는 중입니다.",
    navSensorEstimating: "GPS가 불안정하여 동작 및 방향 센서로 위치를 추정하고 있습니다.",
    navGpsMeasuringSensorWait: "GPS 측위 완료 · 센서 대기 중",
    navGpsMeasuringFollow: "GPS 측위 완료 · 현재 위치 추적 중",
    navGpsLowSensorAssist: "GPS 정확도가 낮습니다 · 센서로 보조 중",
    navGpsLow: "GPS 정확도가 낮습니다 (약 {meters} m)",
    navGpsSensorEstimate: "GPS를 사용할 수 없습니다. 보행 센서로 위치 추정을 시도합니다.",
    navGpsUnavailableSensor: "GPS 위치를 가져올 수 없습니다. 센서 위치 측정을 켤 수 있습니다.",
    navSensorAfterStart: "안내를 시작한 후 센서 위치 측정을 사용할 수 있습니다.",
    navSensorUnsupported: "이 브라우저에서는 센서 위치 측정을 사용할 수 없습니다.",
    navSensorPermissionDenied: "권한이 허용되지 않아 GPS로 안내합니다.",
    navSensorReady: "센서 위치 측정 ON. 기기를 걷는 방향으로 들고 이동하세요. GPS가 약한 곳에서는 동작 및 방향 센서가 위치를 보조합니다.",
    navEstimatedLocation: "센서 추정 위치 · GPS 복구 대기"
});



// V224.2: additional route-control and source-credit wording.
Object.assign(translations.ja, {
    startNavigationButton: "現在地からナビ開始",
    stopNavigationButton: "ナビを終了",
    followLocationButton: "現在地に戻る",
    creditBaseTitle: "3Dベースマップ：",
    creditBaseDescription: "道路・地名・建物などの地理データ。表示スタイルはOpenFreeMap Positronです。",
    creditTerrainTitle: "3D標高・地形データ：",
    creditTerrainDescription: "AWS Terrarium形式の標高タイルを使用します。提供元の説明ではSRTM、GMTED2010などの標高データを利用しています。",
    creditFallbackTitle: "2D代替地図・スポット一覧地図：",
    creditFallbackDescription: "3D地図が使えない場合のCARTO Positronと、スポット一覧ページのOpenStreetMapタイルに関する表記です。",
    creditWeatherTitle: "天気・日の出／日の入り：",
    creditWeatherDescription: "現在天気と日の出・日の入り時刻を、地図上部の環境色演出に利用します。",
    creditDataTitle: "伏見稲荷周辺のスポット・参道データ：",
    creditDataDescription: "プロジェクト内で管理している編集データです。現行JSONには個々の情報や写真の原典・更新日を記録する欄がないため、項目ごとの出典は特定できません。",
    creditOSRMTitle: "一般道路の徒歩ルート補助：",
    creditOSRMDescription: "伏見稲荷エリア外などで、アプリ内の参道データを補う場合にOSRMの公開ルーティングサービスを利用します。",
    creditLocationTitle: "現在地・端末センサー：",
    creditLocationDescription: "端末・ブラウザ標準の位置情報、歩行・方位センサー機能を使用します。利用可否と精度は端末・ブラウザに依存します。",
    creditTimetableTitle: "駅の時刻表（外部公式ページへのリンク）：",
    creditTimetableDescription: "時刻表データをアプリ内に取り込むのではなく、各鉄道会社の公式ページを開きます。",
    creditCrowdTitle: "伏見稲荷の混雑予報（外部公式ページへのリンク）：",
    creditCrowdDescription: "アプリ内に混雑データを取り込まず、公式ページを別画面で開きます。",
    creditQRTitle: "共有用QRコード生成：",
    creditQRDescription: "スポット共有用QR画像の生成に利用します。",
    creditLibraryTitle: "地図表示ライブラリ・配信CDN：",
    creditLibraryDescription: "地図の描画・既存スポットレイヤー表示に使うソフトウェアです（地理データの提供元とは別です）。",
    creditLocalMediaTitle: "画像・動画・アイコン等のローカル素材：",
    creditLocalMediaDescription: "素材ごとの撮影者・権利者・出典は現行データに記録されていない場合があります。公開前に素材単位で利用許諾とクレジットを確認してください。"
});
Object.assign(translations.en, {
    startNavigationButton: "Start navigation from my location",
    stopNavigationButton: "End navigation",
    followLocationButton: "Return to my location",
    creditBaseTitle: "3D base map:",
    creditBaseDescription: "Geographic data such as roads, place names and buildings. The map style is OpenFreeMap Positron.",
    creditTerrainTitle: "3D elevation and terrain data:",
    creditTerrainDescription: "Elevation tiles are served in AWS Terrarium format. The provider describes elevation sources including SRTM and GMTED2010.",
    creditFallbackTitle: "2D fallback map and spot-list map:",
    creditFallbackDescription: "Attribution for CARTO Positron when the 3D map is unavailable and OpenStreetMap tiles on the spots page.",
    creditWeatherTitle: "Weather, sunrise and sunset:",
    creditWeatherDescription: "Current weather and sunrise/sunset times are used for the ambient colour effect above the map.",
    creditDataTitle: "Fushimi Inari spots and shrine-path data:",
    creditDataDescription: "Editorial data maintained in this project. The current JSON files do not record the original source or update date for each spot, photo or path, so individual sources cannot be verified here.",
    creditOSRMTitle: "Walking-route assistance on public roads:",
    creditOSRMDescription: "The public OSRM routing service supplements the app's shrine-path data where needed, such as outside the Fushimi Inari area.",
    creditLocationTitle: "Location and device sensors:",
    creditLocationDescription: "Uses standard device/browser geolocation and motion/heading sensor features. Availability and accuracy depend on the device and browser.",
    creditTimetableTitle: "Station timetables (links to official external pages):",
    creditTimetableDescription: "Timetable data is not imported into the app; the official pages of each railway operator are opened instead.",
    creditCrowdTitle: "Fushimi Inari crowd information (official external page):",
    creditCrowdDescription: "Crowd data is not imported into the app; the official page opens separately.",
    creditQRTitle: "QR-code generation for sharing:",
    creditQRDescription: "Used to generate QR images for sharing a spot.",
    creditLibraryTitle: "Map-rendering libraries and delivery CDNs:",
    creditLibraryDescription: "Software used to render the map and existing spot layers. These are separate from geographic-data providers.",
    creditLocalMediaTitle: "Local images, videos and icons:",
    creditLocalMediaDescription: "The current data does not record the photographer, rights holder or source for every asset. Confirm permissions and credits for each asset before publication."
});
Object.assign(translations.zh, {
    startNavigationButton: "从当前位置开始导航",
    stopNavigationButton: "结束导航",
    followLocationButton: "返回当前位置",
    creditBaseTitle: "3D基础地图：",
    creditBaseDescription: "道路、地名和建筑等地理数据。地图样式为 OpenFreeMap Positron。",
    creditTerrainTitle: "3D高程与地形数据：",
    creditTerrainDescription: "使用AWS Terrarium格式的高程瓦片。数据提供方说明其高程来源包括SRTM、GMTED2010等。",
    creditFallbackTitle: "2D备用地图与景点列表地图：",
    creditFallbackDescription: "3D地图不可用时使用的CARTO Positron，以及景点列表页面OpenStreetMap瓦片的署名说明。",
    creditWeatherTitle: "天气、日出与日落：",
    creditWeatherDescription: "将当前天气及日出、日落时间用于地图上方的环境色彩效果。",
    creditDataTitle: "伏见稻荷周边景点与参道数据：",
    creditDataDescription: "由本项目维护的编辑数据。现有JSON未记录每个景点、照片和路线的原始来源或更新日期，因此无法在此逐项确认来源。",
    creditOSRMTitle: "普通道路步行路线辅助：",
    creditOSRMDescription: "在伏见稻荷区域以外等需要补充应用内参道数据时，使用公开的OSRM路线服务。",
    creditLocationTitle: "当前位置与设备传感器：",
    creditLocationDescription: "使用设备和浏览器标准的位置、步行及方向传感器功能。是否可用及精度取决于设备和浏览器。",
    creditTimetableTitle: "车站时刻表（外部官方页面链接）：",
    creditTimetableDescription: "应用不会导入时刻表数据，而是打开各铁路公司的官方页面。",
    creditCrowdTitle: "伏见稻荷拥挤信息（外部官方页面）：",
    creditCrowdDescription: "应用不会导入拥挤数据，而是在单独页面打开官方信息。",
    creditQRTitle: "分享用二维码生成：",
    creditQRDescription: "用于生成分享景点的二维码图片。",
    creditLibraryTitle: "地图渲染库与内容分发CDN：",
    creditLibraryDescription: "用于地图渲染和显示现有景点图层的软件，与地理数据提供方不同。",
    creditLocalMediaTitle: "本地图片、视频与图标素材：",
    creditLocalMediaDescription: "现有数据未必记录每项素材的拍摄者、权利人或来源。公开前请逐项确认使用许可和署名要求。"
});
Object.assign(translations.ko, {
    startNavigationButton: "현재 위치에서 안내 시작",
    stopNavigationButton: "안내 종료",
    followLocationButton: "현재 위치로 돌아가기",
    creditBaseTitle: "3D 기본 지도:",
    creditBaseDescription: "도로, 지명, 건물 등의 지리 데이터입니다. 지도 스타일은 OpenFreeMap Positron입니다.",
    creditTerrainTitle: "3D 고도 및 지형 데이터:",
    creditTerrainDescription: "AWS Terrarium 형식의 고도 타일을 사용합니다. 제공자 설명에 따르면 SRTM, GMTED2010 등의 고도 데이터를 이용합니다.",
    creditFallbackTitle: "2D 대체 지도 및 관광지 목록 지도:",
    creditFallbackDescription: "3D 지도를 사용할 수 없을 때의 CARTO Positron과 관광지 목록 페이지의 OpenStreetMap 타일에 대한 출처 표기입니다.",
    creditWeatherTitle: "날씨·일출·일몰:",
    creditWeatherDescription: "현재 날씨와 일출·일몰 시간을 지도 상단의 주변 색상 효과에 사용합니다.",
    creditDataTitle: "후시미 이나리 주변 관광지 및 참배길 데이터:",
    creditDataDescription: "프로젝트에서 관리하는 편집 데이터입니다. 현재 JSON에는 개별 관광지, 사진, 경로의 원본 출처나 갱신일이 기록되어 있지 않아 항목별 출처를 확인할 수 없습니다.",
    creditOSRMTitle: "일반 도로 도보 경로 보조:",
    creditOSRMDescription: "후시미 이나리 구역 밖 등에서 앱 내 참배길 데이터를 보완할 때 공개 OSRM 경로 서비스를 사용합니다.",
    creditLocationTitle: "현재 위치 및 기기 센서:",
    creditLocationDescription: "기기·브라우저 표준 위치 정보와 보행·방향 센서 기능을 사용합니다. 사용 가능 여부와 정확도는 기기와 브라우저에 따라 다릅니다.",
    creditTimetableTitle: "역 시간표 (외부 공식 페이지 링크):",
    creditTimetableDescription: "시간표 데이터를 앱에 직접 가져오지 않고 각 철도 회사의 공식 페이지를 엽니다.",
    creditCrowdTitle: "후시미 이나리 혼잡 정보 (외부 공식 페이지):",
    creditCrowdDescription: "혼잡 데이터를 앱에 가져오지 않고 공식 페이지를 별도로 엽니다.",
    creditQRTitle: "공유용 QR 코드 생성:",
    creditQRDescription: "관광지 공유용 QR 이미지를 생성하는 데 사용됩니다.",
    creditLibraryTitle: "지도 렌더링 라이브러리 및 CDN:",
    creditLibraryDescription: "지도와 기존 관광지 레이어를 표시하는 소프트웨어이며 지리 데이터 제공업체와는 별개입니다.",
    creditLocalMediaTitle: "로컬 이미지·동영상·아이콘 자료:",
    creditLocalMediaDescription: "현재 데이터에는 일부 자료의 촬영자, 권리자 또는 출처가 기록되어 있지 않습니다. 공개 전에 각 자료의 이용 허가와 출처 표기를 확인하세요."
});


// V224.3: accessible navigation controls and external source-link labels.
Object.assign(translations.ja, {
    creditTilezenAttribution: "Tilezen / 地形データの出典・帰属表記",
    creditLicenseCCBY: "データライセンス：CC BY 4.0",
    creditKeihanFukakusa: "京阪・龍谷大前深草駅",
    creditKeihanFushimiInari: "京阪・伏見稲荷駅",
    creditJRTimetable: "JR西日本（JRおでかけネット）",
    creditKyotoCrowd: "京都市観光協会・観光快適度"
});
Object.assign(translations.en, {
    creditTilezenAttribution: "Tilezen / Terrain data attribution",
    creditLicenseCCBY: "Data licence: CC BY 4.0",
    creditKeihanFukakusa: "Keihan · Ryukoku-dai-mae Fukakusa Station",
    creditKeihanFushimiInari: "Keihan · Fushimi-Inari Station",
    creditJRTimetable: "JR West (JR-Odekake.net)",
    creditKyotoCrowd: "Kyoto City Tourism Association · Visitor comfort"
});
Object.assign(translations.zh, {
    creditTilezenAttribution: "Tilezen / 地形数据来源与署名",
    creditLicenseCCBY: "数据许可：CC BY 4.0",
    creditKeihanFukakusa: "京阪电车·龙谷大前深草站",
    creditKeihanFushimiInari: "京阪电车·伏见稻荷站",
    creditJRTimetable: "JR西日本（JR出行网络）",
    creditKyotoCrowd: "京都市观光协会·观光舒适度"
});
Object.assign(translations.ko, {
    creditTilezenAttribution: "Tilezen / 지형 데이터 출처 및 저작자 표시",
    creditLicenseCCBY: "데이터 라이선스: CC BY 4.0",
    creditKeihanFukakusa: "게이한 전철 · 류코쿠다이마에 후카쿠사역",
    creditKeihanFushimiInari: "게이한 전철 · 후시미이나리역",
    creditJRTimetable: "JR 서일본 (JR 오데카케넷)",
    creditKyotoCrowd: "교토시 관광협회 · 관광 쾌적도"
});


// V224.4: final navigation status/count labels.
Object.assign(translations.ja, {
    navButtonStart: "現在地からナビ開始",
    navButtonStarting: "ナビゲーション中",
    navButtonStop: "ナビ終了",
    navButtonFollow: "現在地に戻る",
    navAllSelectedSpots: "全{count}か所",
    navRouteCreated: "{origin}作成・{mode}",
    navApproxMinutes: "約{minutes}分",
    spotCountFound: "{count}件のスポット",
    spotCountSelected: "{count}か所選択中",
    alertLocationPermissionShort: "現在地を取得できませんでした。ブラウザの位置情報許可を確認してください。"
});
Object.assign(translations.en, {
    navButtonStart: "Start navigation from my location",
    navButtonStarting: "Navigation in progress",
    navButtonStop: "End navigation",
    navButtonFollow: "Return to my location",
    navAllSelectedSpots: "All {count} spots",
    navRouteCreated: "{mode} · {origin}",
    navApproxMinutes: "About {minutes} min",
    spotCountFound: "{count} spots found",
    spotCountSelected: "{count} selected",
    alertLocationPermissionShort: "Could not get your location. Check your browser's location permission."
});
Object.assign(translations.zh, {
    navButtonStart: "从当前位置开始导航",
    navButtonStarting: "导航进行中",
    navButtonStop: "结束导航",
    navButtonFollow: "返回当前位置",
    navAllSelectedSpots: "共 {count} 个景点",
    navRouteCreated: "{origin} · {mode}",
    navApproxMinutes: "约 {minutes} 分钟",
    spotCountFound: "找到 {count} 个景点",
    spotCountSelected: "已选择 {count} 个",
    alertLocationPermissionShort: "无法获取当前位置。请检查浏览器的位置权限。"
});
Object.assign(translations.ko, {
    navButtonStart: "현재 위치에서 안내 시작",
    navButtonStarting: "안내 진행 중",
    navButtonStop: "안내 종료",
    navButtonFollow: "현재 위치로 돌아가기",
    navAllSelectedSpots: "총 {count}곳",
    navRouteCreated: "{origin} · {mode}",
    navApproxMinutes: "약 {minutes}분",
    spotCountFound: "{count}개 관광지 검색됨",
    spotCountSelected: "{count}곳 선택됨",
    alertLocationPermissionShort: "현재 위치를 가져오지 못했습니다. 브라우저의 위치 권한을 확인하세요."
});


// V224.5: final arrival and route-source labels.
Object.assign(translations.ja, {
    navSurveyNotConfigured: "到着しました！ GoogleフォームのURLを設定すると、ここからアンケートへ進めます。",
    navRestart: "もう一度ナビ開始",
    routeSourceShrine: "参道・山道",
    routeSourceHybrid: "道路＋参道",
    routeSourceRoad: "一般道路",
    navSelectedSpotCount: "{count}スポット"
});
Object.assign(translations.en, {
    navSurveyNotConfigured: "You have arrived! Add the Google Form URL to let visitors continue to the survey here.",
    navRestart: "Start navigation again",
    routeSourceShrine: "Shrine path / mountain trail",
    routeSourceHybrid: "Roads + shrine paths",
    routeSourceRoad: "Public roads",
    navSelectedSpotCount: "{count} spots"
});
Object.assign(translations.zh, {
    navSurveyNotConfigured: "已到达！设置 Google 表单链接后，访客即可在此继续填写问卷。",
    navRestart: "重新开始导航",
    routeSourceShrine: "参道／山路",
    routeSourceHybrid: "道路＋参道",
    routeSourceRoad: "普通道路",
    navSelectedSpotCount: "{count} 个景点"
});
Object.assign(translations.ko, {
    navSurveyNotConfigured: "도착했습니다! Google 설문지 URL을 설정하면 여기에서 설문으로 이동할 수 있습니다.",
    navRestart: "안내 다시 시작",
    routeSourceShrine: "참배길·산길",
    routeSourceHybrid: "도로＋참배길",
    routeSourceRoad: "일반 도로",
    navSelectedSpotCount: "{count}곳"
});

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyLanguage, { once: true });
} else {
    // planner.html loads this file dynamically after its DOM is already ready.
    // Apply translations immediately in that case instead of waiting for an
    // event that has already fired.
    applyLanguage();
}
