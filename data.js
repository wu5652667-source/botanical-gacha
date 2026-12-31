// 森屿花契 · 塔罗植物图鉴与自走棋数据模块
// 20 官方矢量植物插画 (assets/plants/001.svg ~ 020.svg) + 塔罗牌序 + 五大植物羁绊 + 3 大单机关卡

window.BOTANICAL_DATA = (function () {
  const RARITY_ORDER = ['UR', 'SSR', 'SR', 'R', 'N'];

  const RARITY_CONFIG = {
    UR: {
      label: '星穹',
      code: 'UR',
      rate: 0.012,
      color: '#ffdf85',
      accent: '#7df5e0',
      border: 'rgba(255, 224, 145, 0.96)',
      glow: 'rgba(255, 206, 112, 0.85)',
      bg: 'linear-gradient(155deg, rgba(66, 42, 72, 0.94), rgba(14, 42, 46, 0.96), rgba(54, 44, 20, 0.95))',
      pollenValue: 220,
      starCostBase: 165,
      badgeText: '星穹 · 传说阿卡纳'
    },
    SSR: {
      label: '神木',
      code: 'SSR',
      rate: 0.048,
      color: '#f3c65f',
      accent: '#f8e09b',
      border: 'rgba(245, 204, 112, 0.9)',
      glow: 'rgba(243, 198, 95, 0.72)',
      bg: 'linear-gradient(155deg, rgba(64, 50, 24, 0.92), rgba(14, 28, 28, 0.96))',
      pollenValue: 110,
      starCostBase: 105,
      badgeText: '神木 · 大阿卡纳'
    },
    SR: {
      label: '珍蕊',
      code: 'SR',
      rate: 0.14,
      color: '#be93e8',
      accent: '#d8bdf5',
      border: 'rgba(190, 147, 232, 0.78)',
      glow: 'rgba(190, 147, 232, 0.56)',
      bg: 'linear-gradient(155deg, rgba(44, 34, 68, 0.9), rgba(12, 24, 32, 0.96))',
      pollenValue: 45,
      starCostBase: 55,
      badgeText: '珍蕊 · 星曜秘仪'
    },
    R: {
      label: '灵叶',
      code: 'R',
      rate: 0.30,
      color: '#7cb8dd',
      accent: '#b6dff7',
      border: 'rgba(124, 184, 221, 0.65)',
      glow: 'rgba(124, 184, 221, 0.42)',
      bg: 'linear-gradient(155deg, rgba(20, 48, 66, 0.9), rgba(9, 24, 29, 0.96))',
      pollenValue: 18,
      starCostBase: 30,
      badgeText: '灵叶 · 月露印记'
    },
    N: {
      label: '凡芽',
      code: 'N',
      rate: 0.50,
      color: '#b7c4bf',
      accent: '#d7e2de',
      border: 'rgba(183, 196, 191, 0.48)',
      glow: 'rgba(131, 185, 154, 0.3)',
      bg: 'linear-gradient(155deg, rgba(22, 46, 42, 0.9), rgba(9, 24, 24, 0.96))',
      pollenValue: 8,
      starCostBase: 18,
      badgeText: '凡芽 · 苔径微光'
    }
  };

  // 五大植物分类羁绊
  const SYNERGIES = {
    草木: {
      name: '草木',
      en: 'HERB',
      icon: 'leaf',
      color: '#83b99a',
      thresholds: [2, 4],
      summary: '风息攻速 · 灵动闪避',
      effects: {
        2: '全队攻速 +22%，草木植物获得 15% 闪避',
        4: '全队攻速 +42%，闪避提升至 28% 并每 3 秒追加风刃伤害'
      }
    },
    荒漠: {
      name: '荒漠',
      en: 'DUNE',
      icon: 'sun',
      color: '#e8b36a',
      thresholds: [2, 3],
      summary: '棘刺反伤 · 坚韧护甲',
      effects: {
        2: '荒漠植物减伤 +22%，受击反弹 20% 棘刺伤害',
        3: '全队减伤 +26%，反弹 36% 伤害并提升 20% 攻击力'
      }
    },
    幽夜: {
      name: '幽夜',
      en: 'NOCTURNE',
      icon: 'moon',
      color: '#c9a8f2',
      thresholds: [2, 4],
      summary: '暗月暴击 · 护盾汲取',
      effects: {
        2: '幽夜植物暴击率 +26%，开场获得 18% 护盾',
        4: '全队暴击率 +32%、暴击伤害 +45%，并汲取 15% 伤害为生命'
      }
    },
    水泽: {
      name: '水泽',
      en: 'TIDE',
      icon: 'drop',
      color: '#7cb8dd',
      thresholds: [2, 3],
      summary: '甘露群疗 · 潮汐减速',
      effects: {
        2: '每 2.2 秒为全队回复 9% 最大生命',
        3: '每 2.2 秒回复 16% 生命，且普攻减速敌方 24%'
      }
    },
    林冠: {
      name: '林冠',
      en: 'CANOPY',
      icon: 'crown',
      color: '#f3c65f',
      thresholds: [2, 4],
      summary: '星芒充能 · 秘仪增幅',
      effects: {
        2: '全队攻击力 +18%，能量获取 +28%',
        4: '全队攻击力 +36%，能量获取 +55%，技能威力 +35%'
      }
    },
    炽焰: {
      name: '炽焰',
      en: 'EMBER',
      icon: 'flame',
      color: '#f2626e',
      thresholds: [1],
      summary: '业火灼烧 · 真实持续伤害',
      effects: {
        1: '全队攻击力 +12%；炽焰植物普攻与技能施加「彼岸灼烧」，4 秒内每秒造成目标 4.5% 最大生命真实灼伤'
      }
    }
  };

  const HABITATS = Object.keys(SYNERGIES);

  const RARITY_COMBAT = {
    UR:  { hp: 660, atk: 92, def: 26, speed: 1.12, crit: 0.20 },
    SSR: { hp: 560, atk: 76, def: 22, speed: 1.06, crit: 0.16 },
    SR:  { hp: 440, atk: 58, def: 16, speed: 1.00, crit: 0.12 },
    R:   { hp: 355, atk: 45, def: 12, speed: 0.94, crit: 0.08 },
    N:   { hp: 285, atk: 35, def: 9,  speed: 0.90, crit: 0.06 }
  };

  // 20 官方森屿花契植物 + 塔罗牌序 + 战斗技能
  const PLANTS = [
    // === N · 凡芽 (5) ===
    {
      id: 'mint', no: '001', roman: 'I', arcana: '清风信使',
      name: '薄荷', en: 'Garden Mint', rarity: 'N', habitat: '草木', season: '夏',
      image: 'assets/plants/001.svg',
      flowerLanguage: '清凉相逢，再一次心动',
      description: '叶片揉碎后自带夜风般的薄荷清香，总在庭院石阶缝里悄悄长出新芽。',
      dewRate: 4, role: '飞蕊', roleType: 'ranger', range: 3, hpMod: 0.95, atkMod: 1.05,
      skillName: '清风刃叶', skillType: 'multi', skillMult: 1.38, isLimited: false
    },
    {
      id: 'clover', no: '002', roman: 'II', arcana: '微光幸运',
      name: '三叶草', en: 'White Clover', rarity: 'N', habitat: '草木', season: '春',
      image: 'assets/plants/002.svg',
      flowerLanguage: '草丛里的小幸运与祈愿',
      description: '三片心形翠叶托着晨露，耐心翻找月光下的草坪，或许会遇见第四片奇迹。',
      dewRate: 4, role: '疗愈', roleType: 'healer', range: 2, hpMod: 1.04, atkMod: 0.94,
      skillName: '四叶祈祷', skillType: 'healAll', skillMult: 1.4, isLimited: false
    },
    {
      id: 'dandelion', no: '003', roman: 'III', arcana: '远行之羽',
      name: '蒲公英', en: 'Dandelion', rarity: 'N', habitat: '草木', season: '春',
      image: 'assets/plants/003.svg',
      flowerLanguage: '借风远行，无法停留的爱',
      description: '每当夜晚的风穿过穹顶，白绒绒的种子便载着心愿飘向未知的星野。',
      dewRate: 4, role: '灵绽', roleType: 'mage', range: 3, hpMod: 0.94, atkMod: 1.06,
      skillName: '绒羽星散', skillType: 'aoe', skillMult: 1.35, isLimited: false
    },
    {
      id: 'peach_succulent', no: '004', roman: 'IV', arcana: '绯色午后',
      name: '桃蛋多肉', en: 'Peach Succulent', rarity: 'N', habitat: '荒漠', season: '冬',
      image: 'assets/plants/004.svg',
      flowerLanguage: '粉色的午后，温柔而坚韧',
      description: '圆润饱满的粉白叶片裹着薄霜，像一小盘在暖光里微微脸红的马卡龙。',
      dewRate: 5, role: '守御', roleType: 'tank', range: 1, hpMod: 1.32, atkMod: 0.88,
      skillName: '柔雾肉甲', skillType: 'shield', skillMult: 1.65, isLimited: false
    },
    {
      id: 'mimosa', no: '005', roman: 'V', arcana: '羞怯之心',
      name: '含羞草', en: 'Sensitive Plant', rarity: 'N', habitat: '草木', season: '夏',
      image: 'assets/plants/005.svg',
      flowerLanguage: '一碰就脸红的敏感温柔',
      description: '轻触羽叶便害羞合拢，到了入夜时分也会安静收起叶子，与温室一同入眠。',
      dewRate: 4, role: '守御', roleType: 'tank', range: 1, hpMod: 1.24, atkMod: 0.92,
      skillName: '合叶轻盾', skillType: 'shield', skillMult: 1.55, isLimited: false
    },

    // === R · 灵叶 (5) ===
    {
      id: 'lily_valley', no: '006', roman: 'VI', arcana: '山谷铃音',
      name: '铃兰', en: 'Lily of the Valley', rarity: 'R', habitat: '幽夜', season: '春',
      image: 'assets/plants/006.svg',
      flowerLanguage: '幸福终将随风归来',
      description: '一串串乳白小铃铛垂在微凉月影里，每次夜风经过都似响起极轻的安魂曲。',
      dewRate: 8, role: '疗愈', roleType: 'healer', range: 3, hpMod: 1.04, atkMod: 1.02,
      skillName: '银铃回响', skillType: 'healAll', skillMult: 1.55, isLimited: false
    },
    {
      id: 'sunflower', no: '007', roman: 'VII', arcana: '向阳圣徽',
      name: '向日葵', en: 'Sunflower', rarity: 'R', habitat: '林冠', season: '夏',
      image: 'assets/plants/007.svg',
      flowerLanguage: '永远向着光，沉默而炽热',
      description: '金黄花盘宛如微缩的太阳，即便在月光温室里也散发着令人安心的暖意。',
      dewRate: 8, role: '灵绽', roleType: 'mage', range: 3, hpMod: 1.02, atkMod: 1.12,
      skillName: '晨辉烈焰', skillType: 'aoe', skillMult: 1.48, isLimited: false
    },
    {
      id: 'flytrap', no: '008', roman: 'VIII', arcana: '绯红猎手',
      name: '捕蝇草', en: 'Venus Flytrap', rarity: 'R', habitat: '荒漠', season: '夏',
      image: 'assets/plants/008.svg',
      flowerLanguage: '甜言蜜语的优雅猎手',
      description: '绯红夹叶闪烁着蜂蜜般的微光，一旦猎物停驻便瞬间合拢，锋利却迷人。',
      dewRate: 9, role: '袭叶', roleType: 'striker', range: 1, hpMod: 1.14, atkMod: 1.16,
      skillName: '赤颚噬咬', skillType: 'drain', skillMult: 1.92, isLimited: false
    },
    {
      id: 'hydrangea', no: '009', roman: 'IX', arcana: '晴雨花球',
      name: '绣球花', en: 'Hydrangea', rarity: 'R', habitat: '水泽', season: '夏',
      image: 'assets/plants/009.svg',
      flowerLanguage: '美满团聚，随晨露变色',
      description: '层层蓝紫小花簇拥成云团，在湿润雾气中会悄悄从晴蓝晕染成暮光薰衣草色。',
      dewRate: 8, role: '疗愈', roleType: 'healer', range: 2, hpMod: 1.1, atkMod: 0.96,
      skillName: '雾蓝花露', skillType: 'healAll', skillMult: 1.5, isLimited: false
    },
    {
      id: 'cactus', no: '010', roman: 'X', arcana: '荒野守望',
      name: '仙人掌', en: 'Desert Cactus', rarity: 'R', habitat: '荒漠', season: '四季',
      image: 'assets/plants/010.svg',
      flowerLanguage: '坚强沉默，守护内在柔情',
      description: '披着锐利银刺站在荒漠星空下，只有最懂等待的人才能看见它顶端的粉花。',
      dewRate: 8, role: '守御', roleType: 'tank', range: 1, hpMod: 1.38, atkMod: 0.94,
      skillName: '棘刺壁垒', skillType: 'shield', skillMult: 1.85, isLimited: false
    },

    // === SR · 珍蕊 (5) ===
    {
      id: 'star_rose', no: '011', roman: 'XI', arcana: '星辉玫瑰',
      name: '星辉玫瑰', en: 'Starlight Rose', rarity: 'SR', habitat: '幽夜', season: '秋',
      image: 'assets/plants/011.svg',
      flowerLanguage: '夜空落下的最后一朵芬芳',
      description: '绯粉花瓣边缘凝结着细微星屑，是占卜师在午夜塔罗仪式上最偏爱的献花。',
      dewRate: 14, role: '袭叶', roleType: 'striker', range: 2, hpMod: 1.0, atkMod: 1.2,
      skillName: '星棘瞬华', skillType: 'snipe', skillMult: 2.18, isLimited: true
    },
    {
      id: 'sakura', no: '012', roman: 'XII', arcana: '落樱来信',
      name: '樱花', en: 'Sakura', rarity: 'SR', habitat: '林冠', season: '春',
      image: 'assets/plants/012.svg',
      flowerLanguage: '风的来信，是粉色的',
      description: '花枝在微暗玻璃穹顶下铺展成绯云，每次飘落都像一封被月光照亮的春信。',
      dewRate: 14, role: '疗愈', roleType: 'healer', range: 3, hpMod: 1.08, atkMod: 1.04,
      skillName: '樱吹春颂', skillType: 'healAll', skillMult: 1.62, isLimited: false
    },
    {
      id: 'water_lily', no: '013', roman: 'XIII', arcana: '枕水月光',
      name: '睡莲', en: 'Water Lily', rarity: 'SR', habitat: '水泽', season: '夏',
      image: 'assets/plants/013.svg',
      flowerLanguage: '枕水而眠，澄澈无瑕',
      description: '浮在幽深镜池上的粉白星花，夜色越深花心越透亮，仿佛倒映着另一轮月亮。',
      dewRate: 15, role: '疗愈', roleType: 'healer', range: 3, hpMod: 1.12, atkMod: 1.0,
      skillName: '月影清涟', skillType: 'healAll', skillMult: 1.68, isLimited: false
    },
    {
      id: 'bird_paradise', no: '014', roman: 'XIV', arcana: '飞鸟之羽',
      name: '鹤望兰', en: 'Bird of Paradise', rarity: 'SR', habitat: '林冠', season: '秋',
      image: 'assets/plants/014.svg',
      flowerLanguage: '飞向天空的自由之鸟',
      description: '橙蓝交织的花瓣犹如展翅起飞的极乐鸟，即使被种在盆中也不肯收回眺望远方的目光。',
      dewRate: 14, role: '飞蕊', roleType: 'ranger', range: 3, hpMod: 1.0, atkMod: 1.16,
      skillName: '极乐羽袭', skillType: 'multi', skillMult: 1.56, isLimited: false
    },
    {
      id: 'jacaranda', no: '015', roman: 'XV', arcana: '蓝紫雾海',
      name: '蓝楹花', en: 'Jacaranda', rarity: 'SR', habitat: '林冠', season: '春',
      image: 'assets/plants/015.svg',
      flowerLanguage: '把天空染成蓝紫色的雾',
      description: '成簇的紫蓝色铃花如瀑布倾泻，在暮色与灯影之间织出如梦似幻的塔罗帷幕。',
      dewRate: 15, role: '灵绽', roleType: 'mage', range: 3, hpMod: 0.98, atkMod: 1.15,
      skillName: '紫雾星雨', skillType: 'aoe', skillMult: 1.58, isLimited: false
    },

    // === UR · 星穹 & SSR · 神木 ===
    {
      id: 'moon_epiphyllum', no: '016', roman: 'XVI', arcana: '月下瞬华',
      name: '月下昙', en: 'Queen of the Night', rarity: 'UR', artRaster: true, habitat: '幽夜', season: '夏',
      image: 'assets/plants/016.jpg',
      flowerLanguage: '一生只为一夜盛放',
      description: '只在满月升至正中时倾尽光华舒展雪白花瓣，黎明前便悄然合拢，将永恒锁入梦境。',
      dewRate: 42, role: '灵绽', roleType: 'mage', range: 3, hpMod: 1.06, atkMod: 1.26,
      skillName: '月蚀星穹', skillType: 'aoe', skillMult: 1.9, isLimited: true
    },
    {
      id: 'gilded_ginkgo', no: '017', roman: 'XVII', arcana: '鎏金年轮',
      name: '鎏金银杏', en: 'Gilded Ginkgo', rarity: 'SSR', habitat: '林冠', season: '秋',
      image: 'assets/plants/017.svg',
      flowerLanguage: '两亿年的金色守候',
      description: '穿越古老时光的黄金折扇在黑夜里依旧熠熠生辉，叶片落下时会泛起细碎星芒。',
      dewRate: 28, role: '飞蕊', roleType: 'ranger', range: 3, hpMod: 1.1, atkMod: 1.18,
      skillName: '金扇落星', skillType: 'multi', skillMult: 1.66, isLimited: false
    },
    {
      id: 'ghost_orchid', no: '018', roman: 'XVIII', arcana: '幽影舞蛾',
      name: '幽灵兰', en: 'Ghost Orchid', rarity: 'SSR', habitat: '幽夜', season: '春',
      image: 'assets/plants/018.svg',
      flowerLanguage: '月光下跳舞的无声幽灵',
      description: '无叶无土，只凭银白气根悬栖暗林之中；盛放时宛如一只栖息在梦境里的苍白飞蛾。',
      dewRate: 29, role: '袭叶', roleType: 'striker', range: 3, hpMod: 0.98, atkMod: 1.28,
      skillName: '冥月双刃', skillType: 'snipe', skillMult: 2.42, isLimited: true
    },
    {
      id: 'wisteria', no: '019', roman: 'XIX', arcana: '紫幕星垂',
      name: '紫藤', en: 'Wisteria', rarity: 'SSR', habitat: '水泽', season: '春',
      image: 'assets/plants/019.svg',
      flowerLanguage: '把春天垂成紫色的瀑布',
      description: '长长的紫藤花穗自拱顶垂落至镜池，星光穿过花影，宛如进入一座沉眠千年的神殿。',
      dewRate: 28, role: '灵绽', roleType: 'mage', range: 3, hpMod: 1.16, atkMod: 1.14,
      skillName: '紫瀑甘霖', skillType: 'aoe', skillMult: 1.65, isLimited: false
    },
    {
      id: 'world_tree', no: '020', roman: 'XX', arcana: '万木之始',
      name: '世界树幼苗', en: 'World Tree Sapling', rarity: 'UR', urTheme: 'gilded', artRaster: true, habitat: '林冠', season: '四季',
      image: 'assets/plants/020.jpg',
      flowerLanguage: '所有森林与命运的起点',
      description: '枝梢环绕着微缩的金色星环，每一片新叶都在低语着整个森屿花契的古老预言。',
      dewRate: 45, role: '守御', roleType: 'tank', range: 1, hpMod: 1.46, atkMod: 1.1,
      skillName: '星环庇佑', skillType: 'shield', skillMult: 2.15, isLimited: false
    },

    // === 扩展新植物 (021 ~ 028) ===
    {
      id: 'rosemary', no: '021', roman: 'XXI', arcana: '霜露迷迭',
      name: '迷迭香', en: 'Frost Rosemary', rarity: 'N', habitat: '草木', season: '春',
      image: 'assets/plants/021.svg',
      flowerLanguage: '留住月夜下最温柔的记忆',
      description: '修长松针叶片裹着微凉晨雾，指尖轻抚便沾染令人神清气爽的草木辛香。',
      dewRate: 5, role: '飞蕊', roleType: 'ranger', range: 3, hpMod: 0.96, atkMod: 1.08,
      skillName: '松针齐射', skillType: 'multi', skillMult: 1.4, isLimited: false
    },
    {
      id: 'coin_grass', no: '022', roman: 'XXII', arcana: '翡翠铜钱',
      name: '铜钱草', en: 'Jade Pennywort', rarity: 'N', habitat: '水泽', season: '春',
      image: 'assets/plants/022.svg',
      flowerLanguage: '圆圆满满，清水相伴',
      description: '圆润碧绿的伞状小叶层层浮于浅池，水滴滚落叶心时会映出细碎银光。',
      dewRate: 5, role: '守御', roleType: 'tank', range: 1, hpMod: 1.28, atkMod: 0.88,
      skillName: '碧波圆盾', skillType: 'shield', skillMult: 1.62, isLimited: false
    },
    {
      id: 'lithops', no: '023', roman: 'XXIII', arcana: '霜石秘语',
      name: '生石花', en: 'Living Stones', rarity: 'R', habitat: '荒漠', season: '秋',
      image: 'assets/plants/023.svg',
      flowerLanguage: '拟态顽石，静候秋日花开',
      description: '伪装成沙漠鹅卵石的玛瑙多肉，暮色降临时会从石缝间绽出一朵纯白星花。',
      dewRate: 9, role: '守御', roleType: 'tank', range: 1, hpMod: 1.4, atkMod: 0.9,
      skillName: '玛瑙石壁', skillType: 'shield', skillMult: 1.88, isLimited: false
    },
    {
      id: 'lavender', no: '024', roman: 'XXIV', arcana: '紫雾薰衣',
      name: '薰衣草', en: 'Moon Lavender', rarity: 'R', habitat: '草木', season: '夏',
      image: 'assets/plants/024.svg',
      flowerLanguage: '等待一场宁静的星夜好梦',
      description: '紫罗兰花穗在夜风里轻晃，把助眠的幽香与南风星屑织成柔软的晚梦。',
      dewRate: 9, role: '灵绽', roleType: 'mage', range: 3, hpMod: 0.98, atkMod: 1.12,
      skillName: '紫梦安眠', skillType: 'aoe', skillMult: 1.48, isLimited: false
    },
    {
      id: 'pitcher_plant', no: '025', roman: 'XXV', arcana: '绯壶蜜影',
      name: '猪笼草', en: 'Crimson Pitcher', rarity: 'SR', habitat: '水泽', season: '夏',
      image: 'assets/plants/025.svg',
      flowerLanguage: '沉默猎手的优雅蜜露陷阱',
      description: '垂挂着青铜与绯红渐变的精致小壶，壶口微光闪烁，诱捕误入雾泽的夜蛾。',
      dewRate: 15, role: '袭叶', roleType: 'striker', range: 1, hpMod: 1.14, atkMod: 1.18,
      skillName: '蜜露吞噬', skillType: 'drain', skillMult: 2.02, isLimited: false
    },
    {
      id: 'plumbago', no: '026', roman: 'XXVI', arcana: '冰蓝雪影',
      name: '蓝雪花', en: 'Sky Plumbago', rarity: 'SR', habitat: '荒漠', season: '夏',
      image: 'assets/plants/026.svg',
      flowerLanguage: '冷淡与温柔并存的星夜晴空',
      description: '冰蓝色薄瓣聚成清冽花球，在干燥星夜里绽放如雪片般剔透的蓝雾微光。',
      dewRate: 15, role: '飞蕊', roleType: 'ranger', range: 3, hpMod: 1.0, atkMod: 1.16,
      skillName: '冰蓝花簇', skillType: 'multi', skillMult: 1.56, isLimited: false
    },
    {
      id: 'witch_hazel', no: '027', roman: 'XXVII', arcana: '寒冬金缕',
      name: '金缕梅', en: 'Winter Witch Hazel', rarity: 'SSR', habitat: '林冠', season: '冬',
      image: 'assets/plants/027.svg',
      flowerLanguage: '深冬寒夜里永不熄灭的炉火',
      description: '在初雪纷飞的冬夜绽放琥珀金丝带花瓣，微苦而温暖的香气驱散漫长霜寒。',
      dewRate: 30, role: '灵绽', roleType: 'mage', range: 3, hpMod: 1.08, atkMod: 1.22,
      skillName: '琥珀金雪', skillType: 'aoe', skillMult: 1.78, isLimited: false
    },
    {
      id: 'astral_fern', no: '028', roman: 'XXVIII', arcana: '幽蓝星蕨',
      name: '琉璃星蕨', en: 'Astral Maidenhair', rarity: 'SSR', habitat: '幽夜', season: '春',
      image: 'assets/plants/028.svg',
      flowerLanguage: '静谧生机，映照月下星环',
      description: '半透明碧玉羽叶在满月下流淌荧绿光脉，轻轻一颤便洒下治愈身心的星孢。',
      dewRate: 32, role: '疗愈', roleType: 'healer', range: 3, hpMod: 1.18, atkMod: 1.06,
      skillName: '星孢愈光', skillType: 'healAll', skillMult: 1.82, isLimited: true
    },
    {
      id: 'spider_lily', no: '029', roman: 'XXIX', arcana: '绯月彼岸',
      name: '彼岸花', en: 'Red Spider Lily', rarity: 'UR', urTheme: 'crimson', artRaster: true, habitat: '炽焰', season: '秋',
      image: 'assets/plants/029.jpg',
      flowerLanguage: '叶落花开，隔岸相望亦是永恒',
      description: '绯红反卷的细瓣如月下燃起的幽焰，纤长金蕊在夜风中轻颤，触及之处燃起永不熄灭的彼岸业火。',
      dewRate: 46, role: '炽焰', roleType: 'mage', range: 3, hpMod: 1.05, atkMod: 1.32,
      skillName: '曼珠华焰', skillType: 'burnAoe', skillMult: 1.95, isLimited: true
    },
    {
      id: 'snow_lotus', no: '030', roman: 'XXX', arcana: '雪穹冰莲',
      name: '雪莲', en: 'Tianshan Snow Lotus', rarity: 'UR', urTheme: 'glacial', artRaster: true, habitat: '水泽', season: '冬',
      image: 'assets/plants/030.jpg',
      flowerLanguage: '傲雪凌霜，冰雪雕琢的圣洁清辉',
      description: '绽放于万仞冰峰绝壁上的白玉冰莲，半透明冰瓣蕴含凛冽清辉，可涤净霜尘、庇护万木。',
      dewRate: 46, role: '圣愈', roleType: 'healer', range: 3, hpMod: 1.28, atkMod: 1.16,
      skillName: '雪穹净莲', skillType: 'frostHeal', skillMult: 1.95, isLimited: true
    }
  ];

  // 3 大单机自走棋关卡 (按用户要求精简为 3 关，节奏紧凑且各具特色！)
  const STAGES = [
    {
      id: 1,
      roman: 'I',
      name: '苔径星门',
      subtitle: '草木与荒漠的试炼序曲',
      maxUnits: 4,
      rewardFirst: { dew: 240, ticket: 2, pollen: 40 },
      rewardRepeat: { dew: 45, pollen: 14 },
      enemies: [
        { plantId: 'peach_succulent', col: 1, row: 1, stars: 1, hpScale: 0.78, atkScale: 0.72 },
        { plantId: 'mimosa', col: 2, row: 1, stars: 1, hpScale: 0.78, atkScale: 0.72 },
        { plantId: 'mint', col: 0, row: 0, stars: 1, hpScale: 0.78, atkScale: 0.75 },
        { plantId: 'dandelion', col: 3, row: 0, stars: 1, hpScale: 0.78, atkScale: 0.75 }
      ]
    },
    {
      id: 2,
      roman: 'II',
      name: '雾泽月庭',
      subtitle: '水泽甘露与幽夜暗影的交锋',
      maxUnits: 5,
      rewardFirst: { dew: 360, ticket: 3, pollen: 80 },
      rewardRepeat: { dew: 70, pollen: 22 },
      enemies: [
        { plantId: 'cactus', col: 1, row: 1, stars: 2, hpScale: 0.96, atkScale: 0.9 },
        { plantId: 'flytrap', col: 2, row: 1, stars: 2, hpScale: 0.96, atkScale: 0.94 },
        { plantId: 'hydrangea', col: 0, row: 0, stars: 2, hpScale: 0.96, atkScale: 0.92 },
        { plantId: 'water_lily', col: 2, row: 0, stars: 1, hpScale: 0.98, atkScale: 0.94 },
        { plantId: 'star_rose', col: 3, row: 0, stars: 1, hpScale: 0.98, atkScale: 0.96 }
      ]
    },
    {
      id: 3,
      roman: 'III',
      name: '穹顶终章',
      subtitle: '终极 BOSS · 蚀月世界树',
      maxUnits: 6,
      isBoss: true,
      rewardFirst: { dew: 800, ticket: 5, pollen: 180 },
      rewardRepeat: { dew: 110, pollen: 35 },
      enemies: [
        { plantId: 'world_tree', col: 1, row: 1, stars: 3, isBoss: true, displayName: '蚀月世界树', hpScale: 1.55, atkScale: 1.15 },
        { plantId: 'flytrap', col: 0, row: 1, stars: 2, hpScale: 1.08, atkScale: 1.02 },
        { plantId: 'ghost_orchid', col: 0, row: 0, stars: 2, hpScale: 1.05, atkScale: 1.06 },
        { plantId: 'moon_epiphyllum', col: 2, row: 0, stars: 2, hpScale: 1.08, atkScale: 1.04 },
        { plantId: 'wisteria', col: 3, row: 0, stars: 2, hpScale: 1.02, atkScale: 1.0 },
        { plantId: 'sakura', col: 2, row: 1, stars: 2, hpScale: 1.04, atkScale: 0.98 }
      ]
    }
  ];

  // 塔罗卡池（支持 UR 星穹 80抽大保底 + SSR 神木 40抽小保底）
  const BANNERS = [
    {
      id: 'limited_moon',
      name: '星月秘仪',
      subtitle: '限定塔罗 UP · 绯月彼岸花 & 月下昙',
      description: '星穹 UR「彼岸花」「月下昙」与神木 SSR「幽灵兰」「琉璃星蕨」概率大幅提升！触发虹光/金光时 50% 概率为当期 UP，若未中则下次必得。',
      costSingle: 100,
      costTen: 900,
      currency: 'dew',
      ticketAllowed: true,
      featuredUR: ['spider_lily', 'moon_epiphyllum'],
      featuredSSR: ['ghost_orchid', 'astral_fern'],
      featuredSR: ['star_rose', 'pitcher_plant'],
      themeClass: 'banner-moon',
      pitySR: 10,
      pitySSR: 40,
      pityUR: 80,
      rates: { UR: 0.012, SSR: 0.048, SR: 0.14, R: 0.30, N: 0.50 },
      tag: '当期限定'
    },
    {
      id: 'standard_seasons',
      name: '森屿花庭',
      subtitle: '常驻塔罗 · 全三十种收录 · UR 雪莲',
      description: '月色洒满玻璃穹顶，收录全部 30 张塔罗植物牌面，当期常驻焦点 UR「雪莲」「世界树幼苗」。每 40 抽必出 SSR 神木以上，每 80 抽必出 UR 星穹！',
      costSingle: 100,
      costTen: 900,
      currency: 'dew',
      ticketAllowed: true,
      featuredUR: ['snow_lotus', 'world_tree'],
      featuredSSR: ['gilded_ginkgo', 'wisteria', 'witch_hazel'],
      featuredSR: ['water_lily', 'sakura'],
      themeClass: 'banner-standard',
      pitySR: 10,
      pitySSR: 40,
      pityUR: 80,
      rates: { UR: 0.012, SSR: 0.048, SR: 0.14, R: 0.30, N: 0.50 },
      tag: '常驻卡池'
    },
    {
      id: 'sprout_pollen',
      name: '星尘礼匣',
      subtitle: '花粉占卜 · 快速升星',
      description: '消耗重复抽取转化的「花粉」占卜，轻松获取 N/R/SR 植物用于棋局突破升星。',
      costSingle: 25,
      costTen: 220,
      currency: 'pollen',
      ticketAllowed: false,
      featuredUR: [],
      featuredSSR: [],
      featuredSR: [],
      themeClass: 'banner-sprout',
      pitySR: 0,
      pitySSR: 0,
      pityUR: 0,
      rates: { UR: 0, SSR: 0, SR: 0.10, R: 0.35, N: 0.55 },
      tag: '花粉池'
    }
  ];

  const CHECKIN_REWARDS = [
    { day: 1, type: 'dew', amount: 200, label: '晨露 ×200' },
    { day: 2, type: 'ticket', amount: 2, label: '星契 ×2' },
    { day: 3, type: 'dew', amount: 300, label: '晨露 ×300' },
    { day: 4, type: 'pollen', amount: 80, label: '花粉 ×80' },
    { day: 5, type: 'dew', amount: 400, label: '晨露 ×400' },
    { day: 6, type: 'ticket', amount: 3, label: '星契 ×3' },
    { day: 7, type: 'bundle', dew: 500, ticket: 5, label: '露500+契5' }
  ];

  const SHOP_ITEMS = [
    { id: 'shop_dew', name: '月露圣瓶', desc: '凝聚 260 滴晨露', cost: 40, rewardType: 'dew', amount: 260, icon: 'drop' },
    { id: 'shop_t1', name: '星契 ×1', desc: '可抵扣 1 次塔罗占卜', cost: 22, rewardType: 'ticket', amount: 1, icon: 'sparkle' },
    { id: 'shop_t5', name: '星契礼袋 ×5', desc: '助力冲刺神木保底', cost: 95, rewardType: 'ticket', amount: 5, icon: 'cards' },
    { id: 'shop_star_rose', name: 'XI · 星辉玫瑰', desc: 'SR 幽夜袭叶 · 直接领养', cost: 130, rewardType: 'plant', plantId: 'star_rose', icon: 'moon' },
    { id: 'shop_moon', name: 'XVI · 月下昙', desc: 'UR 星穹灵绽 · 传说保底兑换', cost: 480, rewardType: 'plant', plantId: 'moon_epiphyllum', icon: 'crown' },
    { id: 'shop_spider_lily', name: 'XXIX · 彼岸花', desc: 'UR 炽焰星穹 · 彼岸燃烧群伤', cost: 500, rewardType: 'plant', plantId: 'spider_lily', icon: 'flame' },
    { id: 'shop_snow_lotus', name: 'XXX · 雪莲', desc: 'UR 冰穹星穹 · 圣洁群疗护盾', cost: 500, rewardType: 'plant', plantId: 'snow_lotus', icon: 'drop' },
    { id: 'shop_world', name: 'XX · 世界树幼苗', desc: 'UR 星穹守御 · 终极前排', cost: 520, rewardType: 'plant', plantId: 'world_tree', icon: 'leaf' }
  ];

  const ACHIEVEMENTS = [
    { id: 'first_pull', name: '初启塔罗', desc: '完成首次占卜抽卡', rewardType: 'dew', amount: 150, check: (s) => s.stats.totalPulls >= 1 },
    { id: 'ten_pull', name: '星轨十连', desc: '累计占卜达到 10 次', rewardType: 'dew', amount: 300, check: (s) => s.stats.totalPulls >= 10 },
    { id: 'collect_8', name: '初窥秘仪', desc: '图鉴点亮 8 张植物塔罗', rewardType: 'dew', amount: 260, check: (s) => Object.keys(s.owned).length >= 8 },
    { id: 'collect_15', name: '月下馆长', desc: '图鉴点亮 15 张植物塔罗', rewardType: 'ticket', amount: 5, check: (s) => Object.keys(s.owned).length >= 15 },
    { id: 'collect_20', name: '森屿全契', desc: '集齐全部 30 张植物塔罗', rewardType: 'dew', amount: 1500, check: (s) => Object.keys(s.owned).length >= 30 },
    { id: 'get_ssr', name: '神木降临', desc: '首次抽到神木 SSR', rewardType: 'pollen', amount: 100, check: (s) => Object.keys(s.owned).some((id) => getPlantById(id)?.rarity === 'SSR') },
    { id: 'get_ur', name: '星穹加冕', desc: '首次抽到星穹 UR 传说植物', rewardType: 'ticket', amount: 5, check: (s) => Object.keys(s.owned).some((id) => getPlantById(id)?.rarity === 'UR') },
    { id: 'stage_1', name: '苔径破雾', desc: '通关自走棋第 1 关「苔径星门」', rewardType: 'dew', amount: 200, check: (s) => (s.clearedStages || []).includes(1) },
    { id: 'stage_2', name: '月庭试炼', desc: '通关自走棋第 2 关「雾泽月庭」', rewardType: 'ticket', amount: 3, check: (s) => (s.clearedStages || []).includes(2) },
    { id: 'stage_3', name: '蚀月加冕', desc: '击败第 3 关终章 BOSS「蚀月世界树」', rewardType: 'dew', amount: 600, check: (s) => (s.clearedStages || []).includes(3) },
    { id: 'star_3', name: '秘仪觉醒', desc: '任意植物突破至 3★', rewardType: 'dew', amount: 300, check: (s) => Object.values(s.owned).some((o) => o.stars >= 3) }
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

  function getUnitStats(plant, stars = 1, hpScale = 1, atkScale = 1) {
    const base = RARITY_COMBAT[plant.rarity] || RARITY_COMBAT.N;
    const starMult = 1 + (Math.max(1, stars) - 1) * 0.28;
    return {
      maxHp: Math.round(base.hp * (plant.hpMod || 1) * starMult * hpScale),
      atk: Math.round(base.atk * (plant.atkMod || 1) * starMult * atkScale),
      def: Math.round(base.def * (1 + (stars - 1) * 0.16)),
      speed: base.speed,
      range: plant.range || 2,
      crit: base.crit,
      role: plant.role,
      roleType: plant.roleType,
      skillName: plant.skillName,
      skillType: plant.skillType,
      skillMult: plant.skillMult
    };
  }

  // Compute active synergies from array of plant objects
  function computeSynergies(plants) {
    const counts = {};
    const uniqueIds = new Set();
    plants.forEach((p) => {
      if (!p || uniqueIds.has(p.id)) return;
      uniqueIds.add(p.id);
      counts[p.habitat] = (counts[p.habitat] || 0) + 1;
    });
    return HABITATS.map((key) => {
      const def = SYNERGIES[key];
      const count = counts[key] || 0;
      let activeTier = 0;
      for (const th of def.thresholds) {
        if (count >= th) activeTier = th;
      }
      return { key, ...def, count, activeTier };
    }).sort((a, b) => (b.activeTier - a.activeTier) || (b.count - a.count));
  }

  function getSkillDesc(plant) {
    if (!plant) return '';
    const m = plant.skillMult || 1.4;
    switch (plant.skillType) {
      case 'healAll':
        return `为全体友军回复 ${Math.round(m * 110)}% 攻击力的生命`;
      case 'shield':
        return `为全体友军施加 24% 最大生命值的护盾`;
      case 'aoe':
        return `对至多 3 名敌人造成 ${Math.round(m * 78)}% 攻击力群伤`;
      case 'multi':
        return `对 2 名敌人各造成 ${Math.round(m * 92)}% 攻击力伤害`;
      case 'drain':
        return `造成 ${Math.round(m * 100)}% 攻击力伤害并回复自身 95% 攻击生命`;
      case 'burnAoe':
        return `引燃至多 3 名敌人造成 ${Math.round(m * 82)}% 攻击力火焰伤害，并施加「彼岸燃烧」，4 秒内每秒灼烧目标 6% 最大生命`;
      case 'frostHeal':
        return `绽放冰莲清辉，为全体友军回复 ${Math.round(m * 105)}% 攻击力生命并赋予 18% 冰晶护盾，同时减速全体敌方 24%`;
      case 'snipe':
        return `锁定生命最低目标造成 ${Math.round(m * 100)}% 攻击力斩杀伤害`;
      default:
        return `释放秘仪造成 ${Math.round(m * 100)}% 攻击力伤害`;
    }
  }

  return {
    RARITY_ORDER,
    RARITY_CONFIG,
    HABITATS,
    SYNERGIES,
    STAGES,
    PLANTS,
    BANNERS,
    CHECKIN_REWARDS,
    SHOP_ITEMS,
    ACHIEVEMENTS,
    getPlantById,
    getPlantsByRarity,
    getDewRateForOwned,
    getUnitStats,
    getSkillDesc,
    computeSynergies
  };
})();
