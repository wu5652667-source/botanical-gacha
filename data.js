// 植遇手账 · Botanical Gacha Data Module
// Contains 24 handcrafted plants, 3 banners, rarity config, achievements, check-in rewards & shop items.

window.BOTANICAL_DATA = (function () {
  const RARITY_ORDER = ['UR', 'SSR', 'SR', 'R', 'N'];

  const RARITY_CONFIG = {
    UR: {
      label: '传说',
      code: 'UR',
      rate: 0.012,
      color: '#d97706',
      accent: '#f59e0b',
      bg: 'linear-gradient(135deg, #fff7d6 0%, #fde7c3 40%, #e4f7ee 70%, #f5e6ff 100%)',
      border: '#d4a039',
      glow: 'rgba(245, 190, 65, 0.72)',
      pollenValue: 180,
      starCostBase: 160,
      badgeText: '虹彩星芒'
    },
    SSR: {
      label: '瑰丽',
      code: 'SSR',
      rate: 0.048,
      color: '#b45309',
      accent: '#e09f3e',
      bg: 'linear-gradient(135deg, #fff8e7 0%, #fae3b4 100%)',
      border: '#c9933b',
      glow: 'rgba(224, 159, 62, 0.58)',
      pollenValue: 75,
      starCostBase: 90,
      badgeText: '鎏金华彩'
    },
    SR: {
      label: '珍稀',
      code: 'SR',
      rate: 0.14,
      color: '#6b4e9c',
      accent: '#8b6bb8',
      bg: 'linear-gradient(135deg, #f8f4ff 0%, #e7def7 100%)',
      border: '#9378c2',
      glow: 'rgba(139, 107, 184, 0.45)',
      pollenValue: 30,
      starCostBase: 45,
      badgeText: '紫罗兰韵'
    },
    R: {
      label: '寻常',
      code: 'R',
      rate: 0.30,
      color: '#2e6f8e',
      accent: '#4f95b5',
      bg: 'linear-gradient(135deg, #f2f9fc 0%, #d8ecf4 100%)',
      border: '#66a3be',
      glow: 'rgba(79, 149, 181, 0.35)',
      pollenValue: 12,
      starCostBase: 25,
      badgeText: '晴蓝晨光'
    },
    N: {
      label: '萌芽',
      code: 'N',
      rate: 0.50,
      color: '#46704f',
      accent: '#6fa077',
      bg: 'linear-gradient(135deg, #f5faf4 0%, #dfeedc 100%)',
      border: '#81ab87',
      glow: 'rgba(111, 160, 119, 0.28)',
      pollenValue: 5,
      starCostBase: 15,
      badgeText: '翠绿新芽'
    }
  };

  const HABITATS = ['湿地', '林荫', '荒漠', '高山', '幽夜', '温室'];

  const PLANTS = [
    // === UR (3) ===
    {
      id: 'moon_epiphyllum',
      name: '月影昙花',
      latinName: 'Epiphyllum selene',
      rarity: 'UR',
      habitat: '幽夜',
      season: '夏',
      flowerLanguage: '刹那永恒，为月光而开',
      description: '只在弦月升至花房玻璃穹顶正中时舒展层层雪白花瓣，散发微凉的晚香与银蓝星尘。',
      dewRate: 42,
      svgType: 'epiphyllum',
      palette: { petal: '#f8fafc', core: '#fde68a', glow: '#a7f3d0', leaf: '#2d5a43', pot: '#4c5b61' },
      isLimited: true
    },
    {
      id: 'sky_lotus',
      name: '天空莲',
      latinName: 'Nelumbo caelestis',
      rarity: 'UR',
      habitat: '湿地',
      season: '夏',
      flowerLanguage: '澄净无尘，映照苍穹',
      description: '传说生长在雨后云镜般的浅池中，花瓣尖端晕染着黎明时的绯粉与天青，露珠滚落永不沾湿。',
      dewRate: 40,
      svgType: 'lotus',
      palette: { petal: '#f9d5e5', edge: '#93c5fd', core: '#fcd34d', leaf: '#3f7d63', pot: '#5f7b87' },
      isLimited: false
    },
    {
      id: 'emerald_fern',
      name: '翡翠琉璃蕨',
      latinName: 'Adiantum smaragdinum',
      rarity: 'UR',
      habitat: '林荫',
      season: '春',
      flowerLanguage: '静谧生机，永恒庇佑',
      description: '半透明的羽状叶片宛如精雕的碧玉薄片，逆光下脉络中流淌着细碎的金色晨光。',
      dewRate: 38,
      svgType: 'jadefern',
      palette: { leaf: '#34d399', dark: '#065f46', spore: '#fef08a', stem: '#3f2e21', pot: '#8b6f4e' },
      isLimited: false
    },

    // === SSR (5) ===
    {
      id: 'ghost_orchid',
      name: '幽灵兰',
      latinName: 'Dendrophylax lindenii',
      rarity: 'SSR',
      habitat: '幽夜',
      season: '春',
      flowerLanguage: '悬于梦境的无声诗篇',
      description: '没有叶片，凭银白气根栖息于湿润老树之间。盛开时宛如一只停驻在夜色中的苍白飞蛾。',
      dewRate: 24,
      svgType: 'ghost_orchid',
      palette: { petal: '#f1f5f9', tint: '#d8b4fe', core: '#a7f3d0', root: '#94a3b8', pot: '#4a4254' },
      isLimited: true
    },
    {
      id: 'azure_flytrap',
      name: '荧蓝捕蝇草',
      latinName: 'Dionaea caerulea',
      rarity: 'SSR',
      habitat: '湿地',
      season: '夏',
      flowerLanguage: '危险又迷人的星蓝诱惑',
      description: '罕见的温室变异株，捕虫夹内壁呈现宝石般的钴蓝与绯紫，微光闪烁时如深海贝壳。',
      dewRate: 23,
      svgType: 'flytrap',
      palette: { trap: '#38bdf8', inner: '#7c3aed', teeth: '#e0f2fe', leaf: '#2f6f55', pot: '#5b4e43' },
      isLimited: true
    },
    {
      id: 'nebula_babysbreath',
      name: '星屑满天星',
      latinName: 'Gypsophila nebula',
      rarity: 'SSR',
      habitat: '高山',
      season: '春',
      flowerLanguage: '把整片银河捧给你',
      description: '成百上千朵微小的珍珠白与淡紫星花聚成蓬松云团，夜晚轻晃时会洒下细腻荧光。',
      dewRate: 22,
      svgType: 'babysbreath',
      palette: { flower1: '#ffffff', flower2: '#e9d5ff', flower3: '#bae6fd', stem: '#4d7c60', pot: '#c29f85' },
      isLimited: false
    },
    {
      id: 'winter_witchhazel',
      name: '金缕梅之冬',
      latinName: 'Hamamelis aurea',
      rarity: 'SSR',
      habitat: '高山',
      season: '冬',
      flowerLanguage: '寒冬里不熄的炉火',
      description: '在初雪纷飞的时节绽放细长丝带状的琥珀金花瓣，微苦而温暖的香气令人心安。',
      dewRate: 22,
      svgType: 'witchhazel',
      palette: { petal: '#fbbf24', center: '#b91c1c', branch: '#5c4033', pot: '#6f5e53' },
      isLimited: false
    },
    {
      id: 'sakura_bonsai',
      name: '绯樱盆景',
      latinName: 'Prunus serrulata bonsai',
      rarity: 'SSR',
      habitat: '温室',
      season: '春',
      flowerLanguage: '微风拂袖，春意长存',
      description: '匠人培育十余年的矮化垂樱，虬曲的古枝上缀满层层叠叠的绯粉花云，花落如雪。',
      dewRate: 25,
      svgType: 'bonsai',
      palette: { petal1: '#fbcfe8', petal2: '#f472b6', trunk: '#594132', moss: '#5b8a4e', pot: '#3c5261' },
      isLimited: false
    },

    // === SR (6) ===
    {
      id: 'plumbago',
      name: '蓝雪花',
      latinName: 'Plumbago auriculata',
      rarity: 'SR',
      habitat: '温室',
      season: '夏',
      flowerLanguage: '冷淡与温柔并存的晴空',
      description: '盛夏阳台上最清凉的一抹冰蓝色，花瓣薄如蝉翼，迎着阳光散发干净的蓝灰雾感。',
      dewRate: 13,
      svgType: 'plumbago',
      palette: { petal: '#7dd3fc', edge: '#bae6fd', core: '#0369a1', leaf: '#4d7c4f', pot: '#c87d65' },
      isLimited: false
    },
    {
      id: 'monstera',
      name: '龟背竹',
      latinName: 'Monstera deliciosa',
      rarity: 'SR',
      habitat: '林荫',
      season: '夏',
      flowerLanguage: '自在舒展，向阳而生',
      description: '宽大的革质叶片自然裂开优雅的窗孔，让每一束热带阳光都能温柔穿过、落在下层苔藓上。',
      dewRate: 12,
      svgType: 'monstera',
      palette: { leaf: '#2f704c', light: '#4ea06d', stem: '#2a543c', pot: '#c48f65' },
      isLimited: false
    },
    {
      id: 'eucalyptus',
      name: '银叶尤加利',
      latinName: 'Eucalyptus cinerea',
      rarity: 'SR',
      habitat: '荒漠',
      season: '秋',
      flowerLanguage: '恩赐的平静与清新呼吸',
      description: '覆着霜白蜡层的圆润叶片呈银青色，微风掠过时宛如一枚枚叮当轻响的铜钱。',
      dewRate: 12,
      svgType: 'eucalyptus',
      palette: { leaf: '#8eb3a7', light: '#bdd7cd', stem: '#6f7e72', pot: '#d4c2b0' },
      isLimited: false
    },
    {
      id: 'pitcher_plant',
      name: '猪笼草',
      latinName: 'Nepenthes alata',
      rarity: 'SR',
      habitat: '湿地',
      season: '夏',
      flowerLanguage: '沉默猎手的优雅陷阱',
      description: '垂挂着红绿渐变的精致小壶，唇边闪烁蜜露光芒，是花房中最具冒险气息的小精灵。',
      dewRate: 14,
      svgType: 'pitcher',
      palette: { body: '#d97762', lower: '#a3c168', lid: '#993d34', leaf: '#3f7344', pot: '#7a5943' },
      isLimited: false
    },
    {
      id: 'lithops',
      name: '虹色生石花',
      latinName: 'Lithops optica',
      rarity: 'SR',
      habitat: '荒漠',
      season: '秋',
      flowerLanguage: '拟态顽石，静候花开',
      description: '伪装成河滩鹅卵石的迷你多肉，顶窗透出玛瑙与玫瑰紫的光泽，秋日会裂开绽出小白花。',
      dewRate: 13,
      svgType: 'lithops',
      palette: { stone1: '#c89b9d', stone2: '#a8b89a', stone3: '#d8b4a0', flower: '#ffffff', pot: '#9c8370' },
      isLimited: false
    },
    {
      id: 'lily_of_valley',
      name: '铃兰',
      latinName: 'Convallaria majalis',
      rarity: 'SR',
      habitat: '林荫',
      season: '春',
      flowerLanguage: '幸福终将如约归来',
      description: '翠绿宽叶间垂下一串串温润的牛奶白小铃铛，仿佛山谷里最轻柔的晨间颂歌。',
      dewRate: 14,
      svgType: 'lily_valley',
      palette: { bell: '#fffdf7', leaf: '#3a7a4f', shade: '#2a5a3a', pot: '#9c785c' },
      isLimited: false
    },

    // === R (5) ===
    {
      id: 'lavender',
      name: '薰衣草',
      latinName: 'Lavandula angustifolia',
      rarity: 'R',
      habitat: '高山',
      season: '夏',
      flowerLanguage: '等待一场宁静的梦',
      description: '紫罗兰色的花穗随风轻摇，把南法阳光与助眠的草木清香都锁进修长的叶片中。',
      dewRate: 8,
      svgType: 'lavender',
      palette: { flower: '#8b6ec7', light: '#c4b5fd', stem: '#6f8f72', pot: '#c98867' },
      isLimited: false
    },
    {
      id: 'rosemary',
      name: '迷迭香',
      latinName: 'Salvia rosmarinus',
      rarity: 'R',
      habitat: '荒漠',
      season: '春',
      flowerLanguage: '留住温柔的记忆',
      description: '细密的松针状叶片散发辛香提神的气息，指尖轻抚便沾满属于地中海海风的暖意。',
      dewRate: 7,
      svgType: 'rosemary',
      palette: { leaf: '#4d7c5f', flower: '#93c5fd', stem: '#785a46', pot: '#bc7f5e' },
      isLimited: false
    },
    {
      id: 'hydrangea',
      name: '绣球花',
      latinName: 'Hydrangea macrophylla',
      rarity: 'R',
      habitat: '湿地',
      season: '夏',
      flowerLanguage: '美满团聚，随土变色',
      description: '蓬松饱满的蓝紫花球像一团微缩的晴雨云，土壤酸碱度一变，它便悄悄换上新裙摆。',
      dewRate: 8,
      svgType: 'hydrangea',
      palette: { flower1: '#86a8e7', flower2: '#a8d8ea', flower3: '#c8a2e8', leaf: '#3f7348', pot: '#b38b72' },
      isLimited: false
    },
    {
      id: 'fiddle_fig',
      name: '琴叶榕',
      latinName: 'Ficus lyrata',
      rarity: 'R',
      habitat: '温室',
      season: '秋',
      flowerLanguage: '沉稳舒雅，家的守护',
      description: '形似小提琴的大叶片油亮挺括，安静站在花房角落，便自带一股温柔的画室气质。',
      dewRate: 7,
      svgType: 'fiddlefig',
      palette: { leaf: '#2f6b3f', light: '#4e8f59', stem: '#6f513b', pot: '#e0d6c8' },
      isLimited: false
    },
    {
      id: 'ginkgo_sapling',
      name: '银杏小苗',
      latinName: 'Ginkgo biloba',
      rarity: 'R',
      habitat: '高山',
      season: '秋',
      flowerLanguage: '历经岁月，依然明媚',
      description: '一把把精巧的黄金小折扇挂在纤细枝头，到了秋日清晨便把阳光铺满整个花盆。',
      dewRate: 8,
      svgType: 'ginkgo',
      palette: { leaf: '#eab308', edge: '#facc15', green: '#84a94d', stem: '#6e563f', pot: '#7a7267' },
      isLimited: false
    },

    // === N (5) ===
    {
      id: 'coin_grass',
      name: '铜钱草',
      latinName: 'Hydrocotyle vulgaris',
      rarity: 'N',
      habitat: '湿地',
      season: '春',
      flowerLanguage: '圆圆满满，财源滚滚',
      description: '圆溜溜像小雨伞一样油绿可爱，只要有一碗清水和晨光，就能迅速爆满整只瓷盆。',
      dewRate: 4,
      svgType: 'coingrass',
      palette: { leaf: '#4e9a51', light: '#7bc472', stem: '#3b7a3e', pot: '#93b5c6' },
      isLimited: false
    },
    {
      id: 'bear_paw',
      name: '熊童子',
      latinName: 'Cotyledon tomentosa',
      rarity: 'N',
      habitat: '荒漠',
      season: '冬',
      flowerLanguage: '软萌治愈，小确幸',
      description: '覆着绒毛的肥厚叶片顶着几颗红褐小尖爪，晒足冬日暖阳就像一只举着小手的熊宝宝。',
      dewRate: 4,
      svgType: 'bearpaw',
      palette: { leaf: '#95bd88', tip: '#c45c4b', light: '#bdd9b2', pot: '#d49d7d' },
      isLimited: false
    },
    {
      id: 'pothos',
      name: '绿萝',
      latinName: 'Epipremnum aureum',
      rarity: 'N',
      habitat: '林荫',
      season: '四季',
      flowerLanguage: '守望幸福，顽强生长',
      description: '心形叶片上洒着奶油黄斑纹，垂落如一道青翠小瀑布，是每一位植物收藏家的初心之友。',
      dewRate: 3,
      svgType: 'pothos',
      palette: { leaf: '#3d8b40', var: '#dce775', stem: '#2e6b32', pot: '#f3ece2' },
      isLimited: false
    },
    {
      id: 'clover',
      name: '三叶草',
      latinName: 'Trifolium repens',
      rarity: 'N',
      habitat: '林荫',
      season: '春',
      flowerLanguage: '祈愿、希望与不期而遇',
      description: '柔软的翠绿小叶常藏着一朵毛茸茸的白花球，仔细找找，说不定会遇见第四片叶子。',
      dewRate: 3,
      svgType: 'clover',
      palette: { leaf: '#4ca65f', mark: '#c8ead0', flower: '#fffdf7', pot: '#be8b6a' },
      isLimited: false
    },
    {
      id: 'daisy',
      name: '雏菊',
      latinName: 'Bellis perennis',
      rarity: 'N',
      habitat: '温室',
      season: '春',
      flowerLanguage: '天真愉快，深藏心底的爱',
      description: '纯白小花瓣整齐围着鹅黄花盘，清晨随日光张开、黄昏合拢小睡，充满孩童般的活力。',
      dewRate: 4,
      svgType: 'daisy',
      palette: { petal: '#ffffff', core: '#facc15', leaf: '#4c8c4a', pot: '#c98867' },
      isLimited: false
    }
  ];

  const BANNERS = [
    {
      id: 'limited_moon',
      name: '幽光秘境',
      subtitle: '限定概率UP · 当期臻选',
      description: 'UR「月影昙花」与 SSR「幽灵兰」「荧蓝捕蝇草」出现概率大幅提升！触发金光时有 50% 概率为当期 UP，若未中则下次必得。',
      costSingle: 100,
      costTen: 900,
      currency: 'dew', // can also consume sunTicket
      ticketAllowed: true,
      featuredUR: ['moon_epiphyllum'],
      featuredSSR: ['ghost_orchid', 'azure_flytrap'],
      themeClass: 'banner-moon',
      accentColor: '#6d5ca8',
      pitySSR: 40,
      pityUR: 80,
      rates: { UR: 0.012, SSR: 0.048, SR: 0.14, R: 0.30, N: 0.50 },
      tag: '当期限定'
    },
    {
      id: 'standard_seasons',
      name: '四季芳华',
      subtitle: '常驻温室 · 全植物收录',
      description: '阳光洒满玻璃花房，收纳四季与六大生境的全部植物。每 40 抽必得 SSR 以上，每 80 抽必得 UR！',
      costSingle: 100,
      costTen: 900,
      currency: 'dew',
      ticketAllowed: true,
      featuredUR: ['sky_lotus', 'emerald_fern'],
      featuredSSR: ['sakura_bonsai', 'nebula_babysbreath', 'winter_witchhazel'],
      themeClass: 'banner-standard',
      accentColor: '#3f7653',
      pitySSR: 40,
      pityUR: 80,
      rates: { UR: 0.012, SSR: 0.048, SR: 0.14, R: 0.30, N: 0.50 },
      tag: '常驻卡池'
    },
    {
      id: 'sprout_pollen',
      name: '萌芽礼盒',
      subtitle: '花粉培育 · 轻松扩充图鉴',
      description: '使用重复植物转化的「花粉」抽取！单抽仅 25 花粉，最高可出 SR 珍稀植物，是前期培育与升星的好帮手。',
      costSingle: 25,
      costTen: 220,
      currency: 'pollen',
      ticketAllowed: false,
      featuredUR: [],
      featuredSSR: [],
      themeClass: 'banner-sprout',
      accentColor: '#8f6b32',
      pitySSR: 0,
      pityUR: 0,
      rates: { UR: 0, SSR: 0, SR: 0.08, R: 0.32, N: 0.60 },
      tag: '花粉卡池'
    }
  ];

  const CHECKIN_REWARDS = [
    { day: 1, type: 'dew', amount: 200, label: '晨露 ×200' },
    { day: 2, type: 'ticket', amount: 2, label: '日光券 ×2' },
    { day: 3, type: 'dew', amount: 300, label: '晨露 ×300' },
    { day: 4, type: 'pollen', amount: 80, label: '花粉 ×80' },
    { day: 5, type: 'dew', amount: 400, label: '晨露 ×400' },
    { day: 6, type: 'ticket', amount: 3, label: '日光券 ×3' },
    { day: 7, type: 'bundle', dew: 500, ticket: 5, label: '晨露500+券5' }
  ];

  const SHOP_ITEMS = [
    {
      id: 'shop_dew_pack',
      name: '晨露小瓶',
      desc: '用多余花粉凝结 250 滴晨露',
      costType: 'pollen',
      cost: 40,
      rewardType: 'dew',
      amount: 250,
      icon: '💧',
      repeatable: true
    },
    {
      id: 'shop_ticket_1',
      name: '日光券 ×1',
      desc: '可在常驻或限定温室抵扣 1 次单抽',
      costType: 'pollen',
      cost: 22,
      rewardType: 'ticket',
      amount: 1,
      icon: '🎫',
      repeatable: true
    },
    {
      id: 'shop_ticket_5',
      name: '日光券礼袋 ×5',
      desc: '超值套装，适合冲击限定保底',
      costType: 'pollen',
      cost: 95,
      rewardType: 'ticket',
      amount: 5,
      icon: '🎟️',
      repeatable: true
    },
    {
      id: 'shop_plant_sakura',
      name: '绯樱盆景 · 直购种苗',
      desc: 'SSR 珍藏直购，未拥有即可立刻解锁图鉴',
      costType: 'pollen',
      cost: 220,
      rewardType: 'plant',
      plantId: 'sakura_bonsai',
      icon: '🌸',
      repeatable: true
    },
    {
      id: 'shop_plant_moon',
      name: '月影昙花 · 传说种苗',
      desc: '当期 UR 限定保底兑换，非酋救星！',
      costType: 'pollen',
      cost: 520,
      rewardType: 'plant',
      plantId: 'moon_epiphyllum',
      icon: '🌙',
      repeatable: true
    },
    {
      id: 'shop_plant_lily',
      name: '铃兰 · 培育种苗',
      desc: 'SR 林荫佳人，快速升星提升花房产露',
      costType: 'pollen',
      cost: 110,
      rewardType: 'plant',
      plantId: 'lily_of_valley',
      icon: '🔔',
      repeatable: true
    }
  ];

  const ACHIEVEMENTS = [
    { id: 'first_pull', name: '初遇新芽', desc: '完成首次抽卡', rewardType: 'dew', amount: 150, check: (s) => s.stats.totalPulls >= 1 },
    { id: 'ten_pull', name: '春雨十连', desc: '累计抽卡达到 10 次', rewardType: 'dew', amount: 300, check: (s) => s.stats.totalPulls >= 10 },
    { id: 'fifty_pull', name: '温室常客', desc: '累计抽卡达到 50 次', rewardType: 'ticket', amount: 5, check: (s) => s.stats.totalPulls >= 50 },
    { id: 'collect_6', name: '小小花架', desc: '图鉴收录 6 种植物', rewardType: 'dew', amount: 250, check: (s) => Object.keys(s.owned).length >= 6 },
    { id: 'collect_12', name: '植物学者', desc: '图鉴收录 12 种植物', rewardType: 'dew', amount: 500, check: (s) => Object.keys(s.owned).length >= 12 },
    { id: 'collect_18', name: '花房馆长', desc: '图鉴收录 18 种植物', rewardType: 'ticket', amount: 8, check: (s) => Object.keys(s.owned).length >= 18 },
    { id: 'collect_24', name: '植遇大师', desc: '集齐全部 24 种植物！', rewardType: 'dew', amount: 1500, check: (s) => Object.keys(s.owned).length >= 24 },
    { id: 'get_ur', name: '虹彩降临', desc: '首次抽到传说 UR 植物', rewardType: 'pollen', amount: 120, check: (s) => Object.keys(s.owned).some((id) => getPlantById(id)?.rarity === 'UR') },
    { id: 'star_3', name: '精心培育', desc: '任意植物突破至 3★', rewardType: 'dew', amount: 300, check: (s) => Object.values(s.owned).some((o) => o.stars >= 3) },
    { id: 'collect_dew_500', name: '甘露丰收', desc: '在花房累计收获 500 晨露', rewardType: 'pollen', amount: 60, check: (s) => s.stats.gardenDewCollected >= 500 },
    { id: 'plant_full', name: '满园春色', desc: '在玻璃花房摆满 6 盆植物', rewardType: 'ticket', amount: 3, check: (s) => s.planted.filter(Boolean).length >= 6 }
  ];

  function getPlantById(id) {
    return PLANTS.find((p) => p.id === id);
  }

  function getPlantsByRarity(rarity) {
    return PLANTS.filter((p) => p.rarity === rarity);
  }

  function getDewRateForOwned(plant, ownedEntry) {
    if (!plant || !ownedEntry) return 0;
    const starMult = 1 + (ownedEntry.stars - 1) * 0.45;
    return Math.round(plant.dewRate * starMult);
  }

  return {
    RARITY_ORDER,
    RARITY_CONFIG,
    HABITATS,
    PLANTS,
    BANNERS,
    CHECKIN_REWARDS,
    SHOP_ITEMS,
    ACHIEVEMENTS,
    getPlantById,
    getPlantsByRarity,
    getDewRateForOwned
  };
})();
